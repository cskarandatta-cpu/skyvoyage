import type { Metadata } from 'next'
import { ArrowRight, Info } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { SearchForm } from '@/components/search/search-form'
import { FlightResults } from '@/components/flights/flight-results'
import { flightProvider } from '@/lib/flight-provider'
import { findAirport } from '@/lib/fixtures'
import { parseSearchParams, toQueryString, validateSearch } from '@/lib/search-params'
import { CABIN_LABELS } from '@/lib/types'
import { formatDate } from '@/lib/utils'

export const metadata: Metadata = { title: 'Search flights' }

export default async function FlightsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const search = parseSearchParams(await searchParams)
  const errors = validateSearch(search)
  const valid = Object.keys(errors).length === 0
  const offers = valid ? await flightProvider.search(search) : []
  const from = findAirport(search.origin)
  const to = findAirport(search.destination)
  const pax = search.adults + search.children + search.infants

  return (
    <>
      <SiteHeader />
      <main className="pt-16">
        <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700 pb-24 pt-10">
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-sky-500/25 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-300">Search flights</p>
            <h1 className="mt-2 flex flex-wrap items-center gap-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {from?.city ?? search.origin} <ArrowRight className="h-7 w-7 text-sky-300" /> {to?.city ?? search.destination}
            </h1>
            <p className="mt-2 text-sm text-navy-200">
              {formatDate(search.departDate, { weekday: 'long', day: 'numeric', month: 'long' })}
              {search.returnDate && ` – ${formatDate(search.returnDate, { weekday: 'long', day: 'numeric', month: 'long' })}`} · {pax} {pax === 1 ? 'traveller' : 'travellers'} ·{' '}
              {CABIN_LABELS[search.cabin]}
            </p>
          </div>
        </section>

        <div className="relative z-10 mx-auto -mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <SearchForm initial={search} compact key={toQueryString(search)} />

          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <strong>Demo inventory.</strong> These flights are generated sample offers from fictional carriers — not real-time airline availability.
              {search.returnDate && ' Showing outbound flights; return-leg selection arrives with the full booking flow.'}
            </p>
          </div>

          <div className="mt-8">
            {valid ? (
              <FlightResults key={toQueryString(search)} offers={offers} search={search} />
            ) : (
              <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center">
                <p className="font-bold text-navy-900">Let’s fix your search</p>
                <ul className="mt-2 space-y-1 text-sm text-rose-600">
                  {Object.values(errors).map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
