'use client'

import { useEffect, useRef, useState } from 'react'
import { Minus, Plus, Users } from 'lucide-react'
import { CABIN_LABELS, type CabinClass } from '@/lib/types'
import { cn } from '@/lib/utils'

interface Value {
  adults: number
  children: number
  infants: number
  cabin: CabinClass
}

export function PassengerPicker({ value, onChange, error }: { value: Value; onChange: (v: Value) => void; error?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const total = value.adults + value.children + value.infants
  const rows = [
    { key: 'adults', label: 'Adults', hint: '12+ years', min: 1, max: 9 - value.children },
    { key: 'children', label: 'Children', hint: '2–11 years', min: 0, max: 9 - value.adults },
    { key: 'infants', label: 'Infants', hint: 'Under 2, on lap', min: 0, max: value.adults },
  ] as const

  const change = (key: (typeof rows)[number]['key'], n: number) => {
    const next = { ...value, [key]: n }
    if (next.infants > next.adults) next.infants = next.adults
    onChange(next)
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cn(
          'flex h-full w-full items-center gap-3 rounded-2xl border bg-white px-4 py-3 text-left transition-colors hover:border-navy-200',
          open ? 'border-sky-400 ring-4 ring-sky-100' : error ? 'border-rose-300' : 'border-navy-100',
        )}
      >
        <Users className="h-5 w-5 shrink-0 text-sky-500" />
        <span className="min-w-0">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-400">Travellers & cabin</span>
          <span className="block truncate text-[15px] font-bold text-navy-900">
            {total} {total === 1 ? 'traveller' : 'travellers'} · {CABIN_LABELS[value.cabin]}
          </span>
        </span>
      </button>
      {error && <p className="mt-1.5 px-1 text-xs font-medium text-rose-600">{error}</p>}
      {open && (
        <div className="animate-fade-up absolute right-0 top-full z-30 mt-2 w-full min-w-72 rounded-2xl border border-navy-100 bg-white p-4 shadow-2xl shadow-navy-900/15 sm:w-80">
          {rows.map((r) => {
            const n = value[r.key]
            return (
              <div key={r.key} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="text-sm font-semibold text-navy-900">{r.label}</p>
                  <p className="text-xs text-navy-400">{r.hint}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label={`Fewer ${r.label}`}
                    disabled={n <= r.min}
                    onClick={() => change(r.key, n - 1)}
                    className="grid h-8 w-8 place-items-center rounded-full border border-navy-100 text-navy-700 hover:bg-navy-50 disabled:opacity-30"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-5 text-center text-sm font-bold">{n}</span>
                  <button
                    type="button"
                    aria-label={`More ${r.label}`}
                    disabled={n >= r.max}
                    onClick={() => change(r.key, n + 1)}
                    className="grid h-8 w-8 place-items-center rounded-full border border-navy-100 text-navy-700 hover:bg-navy-50 disabled:opacity-30"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
          <div className="mt-2 border-t border-navy-50 pt-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-400">Cabin class</p>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(CABIN_LABELS) as CabinClass[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onChange({ ...value, cabin: c })}
                  className={cn(
                    'rounded-xl border px-2 py-2 text-xs font-semibold transition-colors',
                    value.cabin === c ? 'border-navy-900 bg-navy-900 text-white' : 'border-navy-100 text-navy-600 hover:border-navy-200',
                  )}
                >
                  {CABIN_LABELS[c]}
                </button>
              ))}
            </div>
          </div>
          <button type="button" onClick={() => setOpen(false)} className="mt-4 w-full rounded-full bg-navy-50 py-2 text-sm font-semibold text-navy-800 hover:bg-navy-100">
            Done
          </button>
        </div>
      )}
    </div>
  )
}
