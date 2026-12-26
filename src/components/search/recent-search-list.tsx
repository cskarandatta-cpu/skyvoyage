'use client'

import Link from 'next/link'
import { ArrowRight, CalendarDays, History, RotateCw, Users } from 'lucide-react'
import { useRecentSearches } from '@/lib/local-store'
import { findAirport } from '@/lib/fixtures'
import { toQueryString } from '@/lib/search-params'
import { CABIN_LABELS } from '@/lib/types'
import { formatDate } from '@/lib/utils'

export function RecentSearchList() {
  const { items, ready } = useRecentSearches()
  if (!ready)
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-36 rounded-3xl" />
        ))}
      </div>
    )
  if (items.length === 0)
    return (
      <div className="rounded-3xl border border-dashed border-navy-200 bg-white px-6 py-16 text-center">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-sky-50">
          <History className="h-7 w-7 text-sky-500" />
        </div>
        <h2 className="text-lg font-bold text-navy-900">No searches yet</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-navy-500">Search for a flight and it will show up here, ready to repeat.</p>
        <Link href="/" className="mt-5 inline-flex rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800">
          Search flights
        </Link>
      </div>
    )
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map((s) => {
        const from = findAirport(s.origin)
        const to = findAirport(s.destination)
        const pax = s.adults + s.children + s.infants
        return (
          <li key={s.searchedAt}>
            <Link
              href={`/flights?${toQueryString(s)}`}
              className="group block rounded-3xl border border-navy-100/70 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-lg hover:shadow-navy-900/5"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl font-extrabold text-navy-950">{s.origin}</span>
                <ArrowRight className="h-4 w-4 text-sky-500" />
                <span className="text-xl font-extrabold text-navy-950">{s.destination}</span>
                <span className="ml-auto rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-600">{s.tripType === 'ROUND_TRIP' ? 'Round-trip' : 'One-way'}</span>
              </div>
              <p className="mt-1 text-sm text-navy-500">
                {from?.city} to {to?.city}
              </p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-navy-500">
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5" /> {formatDate(s.departDate)}
                  {s.returnDate && ` – ${formatDate(s.returnDate)}`}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> {pax} · {CABIN_LABELS[s.cabin]}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-navy-50 pt-3 text-xs">
                <span className="text-navy-400">Searched {new Date(s.searchedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                <span className="flex items-center gap-1 font-semibold text-sky-600">
                  Search again <RotateCw className="h-3.5 w-3.5 transition-transform group-hover:rotate-90" />
                </span>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
