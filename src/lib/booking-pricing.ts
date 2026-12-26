import { buildSeatMap } from '@/lib/seat-map'
import type { FlightOffer } from '@/lib/types'
import type { DraftData } from '@/lib/booking-draft'

export const EXTRA_BAG_PRICE = 35

export interface PriceBreakdown {
  adultFare: number
  childFare: number
  taxes: number
  seats: number
  extraBags: number
  meals: number
  total: number
}

export function calculateBookingPrice(offer: FlightOffer, draft: DraftData): PriceBreakdown {
  const seated = draft.passengers.filter((p) => p.type !== 'INFANT')
  const seatMap = buildSeatMap(offer.id, offer.cabin)
  const available = new Map(seatMap.rows.flatMap((row) => row.seats).map((seat) => [seat.id, seat]))
  const chosenSeats = Object.values(draft.seats)
  if (seated.length !== chosenSeats.length || new Set(chosenSeats).size !== chosenSeats.length) throw new Error('Select one unique seat for every adult and child.')
  let seats = 0
  for (const person of seated) {
    const seatId = draft.seats[person.key]
    const seat = available.get(seatId)
    if (!seat || seat.occupied) throw new Error('A selected seat is no longer available. Return to seat selection and choose another seat.')
    seats += seat.price
  }
  const adultFare = offer.baseFare * draft.adults
  const childFare = Math.round(offer.baseFare * 0.75) * draft.children
  const taxes = offer.taxes * seated.length
  const extraBags = Object.values(draft.extras).reduce((sum, extra) => sum + extra.bags * EXTRA_BAG_PRICE, 0)
  return { adultFare, childFare, taxes, seats, extraBags, meals: 0, total: adultFare + childFare + taxes + seats + extraBags }
}
