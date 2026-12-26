import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { BookingSteps } from '@/components/booking-steps'
import { SeatSelector, type Traveller } from '@/components/flights/seat-selector'
import { flightProvider } from '@/lib/flight-provider'
import { buildSeatMap } from '@/lib/seat-map'
import { getOwnedDraft } from '@/lib/booking-draft'
import { requireUser } from '@/lib/auth'

export const metadata: Metadata = { title: 'Seat selection' }

export default async function SeatsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { id } = await params
  const sp = await searchParams
  const offer = await flightProvider.getOffer(decodeURIComponent(id))
  if (!offer) notFound()
  const draftId = Array.isArray(sp.draft) ? sp.draft[0] : sp.draft
  if (!draftId) notFound()
  await requireUser(`/flights/${encodeURIComponent(offer.id)}/seats?draft=${encodeURIComponent(draftId)}`)
  const owned = await getOwnedDraft(draftId)
  if (!owned || owned.draft.offerId !== offer.id) notFound()
  const { data } = owned
  const infants = data.infants
  const travellers: Traveller[] = data.passengers.filter((p) => p.type !== 'INFANT').map((p) => ({ key: p.key, label: `${p.type === 'ADULT' ? 'Adult' : 'Child'} ${p.key.slice(1)} · ${p.firstName}`, type: p.type === 'ADULT' ? 'ADULT' : 'CHILD' }))
  const backHref = `/flights/${encodeURIComponent(offer.id)}/passengers?draft=${encodeURIComponent(draftId)}`

  return (
    <>
      <SiteHeader />
      <main className="pt-16">
        <section className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700 pb-10 pt-8">
          <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
            <Link href={backHref} className="inline-flex items-center gap-1 text-sm font-semibold text-navy-200 hover:text-white">
              <ChevronLeft className="h-4 w-4" /> Edit passengers
            </Link>
            <BookingSteps current={2} />
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {offer.origin.city} to {offer.destination.city}
            </h1>
          </div>
        </section>
        <div className="mx-auto -mt-4 max-w-7xl px-4 sm:px-6 lg:px-8">
          <SeatSelector offer={offer} map={buildSeatMap(offer.id, offer.cabin)} travellers={travellers} infants={infants} draftId={draftId} initialData={data} />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
