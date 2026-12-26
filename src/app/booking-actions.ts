'use server'

import { randomBytes, randomUUID } from 'node:crypto'
import { and, eq, gt } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@db/index'
import { bookingDrafts, bookings, flightOffers, passengers, payments, seatSelections } from '@db/schema'
import { getCurrentUser } from '@/lib/auth'
import { parseDraftData, type DraftData } from '@/lib/booking-draft'
import { calculateBookingPrice } from '@/lib/booking-pricing'
import { flightProvider } from '@/lib/flight-provider'
import { buildSeatMap } from '@/lib/seat-map'
import type { CabinClass } from '@/lib/types'

type ActionResult = { ok: true; draftId: string } | { ok: false; error: string }
const fail = (error: string): ActionResult => ({ ok: false, error })

export async function saveBookingDraftAction(draftId: string | null, offerId: string, raw: unknown): Promise<ActionResult> {
  const user = await getCurrentUser()
  if (!user) return fail('Sign in to continue with this booking.')
  if (typeof offerId !== 'string' || offerId.length > 150) return fail('This flight is not available.')
  const data = parseDraftData(raw)
  if (!data) return fail('Review the passenger details and booking selections, then try again.')
  const offer = await flightProvider.getOffer(offerId)
  if (!offer) return fail('This flight is no longer available.')
  if (offer.origin.country !== offer.destination.country && data.passengers.some((person) => !person.passportNumber.trim())) return fail('Enter a passport number for each passenger on this international itinerary.')

  if (draftId) {
    const [existing] = await db.select({ id: bookingDrafts.id }).from(bookingDrafts)
      .where(and(eq(bookingDrafts.id, draftId), eq(bookingDrafts.userId, user.id), gt(bookingDrafts.expiresAt, new Date()))).limit(1)
    if (!existing) return fail('This booking draft expired. Please start again from flight search.')
    await db.update(bookingDrafts).set({ offerId, data: data as unknown as Record<string, unknown>, updatedAt: new Date(), expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) }).where(eq(bookingDrafts.id, draftId))
    return { ok: true, draftId }
  }

  const id = randomUUID()
  await db.insert(bookingDrafts).values({ id, userId: user.id, offerId, data: data as unknown as Record<string, unknown>, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) })
  return { ok: true, draftId: id }
}

export async function completeDemoPaymentAction(draftId: string, method: string): Promise<{ ok: true; bookingId: number } | { ok: false; error: string }> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: 'Your session expired. Sign in again to complete this demo booking.' }
  if (!['DEMO_CARD', 'DEMO_UPI', 'DEMO_BANK'].includes(method)) return { ok: false, error: 'Choose one of the demo payment methods.' }
  const [row] = await db.select().from(bookingDrafts).where(and(eq(bookingDrafts.id, draftId), eq(bookingDrafts.userId, user.id), gt(bookingDrafts.expiresAt, new Date()))).limit(1)
  if (!row) return { ok: false, error: 'This booking draft expired. Please start again from flight search.' }
  const data: DraftData | null = parseDraftData(row.data)
  const offer = await flightProvider.getOffer(row.offerId)
  if (!data || !offer) return { ok: false, error: 'The booking details are incomplete or the flight is no longer available.' }
  if (offer.origin.country !== offer.destination.country && data.passengers.some((person) => !person.passportNumber.trim())) return { ok: false, error: 'Enter a passport number for each passenger on this international itinerary.' }
  let price
  try { price = calculateBookingPrice(offer, data) } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Review your seat selection and try again.' }
  }

  try {
    const bookingId = await db.transaction(async (tx) => {
      await tx.insert(flightOffers).values({
        id: offer.id, airlineCode: offer.airline.code, airlineName: offer.airline.name, flightNumber: offer.flightNumber,
        originCode: offer.origin.code, originCity: offer.origin.city, destinationCode: offer.destination.code,
        destinationCity: offer.destination.city, departureAt: offer.departureAt, arrivalAt: offer.arrivalAt,
        durationMinutes: offer.durationMinutes, stops: offer.stops, cabin: offer.cabin, aircraft: offer.aircraft,
        baseFare: offer.baseFare, taxes: offer.taxes,
      }).onDuplicateKeyUpdate({ set: { updatedAt: new Date() } })

      const reference = `SV-DEMO-${randomBytes(5).toString('hex').toUpperCase()}`
      const [inserted] = await tx.insert(bookings).values({
        reference, userId: user.id, offerId: offer.id, status: 'DEMO_CONFIRMED', paymentStatus: 'DEMO_PAID',
        adults: data.adults, children: data.children, infants: data.infants, contactEmail: user.email,
        contactPhone: user.phone,
        priceBreakdown: { adultFare: price.adultFare, childFare: price.childFare, taxes: price.taxes, seats: price.seats, extraBags: price.extraBags, meals: price.meals },
        totalAmount: price.total,
      }).$returningId()
      const id = inserted.id

      for (let position = 0; position < data.passengers.length; position++) {
        const person = data.passengers[position]
        const [created] = await tx.insert(passengers).values({
          bookingId: id, position: position + 1, type: person.type, firstName: person.firstName,
          lastName: person.lastName, dateOfBirth: person.dateOfBirth, gender: person.gender,
          nationality: person.nationality, passportNumber: person.passportNumber || null,
          seatNumber: data.seats[person.key] ?? null, extraBags: data.extras[person.key].bags,
          meal: data.extras[person.key].meal,
        }).$returningId()
        const seat = data.seats[person.key]
        if (seat) {
          const seatInfo = calculateSeatPrice(offer.id, offer.cabin, seat)
          await tx.insert(seatSelections).values({ bookingId: id, passengerId: created.id, offerId: offer.id, seatNumber: seat, price: seatInfo })
        }
      }

      await tx.insert(payments).values({
        bookingId: id, method, maskedDetail: 'DEMO ONLY — no payment details stored', amount: price.total,
        status: 'DEMO_SUCCESS', providerReference: `DEMO-${reference}`,
      })
      await tx.delete(bookingDrafts).where(and(eq(bookingDrafts.id, row.id), eq(bookingDrafts.userId, user.id)))
      return id
    })
    revalidatePath('/trips')
    return { ok: true, bookingId }
  } catch (error) {
    console.error('Demo booking transaction failed', error)
    return { ok: false, error: 'The demo booking could not be saved. Your draft is still available; please retry.' }
  }
}

function calculateSeatPrice(offerId: string, cabin: CabinClass, seatId: string) {
  const seat = buildSeatMap(offerId, cabin).rows.flatMap((row) => row.seats).find((item) => item.id === seatId)
  if (!seat || seat.occupied) throw new Error('A selected seat is no longer available.')
  return seat.price
}
