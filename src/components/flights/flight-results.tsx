'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowDownUp, PlaneTakeoff, RotateCcw, SlidersHorizontal, X } from 'lucide-react'
import { FlightCard } from './flight-card'
import { toQueryString } from '@/lib/search-params'
import { CABIN_LABELS, type CabinClass, type FlightOffer, type SearchParams } from '@/lib/types'
import { cn, formatPrice } from '@/lib/utils'

type SortKey = 'price' | 'duration' | 'departure'
const SORTS: { key: SortKey; label: string }[] = [
  { key: 'price', label: 'Cheapest' },
  { key: 'duration', label: 'Fastest' },
  { key: 'departure', label: 'Earliest' },
]
const STOP_OPTIONS = [
  { value: 0, label: 'Non-stop' },
  { value: 1, label: '1 stop' },
  { value: 2, label: '2+ stops' },
]

export function FlightResults({ offers, search }: { offers: FlightOffer[]; search: SearchParams }) {
  const seated = search.adults + search.children
  const priceOf = (o: FlightOffer) => o.baseFare + o.taxes
  const maxPossible = offers.length ? Math.max(...offers.map(priceOf)) : 0
  const minPossible = offers.length ? Math.min(...offers.map(priceOf)) : 0
  const airlines = useMemo(() => [...new Map(offers.map((o) => [o.airline.code, o.airline])).values()], [offers])

  const [sort, setSort] = useState<SortKey>('price')
  const [maxPrice, setMaxPrice] = useState(maxPossible)
  const [stops, setStops] = useState<number[]>([])
  const [airlineFilter, setAirlineFilter] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)

  const filtered = useMemo(() => {
    const list = offers.filter(
      (o) =>
        priceOf(o) <= maxPrice &&
        (stops.length === 0 || stops.includes(Math.min(o.stops, 2))) &&
        (airlineFilter.length === 0 || airlineFilter.includes(o.airline.code)),
    )
    return list.sort((a, b) =>
      sort === 'price' ? priceOf(a) - priceOf(b) : sort === 'duration' ? a.durationMinutes - b.durationMinutes : a.departureAt.localeCompare(b.departureAt),
    )
  }, [offers, maxPrice, stops, airlineFilter, sort])

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
  const reset = () => {
    setMaxPrice(maxPossible)
    setStops([])
    setAirlineFilter([])
  }
  const activeFilters = stops.length + airlineFilter.length + (maxPrice < maxPossible ? 1 : 0)
  const paxQuery = `adults=${search.adults}&children=${search.children}&infants=${search.infants}`

  const cheapest = offers.length ? [...offers].sort((a, b) => priceOf(a) - priceOf(b))[0] : null
  const fastest = offers.length ? [...offers].sort((a, b) => a.durationMinutes - b.durationMinutes)[0] : null

  if (offers.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-navy-200 bg-white px-6 py-16 text-center">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-sky-50">
          <PlaneTakeoff className="h-7 w-7 text-sky-500" />
        </div>
        <h2 className="text-lg font-bold text-navy-900">No flights on this route</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-navy-500">Try a different origin, destination, or date — our demo network covers 20 major airports.</p>
      </div>
    )
  }

  const filtersPanel = (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-bold text-navy-900">
          <SlidersHorizontal className="h-4 w-4 text-sky-500" /> Filters
        </h2>
        {activeFilters > 0 && (
          <button onClick={reset} className="flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline">
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        )}
      </div>

      <section>
        <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-navy-400">Stops</h3>
        <div className="space-y-2">
          {STOP_OPTIONS.map((s) => (
            <Check key={s.value} checked={stops.includes(s.value)} onChange={() => setStops(toggle(stops, s.value))} label={s.label} count={offers.filter((o) => Math.min(o.stops, 2) === s.value).length} />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-navy-400">Max price</h3>
          <span className="text-sm font-bold text-navy-900">{formatPrice(maxPrice)}</span>
        </div>
        <input
          type="range"
          min={minPossible}
          max={maxPossible}
          step={5}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-sky-500"
          aria-label="Maximum price per adult"
        />
        <div className="mt-1 flex justify-between text-xs text-navy-400">
          <span>{formatPrice(minPossible)}</span>
          <span>{formatPrice(maxPossible)}</span>
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-navy-400">Airlines</h3>
        <div className="space-y-2">
          {airlines.map((a) => (
            <Check key={a.code} checked={airlineFilter.includes(a.code)} onChange={() => setAirlineFilter(toggle(airlineFilter, a.code))} label={a.name} count={offers.filter((o) => o.airline.code === a.code).length} />
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-navy-400">Cabin class</h3>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(CABIN_LABELS) as CabinClass[]).map((c) => (
            <Link
              key={c}
              href={`/flights?${toQueryString({ ...search, cabin: c })}`}
              className={cn(
                'rounded-xl border px-2 py-2 text-center text-xs font-semibold transition-colors',
                search.cabin === c ? 'border-navy-900 bg-navy-900 text-white' : 'border-navy-100 text-navy-600 hover:border-navy-300',
              )}
            >
              {CABIN_LABELS[c]}
            </Link>
          ))}
        </div>
      </section>
    </div>
  )

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-24 rounded-3xl border border-navy-100/70 bg-white p-6">{filtersPanel}</div>
      </aside>

      {showFilters && (
        <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-sm lg:hidden" onClick={() => setShowFilters(false)}>
          <div className="animate-fade-up absolute inset-x-0 bottom-0 max-h-[85vh] overflow-auto rounded-t-3xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setShowFilters(false)} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full hover:bg-navy-50" aria-label="Close filters">
              <X className="h-5 w-5" />
            </button>
            {filtersPanel}
            <button onClick={() => setShowFilters(false)} className="mt-6 w-full rounded-full bg-navy-900 py-3 text-sm font-bold text-white">
              Show {filtered.length} flights
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2 rounded-3xl border border-navy-100/70 bg-white p-2">
          {SORTS.map((s) => {
            const highlight = s.key === 'price' ? cheapest && formatPrice(priceOf(cheapest)) : s.key === 'duration' ? fastest && `${Math.floor(fastest.durationMinutes / 60)}h ${fastest.durationMinutes % 60}m` : null
            return (
              <button
                key={s.key}
                onClick={() => setSort(s.key)}
                className={cn('rounded-2xl px-3 py-2.5 text-left transition-colors', sort === s.key ? 'bg-navy-900 text-white' : 'hover:bg-navy-50')}
              >
                <span className="flex items-center gap-1.5 text-sm font-bold">
                  <ArrowDownUp className={cn('h-3.5 w-3.5', sort === s.key ? 'text-sky-300' : 'text-navy-300')} />
                  {s.label}
                </span>
                {highlight && <span className={cn('text-xs', sort === s.key ? 'text-navy-200' : 'text-navy-400')}>{highlight}</span>}
              </button>
            )
          })}
        </div>

        <div className="flex items-center justify-between px-1">
          <p className="text-sm text-navy-500">
            <span className="font-bold text-navy-900">{filtered.length}</span> of {offers.length} demo flights
          </p>
          <button onClick={() => setShowFilters(true)} className="flex items-center gap-2 rounded-full border border-navy-100 bg-white px-4 py-2 text-sm font-semibold text-navy-700 lg:hidden">
            <SlidersHorizontal className="h-4 w-4" /> Filters {activeFilters > 0 && <span className="rounded-full bg-sky-500 px-1.5 text-xs text-white">{activeFilters}</span>}
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-navy-200 bg-white px-6 py-14 text-center">
            <SlidersHorizontal className="mx-auto mb-3 h-8 w-8 text-navy-200" />
            <p className="font-bold text-navy-900">No flights match these filters</p>
            <button onClick={reset} className="mt-3 text-sm font-semibold text-sky-600 hover:underline">
              Clear all filters
            </button>
          </div>
        ) : (
          filtered.map((o, i) => <FlightCard key={o.id} offer={o} passengers={seated} index={i} selectHref={`/flights/${o.id}/passengers?${paxQuery}`} />)
        )}
      </div>
    </div>
  )
}

function Check({ checked, onChange, label, count }: { checked: boolean; onChange: () => void; label: string; count: number }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-xl px-1 py-1 text-sm text-navy-700 hover:text-navy-950">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 rounded accent-sky-500" />
      <span className="flex-1">{label}</span>
      <span className="text-xs text-navy-300">{count}</span>
    </label>
  )
}
