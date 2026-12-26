import { eq, inArray } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@db/index'
import { accountPreferences, bookings, cancellationRequests, notificationPreferences, passengers, payments, seatSelections, users } from '@db/schema'
import { getCurrentUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'
export async function GET() {
  const current = await getCurrentUser()
  if (!current) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  const [profile] = await db.select({ id: users.id, fullName: users.fullName, email: users.email, phone: users.phone, dateOfBirth: users.dateOfBirth, gender: users.gender, address: users.address, country: users.country, avatarUrl: users.avatarUrl, createdAt: users.createdAt }).from(users).where(eq(users.id, current.id)).limit(1)
  const trips = await db.select().from(bookings).where(eq(bookings.userId, current.id))
  const bookingIds = trips.map((trip) => trip.id)
  const [tripPassengers, tripPayments, tripSeats] = bookingIds.length ? await Promise.all([
    db.select().from(passengers).where(inArray(passengers.bookingId, bookingIds)),
    db.select().from(payments).where(inArray(payments.bookingId, bookingIds)),
    db.select().from(seatSelections).where(inArray(seatSelections.bookingId, bookingIds)),
  ]) : [[], [], []]
  const cancellations = await db.select().from(cancellationRequests).where(eq(cancellationRequests.userId, current.id))
  const [preferences] = await db.select().from(accountPreferences).where(eq(accountPreferences.userId, current.id)).limit(1)
  const [notifications] = await db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, current.id)).limit(1)
  return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), profile, bookings: trips, passengers: tripPassengers, seats: tripSeats, payments: tripPayments, cancellationRequests: cancellations, preferences, notifications }, null, 2), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': 'attachment; filename="skyvoyage-account-data.json"', 'Cache-Control': 'private, no-store' } })
}
