import type { Metadata } from 'next'
import Link from 'next/link'
import { and, desc, eq } from 'drizzle-orm'
import { ArrowRight, Plane, Ticket } from 'lucide-react'
import { db } from '@db/index'
import { bookings, flightOffers, passengers } from '@db/schema'
import { Badge } from '@/components/ui/badge'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { requireUser } from '@/lib/auth'
import { formatPrice } from '@/lib/utils'

export const metadata: Metadata = { title: 'My trips' }
const filters = ['all', 'upcoming', 'completed', 'cancelled', 'pending'] as const
type Filter = typeof filters[number]
function matches(filter: Filter, status: string, payment: string, departure: string) {
  if (filter === 'all') return true
  if (filter === 'cancelled') return status === 'CANCELLED'
  if (filter === 'pending') return status === 'PENDING_PAYMENT' || payment === 'FAILED'
  const future = new Date(departure).getTime() >= Date.now()
  const confirmed = status === 'CONFIRMED' || status === 'DEMO_CONFIRMED'
  return filter === 'upcoming' ? future && confirmed : !future && confirmed
}
export default async function TripsPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const user = await requireUser('/trips'), params = await searchParams
  const filter: Filter = filters.includes(params.filter as Filter) ? params.filter as Filter : 'all'
  const rows = await db.select({ booking: bookings, offer: flightOffers }).from(bookings).innerJoin(flightOffers, eq(bookings.offerId, flightOffers.id)).where(eq(bookings.userId, user.id)).orderBy(desc(bookings.createdAt))
  const shown = rows.filter(({ booking, offer }) => matches(filter, booking.status, booking.paymentStatus, offer.departureAt))
  return <><SiteHeader /><main className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 lg:px-8"><p className="text-xs font-bold uppercase tracking-[.2em] text-sky-500">My trips</p><div className="mt-2 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">Your journeys</h1><p className="mt-2 text-sm text-navy-500">Bookings linked to your account. Demo inventory is clearly labelled.</p></div><Link href="/flights" className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-3 text-sm font-semibold text-white">Search flights <ArrowRight className="h-4 w-4" /></Link></div>
    <nav className="mt-7 flex gap-2 overflow-x-auto pb-2">{filters.map((key) => <Link key={key} href={`/trips?filter=${key}`} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold capitalize ${filter === key ? 'bg-navy-900 text-white' : 'border border-navy-100 bg-white text-navy-600'}`}>{key === 'pending' ? 'Pending payment' : key}</Link>)}</nav>
    {!shown.length ? <section className="mt-5 rounded-3xl border border-dashed border-navy-200 bg-white px-6 py-16 text-center"><Ticket className="mx-auto h-9 w-9 text-sky-500" /><h2 className="mt-4 text-xl font-bold text-navy-900">{rows.length ? 'No bookings in this view' : 'No bookings yet'}</h2><p className="mx-auto mt-2 max-w-md text-sm text-navy-500">Only bookings persisted to your account appear here. Flight search results are demo inventory and do not create airline reservations.</p></section> : <div className="mt-5 grid gap-4">{shown.map(({ booking, offer }) => <TripCard key={booking.id} booking={booking} offer={offer} />)}</div>}
  </main><SiteFooter /></>
}

async function TripCard({ booking, offer }: { booking: typeof bookings.$inferSelect; offer: typeof flightOffers.$inferSelect }) {
  const people = await db.select({ id: passengers.id }).from(passengers).where(eq(passengers.bookingId, booking.id))
  const status = booking.status === 'DEMO_CONFIRMED' ? 'demo confirmed' : booking.status.replaceAll('_', ' ').toLowerCase()
  const paymentStatus = booking.paymentStatus === 'DEMO_PAID' ? 'DEMO PAID' : booking.paymentStatus.replaceAll('_', ' ')
  return <article className="rounded-3xl border border-navy-100 bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-sky-50 text-sky-600"><Plane className="h-5 w-5" /></div><div><p className="font-bold text-navy-900">{offer.airlineName} · {offer.flightNumber}</p><p className="mt-0.5 text-xs text-navy-400">Reference {booking.reference}</p></div></div><div className="flex gap-2"><Badge>{status}</Badge><Badge>{paymentStatus}</Badge></div></div><div className="mt-5 grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr_auto]">{[ [offer.originCode, offer.originCity, offer.departureAt], [offer.destinationCode, offer.destinationCity, offer.arrivalAt] ].map(([code, city, time]) => <div key={code}><p className="text-2xl font-extrabold text-navy-950">{code}</p><p className="text-sm text-navy-500">{city}</p><p className="mt-1 text-xs text-navy-400">{new Date(time).toLocaleString()}</p></div>)}<p className="text-sm text-navy-400">{Math.floor(offer.durationMinutes / 60)}h {offer.durationMinutes % 60}m · {offer.cabin}</p><div className="sm:text-right"><p className="text-lg font-extrabold text-navy-900">{formatPrice(booking.totalAmount)}</p><p className="text-xs text-navy-400">{people.length || booking.adults + booking.children + booking.infants} passengers</p></div></div><div className="mt-5 flex justify-end"><Link href={`/trips/${booking.id}`} className="inline-flex items-center gap-2 rounded-full border border-navy-100 px-4 py-2 text-sm font-semibold text-navy-800 hover:bg-navy-50">View details <ArrowRight className="h-4 w-4" /></Link></div></article>
}
