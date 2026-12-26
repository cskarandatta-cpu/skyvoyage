import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Check, Ticket } from 'lucide-react'
import { and, eq } from 'drizzle-orm'
import { db } from '@db/index'
import { bookings, flightOffers } from '@db/schema'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { formatPrice } from '@/lib/utils'
import { requireUser } from '@/lib/auth'

export const metadata: Metadata = { title: 'Demo booking saved' }

export default async function BookingConfirmationPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser('/trips')
  const id = Number((await params).id)
  if (!Number.isSafeInteger(id) || id < 1) notFound()
  const [booking] = await db.select().from(bookings).where(and(eq(bookings.id, id), eq(bookings.userId, user.id))).limit(1)
  if (!booking || booking.status !== 'DEMO_CONFIRMED' || booking.paymentStatus !== 'DEMO_PAID') notFound()
  const [offer] = await db.select().from(flightOffers).where(eq(flightOffers.id, booking.offerId)).limit(1)
  if (!offer) notFound()

  return <><SiteHeader /><main className="mx-auto max-w-3xl px-4 pb-20 pt-28 sm:px-6"><section className="rounded-3xl border border-navy-100 bg-white p-6 text-center shadow-sm sm:p-10"><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600"><Check className="h-8 w-8" /></div><p className="mt-5 text-xs font-bold uppercase tracking-[.18em] text-sky-600">Demo payment complete</p><h1 className="mt-2 text-3xl font-extrabold text-navy-950">Your demo booking is saved</h1><p className="mt-2 text-sm text-navy-500">Reference {booking.reference}</p><div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left text-sm leading-relaxed text-amber-950"><strong>This is not an airline ticket.</strong> No payment was taken and no airline reservation was created. This record is a SkyVoyage demo for {offer.originCity} to {offer.destinationCity}.</div><div className="mt-6 flex flex-wrap items-center justify-center gap-3"><span className="rounded-full bg-navy-50 px-4 py-2 text-sm font-semibold text-navy-700">Demo total {formatPrice(booking.totalAmount)}</span><span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">DEMO PAID</span></div><div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row"><Link href={`/trips/${booking.id}`} className="inline-flex items-center justify-center gap-2 rounded-full bg-navy-900 px-6 py-3 text-sm font-bold text-white"><Ticket className="h-4 w-4" /> View demo booking</Link><Link href="/trips" className="inline-flex items-center justify-center rounded-full border border-navy-100 px-6 py-3 text-sm font-bold text-navy-800">My trips</Link></div></section></main><SiteFooter /></>
}
