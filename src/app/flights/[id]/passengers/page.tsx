import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { PassengerDetailsForm } from '@/components/flights/passenger-details-form'
import { BookingSteps } from '@/components/booking-steps'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { emptyDraftData } from '@/lib/booking-draft'
import { flightProvider } from '@/lib/flight-provider'
import { requireUser } from '@/lib/auth'
import { getOwnedDraft } from '@/lib/booking-draft'

export const metadata: Metadata = { title: 'Passenger details' }
function count(v: string | string[] | undefined, fallback: number, min: number, max: number) {
  const n = Number.parseInt(Array.isArray(v) ? v[0] : (v ?? ''), 10)
  return Number.isNaN(n) ? fallback : Math.min(max, Math.max(min, n))
}

export default async function PassengerPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { id } = await params
  const sp = await searchParams
  const offer = await flightProvider.getOffer(decodeURIComponent(id))
  if (!offer) notFound()
  const counts = { adults: count(sp.adults, 1, 1, 9), children: 0, infants: 0 }
  counts.children = count(sp.children, 0, 0, 9 - counts.adults)
  counts.infants = count(sp.infants, 0, 0, counts.adults)
  const draftParam = Array.isArray(sp.draft) ? sp.draft[0] : sp.draft
  await requireUser(`/flights/${encodeURIComponent(offer.id)}/passengers?${draftParam ? `draft=${encodeURIComponent(draftParam)}` : `adults=${counts.adults}&children=${counts.children}&infants=${counts.infants}`}`)
  const existing = draftParam ? await getOwnedDraft(draftParam) : null
  if (draftParam && (!existing || existing.draft.offerId !== offer.id)) notFound()
  const data = existing?.data ?? emptyDraftData(counts.adults, counts.children, counts.infants)
  const backHref = `/flights?from=${offer.origin.code}&to=${offer.destination.code}&depart=${offer.departureAt.slice(0, 10)}&adults=${data.adults}&children=${data.children}&infants=${data.infants}&cabin=${offer.cabin}`

  return <><SiteHeader /><main className="pt-20"><section className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700 pb-10 pt-8 sm:pt-10"><div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8"><Link href={backHref} className="inline-flex items-center gap-1 text-sm font-semibold text-navy-200 hover:text-white"><ChevronLeft className="h-4 w-4" /> Back to results</Link><BookingSteps current={1} /><h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Passenger details</h1><p className="text-sm text-navy-200">{offer.origin.city} to {offer.destination.city} · enter each traveller’s details as shown on their travel document.</p></div></section><div className="mx-auto -mt-4 max-w-7xl px-4 sm:px-6 lg:px-8"><PassengerDetailsForm offerId={offer.id} draftId={draftParam ?? null} passportRequired={offer.origin.country !== offer.destination.country} data={data} /></div></main><SiteFooter /></>
}
