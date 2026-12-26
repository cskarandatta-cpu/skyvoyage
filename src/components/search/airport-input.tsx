'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { MapPin } from 'lucide-react'
import { AIRPORTS, findAirport } from '@/lib/fixtures'
import { cn } from '@/lib/utils'

interface Props {
  label: string
  value: string
  onChange: (code: string) => void
  error?: string
  icon: React.ReactNode
}

export function AirportInput({ label, value, onChange, error, icon }: Props) {
  const selected = findAirport(value)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return AIRPORTS.slice(0, 8)
    return AIRPORTS.filter((a) => `${a.code} ${a.city} ${a.name} ${a.country}`.toLowerCase().includes(q)).slice(0, 8)
  }, [query])

  const pick = (code: string) => {
    onChange(code)
    setQuery('')
    setOpen(false)
  }

  return (
    <div ref={ref} className="relative">
      <div
        className={cn(
          'flex h-full items-center gap-3 rounded-2xl border bg-white px-4 py-3 transition-colors focus-within:border-sky-400 focus-within:ring-4 focus-within:ring-sky-100',
          error ? 'border-rose-300' : 'border-navy-100 hover:border-navy-200',
        )}
      >
        <span className="text-sky-500">{icon}</span>
        <div className="min-w-0 flex-1">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-400">{label}</span>
          <input
            role="combobox"
            aria-expanded={open}
            aria-label={label}
            className="w-full truncate bg-transparent text-[15px] font-bold text-navy-900 outline-none placeholder:font-medium placeholder:text-navy-300"
            placeholder={selected ? `${selected.city} (${selected.code})` : 'City or airport'}
            value={open ? query : selected ? `${selected.city} (${selected.code})` : query}
            onFocus={() => {
              setOpen(true)
              setActive(0)
            }}
            onChange={(e) => {
              setQuery(e.target.value)
              setOpen(true)
              setActive(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActive((i) => Math.min(i + 1, results.length - 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActive((i) => Math.max(i - 1, 0))
              } else if (e.key === 'Enter' && open && results[active]) {
                e.preventDefault()
                pick(results[active].code)
              } else if (e.key === 'Escape') setOpen(false)
            }}
          />
        </div>
      </div>
      {error && <p className="mt-1.5 px-1 text-xs font-medium text-rose-600">{error}</p>}
      {open && (
        <ul className="animate-fade-up absolute left-0 right-0 top-full z-30 mt-2 max-h-80 overflow-auto rounded-2xl border border-navy-100 bg-white p-1.5 shadow-2xl shadow-navy-900/15 sm:min-w-80">
          {results.length === 0 && <li className="px-3 py-4 text-sm text-navy-400">No airports match “{query}”</li>}
          {results.map((a, i) => (
            <li key={a.code}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(a.code)}
                className={cn('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left', i === active && 'bg-sky-50')}
              >
                <MapPin className="h-4 w-4 shrink-0 text-navy-300" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-navy-900">
                    {a.city}, {a.country}
                  </span>
                  <span className="block truncate text-xs text-navy-400">{a.name}</span>
                </span>
                <span className="rounded-lg bg-navy-50 px-2 py-1 text-xs font-bold text-navy-700">{a.code}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
