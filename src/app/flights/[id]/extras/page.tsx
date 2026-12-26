import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { BookingSteps } from '@/components/booking-steps'
import { ExtrasSelector } from '@/components/flights/extras-selector'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { getOwnedDraft } from '@/lib/booking-draft'
import { flightProvider } from '@/lib/flight-provider'
import { requireUser } from '@/lib/auth'

export const metadata: Metadata = { title: 'Baggage and meals' }

export default async function ExtrasPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { id } = await params
  const sp = await searchParams
  const offer = await flightProvider.getOffer(decodeURIComponent(id))
  if (!offer) notFound()
  const draftId = Array.isArray(sp.draft) ? sp.draft[0] : sp.draft
  if (!draftId) notFound()
  await requireUser(`/flights/${encodeURIComponent(offer.id)}/extras?draft=${encodeURIComponent(draftId)}`)
  const owned = await getOwnedDraft(draftId)
  if (!owned || owned.draft.offerId !== offer.id) notFound()
  if (owned.data.passengers.filter((p) => p.type !== 'INFANT').some((p) => !owned.data.seats[p.key])) notFound()

  return <><SiteHeader /><main className="pt-20"><section className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700 pb-10 pt-8 sm:pt-10"><div className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6 lg:px-8"><Link href={`/flights/${encodeURIComponent(offer.id)}/seats?draft=${encodeURIComponent(draftId)}`} className="inline-flex items-center gap-1 text-sm font-semibold text-navy-200 hover:text-white"><ChevronLeft className="h-4 w-4" /> Back to seats</Link><BookingSteps current={3} /><h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Baggage and meals</h1><p className="text-sm text-navy-200">{offer.origin.city} to {offer.destination.city} · choose preferences for each traveller.</p></div></section><div className="mx-auto -mt-4 max-w-7xl px-4 sm:px-6 lg:px-8"><ExtrasSelector offer={offer} draftId={draftId} data={owned.data} /></div></main><SiteFooter /></>
}
