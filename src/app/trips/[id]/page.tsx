import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { and, desc, eq } from 'drizzle-orm'
import { ArrowLeft, Plane } from 'lucide-react'
import { db } from '@db/index'
import { bookings, cancellationRequests, flightOffers, passengers, payments, seatSelections } from '@db/schema'
import { CancellationRequestForm } from '@/components/account-forms'
import { PrintBooking } from '@/components/print-booking'
import { Badge } from '@/components/ui/badge'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { requireUser } from '@/lib/auth'
import { formatPrice } from '@/lib/utils'

export const metadata: Metadata = { title: 'Booking details' }
export default async function BookingDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser('/trips'), id = Number((await params).id)
  if (!Number.isSafeInteger(id) || id < 1) notFound()
  const [booking] = await db.select().from(bookings).where(and(eq(bookings.id, id), eq(bookings.userId, user.id))).limit(1)
  if (!booking) notFound()
  const [offer] = await db.select().from(flightOffers).where(eq(flightOffers.id, booking.offerId)).limit(1)
  if (!offer) notFound()
  const [people, seatRows, paymentRows, cancelRows] = await Promise.all([
    db.select().from(passengers).where(eq(passengers.bookingId, id)),
    db.select().from(seatSelections).where(eq(seatSelections.bookingId, id)),
    db.select().from(payments).where(eq(payments.bookingId, id)).orderBy(desc(payments.createdAt)),
    db.select().from(cancellationRequests).where(and(eq(cancellationRequests.bookingId, id), eq(cancellationRequests.userId, user.id))).orderBy(desc(cancellationRequests.requestedAt)).limit(1),
  ])
  const breakdown = booking.priceBreakdown as Record<string, unknown>
  return <><SiteHeader /><main className="mx-auto max-w-4xl px-4 pb-20 pt-28 sm:px-6"><Link href="/trips" className="no-print inline-flex items-center gap-2 text-sm font-semibold text-navy-500"><ArrowLeft className="h-4 w-4" /> All trips</Link><div className="mt-5 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-sky-500">Booking details</p><h1 className="mt-2 text-3xl font-extrabold text-navy-950">{booking.reference}</h1><p className="mt-2 text-sm text-navy-500">Stored booking record · {booking.status.replaceAll('_', ' ')}</p></div><div className="no-print"><PrintBooking /></div></div>
    <section className="mt-7 rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><strong>Demo inventory notice.</strong> This record is not an airline ticket unless a real supplier confirms it. No supplier or live ticketing integration is configured in this project.</section>
    <section className="mt-5 rounded-3xl border border-navy-100 bg-white p-6 shadow-sm"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-sky-50 text-sky-600"><Plane className="h-5 w-5" /></div><div><h2 className="font-bold text-navy-950">{offer.airlineName} · {offer.flightNumber}</h2><p className="text-sm text-navy-400">{offer.cabin} · {Math.floor(offer.durationMinutes / 60)}h {offer.durationMinutes % 60}m · {offer.aircraft}</p></div></div><div className="mt-6 grid gap-5 sm:grid-cols-2"><div><p className="text-2xl font-extrabold text-navy-950">{offer.originCode}</p><p className="text-sm text-navy-500">{offer.originCity}</p><p className="mt-2 text-sm font-semibold text-navy-800">{new Date(offer.departureAt).toLocaleString()}</p></div><div><p className="text-2xl font-extrabold text-navy-950">{offer.destinationCode}</p><p className="text-sm text-navy-500">{offer.destinationCity}</p><p className="mt-2 text-sm font-semibold text-navy-800">{new Date(offer.arrivalAt).toLocaleString()}</p></div></div><div className="mt-5 flex gap-2"><Badge>{booking.status.replaceAll('_', ' ')}</Badge><Badge>Payment {booking.paymentStatus.replaceAll('_', ' ')}</Badge></div></section>
    <div className="mt-5 grid gap-5 md:grid-cols-2"><section className="rounded-3xl border border-navy-100 bg-white p-6"><h2 className="font-bold text-navy-950">Passengers</h2>{people.length ? <ul className="mt-4 space-y-3">{people.map((p) => <li key={p.id} className="border-b border-navy-50 pb-3 text-sm"><p className="font-semibold text-navy-800">{p.firstName} {p.lastName} · {p.type}</p><p className="mt-1 text-navy-400">{p.gender} · {p.nationality}{p.passportNumber ? ` · Passport ${p.passportNumber}` : ''}</p><p className="mt-1 text-navy-500">Seat {seatRows.find((seat) => seat.passengerId === p.id)?.seatNumber ?? p.seatNumber ?? 'Not selected'} · {p.extraBags} extra bags · {p.meal.replaceAll('_', ' ').toLowerCase()} meal</p></li>)}</ul> : <p className="mt-3 text-sm text-navy-500">Passenger records have not been attached to this booking.</p>}</section>
    <section className="rounded-3xl border border-navy-100 bg-white p-6"><h2 className="font-bold text-navy-950">Fare breakdown</h2><dl className="mt-4 space-y-3 text-sm">{Object.entries(breakdown).map(([key, amount]) => <div key={key} className="flex justify-between gap-3"><dt className="capitalize text-navy-500">{key.replaceAll(/([A-Z])/g, ' $1').replaceAll('_', ' ')}</dt><dd className="font-semibold text-navy-800">{typeof amount === 'number' ? formatPrice(amount) : String(amount)}</dd></div>)}<div className="flex justify-between border-t border-navy-100 pt-3"><dt className="font-bold text-navy-900">Total</dt><dd className="font-extrabold text-navy-950">{formatPrice(booking.totalAmount)}</dd></div></dl><h3 className="mt-6 text-sm font-bold text-navy-900">Payment history</h3>{paymentRows.length ? paymentRows.map((payment) => <p key={payment.id} className="mt-2 text-sm text-navy-500">{payment.method.replaceAll('_', ' ')} · {payment.status} · {payment.maskedDetail} · {formatPrice(payment.amount)}</p>) : <p className="mt-2 text-sm text-navy-500">No payment record.</p>}</section></div>
    <section className="mt-5 rounded-3xl border border-navy-100 bg-white p-6"><h2 className="font-bold text-navy-950">Cancellation and refund</h2>{cancelRows[0] ? <p className="mt-3 text-sm text-amber-800">Cancellation request status: {cancelRows[0].status}. No provider cancellation or refund has been processed.</p> : booking.status === 'PENDING_PAYMENT' && booking.paymentStatus !== 'PAID' ? <><p className="mt-2 text-sm text-navy-500">This unpaid pending demo booking can have a cancellation request recorded. Confirmed bookings require the airline or booking provider.</p><div className="no-print mt-4"><CancellationRequestForm bookingId={booking.id} /></div></> : <p className="mt-2 text-sm text-navy-500">Cancellation eligibility cannot be verified because no booking supplier is connected. Contact the provider shown on your actual ticket. Refund status: {booking.refundStatus.replaceAll('_', ' ')}.</p>}</section>
  </main><SiteFooter /></>
}
