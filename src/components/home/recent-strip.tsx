'use client'

import Link from 'next/link'
import { ArrowRight, Heart, History, RotateCw } from 'lucide-react'
import { useRecentSearches, useWishlist } from '@/lib/local-store'
import { toQueryString } from '@/lib/search-params'
import { CABIN_LABELS } from '@/lib/types'
import { formatDate, formatPrice } from '@/lib/utils'
import { findAirport } from '@/lib/fixtures'

export function RecentSearchesStrip() {
  const { items, ready } = useRecentSearches()

  return (
    <div className="rounded-3xl border border-navy-100/70 bg-white p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-bold text-navy-900">
          <History className="h-4.5 w-4.5 text-sky-500" /> Recently searched
        </h3>
        <Link href="/recent-searches" className="text-xs font-semibold text-sky-600 hover:underline">
          View all
        </Link>
      </div>
      {!ready ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-14 rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="rounded-2xl bg-navy-50/60 px-4 py-6 text-center text-sm text-navy-500">Your searches will appear here so you can repeat them in one tap.</p>
      ) : (
        <ul className="space-y-2">
          {items.slice(0, 3).map((s) => (
            <li key={s.searchedAt}>
              <Link href={`/flights?${toQueryString(s)}`} className="group flex items-center gap-3 rounded-2xl border border-navy-50 px-4 py-3 transition-colors hover:border-sky-200 hover:bg-sky-50/50">
                <span className="text-sm font-bold text-navy-900">
                  {findAirport(s.origin)?.city ?? s.origin} → {findAirport(s.destination)?.city ?? s.destination}
                </span>
                <span className="hidden text-xs text-navy-400 sm:inline">
                  {formatDate(s.departDate)} · {s.adults + s.children + s.infants} pax · {CABIN_LABELS[s.cabin]}
                </span>
                <RotateCw className="ml-auto h-4 w-4 text-navy-300 transition-transform group-hover:rotate-90 group-hover:text-sky-500" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function WishlistShortcut() {
  const { items, ready } = useWishlist()
  return (
    <Link href="/wishlist" className="group flex flex-col justify-between rounded-3xl bg-gradient-to-br from-rose-50 to-white p-6 ring-1 ring-rose-100 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-rose-200/40">
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-rose-500 shadow-sm">
        <Heart className="h-5 w-5 fill-current" />
      </span>
      <div className="mt-6">
        <p className="text-sm font-semibold text-navy-500">Wishlist</p>
        <p className="text-2xl font-extrabold text-navy-950">{ready ? items.length : '–'} saved</p>
        <p className="mt-1 truncate text-xs text-navy-400">
          {ready && items[0] ? `Latest: ${items[0].origin.city} → ${items[0].destination.city} · ${formatPrice(items[0].baseFare + items[0].taxes)}` : 'Tap the heart on any flight'}
        </p>
      </div>
      <ArrowRight className="mt-3 h-4 w-4 text-rose-400 transition-transform group-hover:translate-x-1" />
    </Link>
  )
}
