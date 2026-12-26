'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { ArrowLeftRight, CalendarDays, Loader2, PlaneLanding, PlaneTakeoff, Search } from 'lucide-react'
import { AirportInput } from './airport-input'
import { PassengerPicker } from './passenger-picker'
import { recordRecentSearch } from '@/lib/local-store'
import { toQueryString, todayPlus, validateSearch, type SearchErrors } from '@/lib/search-params'
import type { SearchParams } from '@/lib/types'
import { cn } from '@/lib/utils'

export function SearchForm({ initial, compact = false }: { initial?: Partial<SearchParams>; compact?: boolean }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [p, setP] = useState<SearchParams>(() => ({
    origin: 'JFK',
    destination: 'LHR',
    tripType: 'ROUND_TRIP',
    adults: 1,
    children: 0,
    infants: 0,
    cabin: 'ECONOMY',
    departDate: todayPlus(21),
    returnDate: todayPlus(28),
    ...initial,
  }))
  const [errors, setErrors] = useState<SearchErrors>({})
  const set = (patch: Partial<SearchParams>) => {
    setP((prev) => ({ ...prev, ...patch }))
    setErrors({})
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = { ...p, returnDate: p.tripType === 'ROUND_TRIP' ? p.returnDate : undefined }
    const errs = validateSearch(clean)
    setErrors(errs)
    if (Object.keys(errs).length) return
    recordRecentSearch(clean)
    startTransition(() => router.push(`/flights?${toQueryString(clean)}`))
  }

  const today = new Date().toISOString().slice(0, 10)

  return (
    <form
      onSubmit={submit}
      noValidate
      className={cn(
        'rounded-[28px] border border-white/60 bg-white/95 p-4 backdrop-blur sm:p-5',
        compact ? 'shadow-lg shadow-navy-900/5' : 'shadow-2xl shadow-navy-950/25',
      )}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(['ROUND_TRIP', 'ONE_WAY'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => set({ tripType: t, returnDate: t === 'ROUND_TRIP' ? p.returnDate ?? todayPlus(28) : p.returnDate })}
            className={cn('rounded-full px-4 py-1.5 text-sm font-semibold transition-colors', p.tripType === t ? 'bg-navy-900 text-white' : 'text-navy-500 hover:bg-navy-50')}
          >
            {t === 'ROUND_TRIP' ? 'Round-trip' : 'One-way'}
          </button>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_auto_1fr_0.8fr_0.8fr_1.15fr_auto]">
        <AirportInput label="From" value={p.origin} onChange={(origin) => set({ origin })} error={errors.origin} icon={<PlaneTakeoff className="h-5 w-5" />} />
        <button
          type="button"
          aria-label="Swap origin and destination"
          onClick={() => set({ origin: p.destination, destination: p.origin })}
          className="z-10 mx-auto -my-5 grid h-10 w-10 place-items-center self-center rounded-full border border-navy-100 bg-white text-navy-600 shadow-sm transition-transform duration-300 hover:rotate-180 hover:text-sky-500 lg:my-0"
        >
          <ArrowLeftRight className="h-4 w-4 rotate-90 lg:rotate-0" />
        </button>
        <AirportInput label="To" value={p.destination} onChange={(destination) => set({ destination })} error={errors.destination} icon={<PlaneLanding className="h-5 w-5" />} />

        <DateField label="Depart" value={p.departDate} min={today} onChange={(departDate) => set({ departDate })} error={errors.departDate} />
        {p.tripType === 'ROUND_TRIP' ? (
          <DateField label="Return" value={p.returnDate ?? ''} min={p.departDate || today} onChange={(returnDate) => set({ returnDate })} error={errors.returnDate} />
        ) : (
          <button
            type="button"
            onClick={() => set({ tripType: 'ROUND_TRIP', returnDate: p.returnDate ?? todayPlus(28) })}
            className="rounded-2xl border border-dashed border-navy-200 px-4 py-3 text-left text-sm font-semibold text-navy-400 transition-colors hover:border-sky-400 hover:text-sky-600"
          >
            <span className="block text-[11px] uppercase tracking-[0.12em]">Return</span>+ Add return
          </button>
        )}

        <PassengerPicker value={{ adults: p.adults, children: p.children, infants: p.infants, cabin: p.cabin }} onChange={(v) => set(v)} error={errors.passengers} />

        <button
          type="submit"
          disabled={pending}
          className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-sky-400 px-6 font-bold text-white shadow-lg shadow-sky-500/30 transition hover:brightness-110 disabled:opacity-70 lg:h-auto"
        >
          {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
          <span className="lg:hidden xl:inline">Search</span>
        </button>
      </div>
    </form>
  )
}

function DateField({ label, value, min, onChange, error }: { label: string; value: string; min: string; onChange: (v: string) => void; error?: string }) {
  return (
    <div>
      <label
        className={cn(
          'flex h-full items-center gap-3 rounded-2xl border bg-white px-4 py-3 transition-colors focus-within:border-sky-400 focus-within:ring-4 focus-within:ring-sky-100',
          error ? 'border-rose-300' : 'border-navy-100 hover:border-navy-200',
        )}
      >
        <CalendarDays className="h-5 w-5 shrink-0 text-sky-500" />
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-400">{label}</span>
          <input type="date" value={value} min={min} onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent text-[15px] font-bold text-navy-900 outline-none" />
        </span>
      </label>
      {error && <p className="mt-1.5 px-1 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  )
}
