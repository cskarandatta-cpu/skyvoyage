'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Armchair, ArrowRight, Baby, Check, DoorOpen, Info, Plane, User } from 'lucide-react'
import { toast } from 'sonner'
import type { Seat, SeatMap } from '@/lib/seat-map'
import { CABIN_LABELS, type FlightOffer } from '@/lib/types'
import { cn, formatDate, formatDuration, formatPrice, formatTime } from '@/lib/utils'
import { AirlineLogo } from '@/components/flights/flight-card'
import { saveBookingDraftAction } from '@/app/booking-actions'
import type { DraftData } from '@/lib/booking-draft'

export interface Traveller {
  key: string
  label: string
  type: 'ADULT' | 'CHILD'
}

/** Child fares are 75% of the adult base fare in the demo fare rules. */
const CHILD_FARE_RATIO = 0.75

export function SeatSelector({ offer, map, travellers, infants, draftId, initialData }: { offer: FlightOffer; map: SeatMap; travellers: Traveller[]; infants: number; draftId: string; initialData: DraftData }) {
  const router = useRouter()
  const [assignments, setAssignments] = useState<Record<string, string>>(initialData.seats)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [activeKey, setActiveKey] = useState(travellers[0]?.key)
  const seatsById = useMemo(() => new Map(map.rows.flatMap((r) => r.seats).map((s) => [s.id, s])), [map])
  const ownerOf = (seatId: string) => Object.entries(assignments).find(([, s]) => s === seatId)?.[0]

  const choose = (seat: Seat) => {
    if (seat.occupied || !activeKey) return
    const owner = ownerOf(seat.id)
    if (owner && owner !== activeKey) {
      const who = travellers.find((t) => t.key === owner)?.label
      toast.error(`Seat ${seat.id} is already assigned to ${who}`, { description: 'Each seat can only be assigned to one passenger.' })
      return
    }
    if (owner === activeKey) {
      setAssignments(({ [activeKey]: _, ...rest }) => rest)
      return
    }
    const next = { ...assignments, [activeKey]: seat.id }
    setAssignments(next)
    const nextTraveller = travellers.find((t) => !next[t.key])
    if (nextTraveller) setActiveKey(nextTraveller.key)
  }

  const adults = travellers.filter((t) => t.type === 'ADULT').length
  const children = travellers.length - adults
  const fareTotal = offer.baseFare * adults + Math.round(offer.baseFare * CHILD_FARE_RATIO) * children
  const taxTotal = offer.taxes * travellers.length
  const seatTotal = Object.values(assignments).reduce((sum, id) => sum + (seatsById.get(id)?.price ?? 0), 0)
  const allSeated = travellers.every((t) => assignments[t.key])
  const showPrices = map.rows.some((r) => r.seats.some((s) => s.price > 0))
  const continueToExtras = async () => {
    if (!allSeated) return
    setSaving(true)
    setSaveError('')
    try {
      const result = await saveBookingDraftAction(draftId, offer.id, { ...initialData, seats: assignments } satisfies DraftData)
      if (!result.ok) { setSaveError(result.error); setSaving(false); return }
      router.push(`/flights/${encodeURIComponent(offer.id)}/extras?draft=${encodeURIComponent(draftId)}`)
    } catch {
      setSaveError('Could not save these seats. Check the MySQL connection and retry.')
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      {/* Seat map */}
      <div className="rounded-3xl border border-navy-100/70 bg-white p-4 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Choose your seats</h2>
            <p className="text-sm text-navy-500">
              {CABIN_LABELS[offer.cabin]} cabin · {offer.aircraft}
            </p>
          </div>
          <Legend showPrices={showPrices} />
        </div>

        {/* Passenger tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {travellers.map((t) => {
            const seat = assignments[t.key]
            return (
              <button
                key={t.key}
                onClick={() => setActiveKey(t.key)}
                className={cn(
                  'flex shrink-0 items-center gap-2 rounded-2xl border px-3 py-2 text-left transition-all',
                  activeKey === t.key ? 'border-sky-400 bg-sky-50 ring-4 ring-sky-100' : 'border-navy-100 hover:border-navy-200',
                )}
              >
                <span className={cn('grid h-8 w-8 place-items-center rounded-full', seat ? 'bg-navy-900 text-white' : 'bg-navy-50 text-navy-400')}>
                  {seat ? <span className="text-[11px] font-bold">{seat}</span> : <User className="h-4 w-4" />}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-navy-900">{t.label}</span>
                  <span className="block text-xs text-navy-400">{seat ? `${seatsById.get(seat)?.position} seat` : 'No seat yet'}</span>
                </span>
              </button>
            )
          })}
        </div>

        <div className="overflow-x-auto">
          <div className="mx-auto w-fit">
            {/* Nose */}
            <div className="mx-auto mb-2 flex h-20 w-full items-end justify-center rounded-t-[999px] border-x-2 border-t-2 border-navy-100 bg-gradient-to-b from-navy-50 to-white pb-3">
              <Plane className="h-5 w-5 -rotate-90 text-navy-200" />
            </div>
            <div className="rounded-b-3xl border-x-2 border-b-2 border-navy-100 px-3 pb-6 sm:px-6">
              {/* Column letters */}
              <div className="mb-2 flex items-center justify-center gap-5 pt-2">
                <span className="w-5" />
                {map.groups.map((g, gi) => (
                  <div key={gi} className="flex gap-1.5">
                    {g.map((l) => (
                      <span key={l} className="w-9 text-center text-xs font-bold text-navy-300 sm:w-10">
                        {l}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
              <div className="space-y-1.5">
                {map.rows.map((r) => (
                  <div key={r.row}>
                    {r.exit && (
                      <div className="my-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                        <DoorOpen className="h-3.5 w-3.5" /> Exit row · extra legroom <DoorOpen className="h-3.5 w-3.5 -scale-x-100" />
                      </div>
                    )}
                    <div className="flex items-center justify-center gap-5">
                      <span className="w-5 text-right text-[10px] font-semibold text-navy-300">{r.row}</span>
                      {map.groups.map((g, gi) => (
                        <div key={gi} className="flex items-center gap-1.5">
                          {g.map((l) => {
                            const seat = r.seats.find((s) => s.letter === l)!
                            const owner = ownerOf(seat.id)
                            const mine = owner === activeKey
                            const ownerIndex = owner ? travellers.findIndex((t) => t.key === owner) + 1 : 0
                            return (
                              <button
                                key={l}
                                disabled={seat.occupied}
                                onClick={() => choose(seat)}
                                title={seat.occupied ? `${seat.id} · occupied` : `${seat.id} · ${seat.position}${seat.kind === 'premium' ? ' · Preferred' : ''} · ${seat.price ? formatPrice(seat.price) : 'Included'}`}
                                aria-label={`Seat ${seat.id}, ${seat.occupied ? 'occupied' : owner ? 'selected' : 'available'}`}
                                aria-pressed={!!owner}
                                className={cn(
                                  'relative grid h-10 w-9 place-items-center rounded-t-xl rounded-b-md border-2 text-[10px] font-bold transition-all duration-150 sm:w-10',
                                  seat.occupied && 'cursor-not-allowed border-navy-100 bg-navy-100 text-navy-300',
                                  !seat.occupied && !owner && seat.kind === 'standard' && 'border-sky-200 bg-sky-50 text-sky-600 hover:-translate-y-0.5 hover:border-sky-400 hover:bg-sky-100',
                                  !seat.occupied && !owner && seat.kind === 'premium' && 'border-amber-300 bg-amber-50 text-amber-700 hover:-translate-y-0.5 hover:border-amber-400 hover:bg-amber-100',
                                  owner && (mine ? 'scale-105 border-navy-900 bg-navy-900 text-white shadow-lg shadow-navy-900/30' : 'border-navy-500 bg-navy-500 text-white'),
                                )}
                              >
                                {seat.occupied ? '×' : owner ? ownerIndex : seat.kind === 'premium' && seat.price ? <Armchair className="h-3.5 w-3.5" /> : ''}
                              </button>
                            )
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Summary */}
      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-3xl border border-navy-100/70 bg-white p-6">
          <div className="flex items-center gap-3">
            <AirlineLogo offer={offer} size="sm" />
            <div>
              <p className="text-sm font-bold text-navy-900">{offer.airline.name}</p>
              <p className="text-xs text-navy-400">
                {offer.flightNumber} · {formatDate(offer.departureAt)}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-navy-50/70 px-4 py-3">
            <div>
              <p className="text-lg font-extrabold text-navy-950">{formatTime(offer.departureAt)}</p>
              <p className="text-xs font-semibold text-navy-500">{offer.origin.code}</p>
            </div>
            <div className="text-center text-xs text-navy-400">
              {formatDuration(offer.durationMinutes)}
              <br />
              {offer.stops === 0 ? 'Non-stop' : `${offer.stops} stop${offer.stops > 1 ? 's' : ''}`}
            </div>
            <div className="text-right">
              <p className="text-lg font-extrabold text-navy-950">{formatTime(offer.arrivalAt)}</p>
              <p className="text-xs font-semibold text-navy-500">{offer.destination.code}</p>
            </div>
          </div>

          <h3 className="mb-2 mt-6 text-[11px] font-bold uppercase tracking-[0.14em] text-navy-400">Price estimate</h3>
          <dl className="space-y-2 text-sm">
            <Row label={`Base fare · ${adults} adult${adults > 1 ? 's' : ''}${children ? `, ${children} child${children > 1 ? 'ren' : ''}` : ''}`} value={formatPrice(fareTotal)} />
            <Row label="Taxes & fees" value={formatPrice(taxTotal)} />
            <Row label={`Seats (${Object.keys(assignments).length}/${travellers.length})`} value={seatTotal ? formatPrice(seatTotal) : 'Included'} />
            {infants > 0 && <Row label={`Infant${infants > 1 ? 's' : ''} on lap × ${infants}`} value="On next step" muted />}
            <Row label="Baggage & meals" value="Next step" muted />
          </dl>
          <div className="mt-4 flex items-baseline justify-between border-t border-dashed border-navy-100 pt-4">
            <span className="font-bold text-navy-900">Estimated total</span>
            <span className="text-2xl font-extrabold text-navy-950">{formatPrice(fareTotal + taxTotal + seatTotal)}</span>
          </div>
          <p className="mt-2 flex gap-1.5 text-xs text-navy-400">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Your final price is recalculated securely on our servers before demo payment.
          </p>

          <button
            disabled={!allSeated || saving}
            onClick={continueToExtras}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 py-3.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {allSeated ? <Check className="h-4 w-4" /> : null}
            {saving ? 'Saving seats…' : 'Continue to baggage & meals'} <ArrowRight className="h-4 w-4" />
          </button>
          {saveError && <p role="alert" className="mt-2 text-center text-xs font-medium text-rose-600">{saveError}</p>}
          <p className="mt-2 text-center text-xs text-navy-400">
            {allSeated ? 'All passengers seated. Continue to choose baggage and meals.' : `Pick a seat for ${travellers.filter((t) => !assignments[t.key]).length} more passenger(s).`}
          </p>
        </div>
        {infants > 0 && (
          <div className="flex gap-3 rounded-3xl border border-sky-100 bg-sky-50/60 p-4 text-sm text-navy-600">
            <Baby className="h-5 w-5 shrink-0 text-sky-500" /> Infants travel on an adult’s lap and don’t need a separate seat.
          </div>
        )}
      </aside>
    </div>
  )
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-navy-500">{label}</dt>
      <dd className={cn('font-semibold', muted ? 'text-navy-300' : 'text-navy-900')}>{value}</dd>
    </div>
  )
}

function Legend({ showPrices }: { showPrices: boolean }) {
  const items = [
    { label: 'Available', cls: 'border-sky-200 bg-sky-50' },
    { label: showPrices ? 'Preferred' : 'Front row', cls: 'border-amber-300 bg-amber-50' },
    { label: 'Selected', cls: 'border-navy-900 bg-navy-900' },
    { label: 'Occupied', cls: 'border-navy-100 bg-navy-100' },
  ]
  return (
    <div className="flex flex-wrap gap-3">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5 text-xs font-medium text-navy-500">
          <span className={cn('h-4 w-4 rounded-t-md rounded-b-sm border-2', i.cls)} /> {i.label}
        </span>
      ))}
    </div>
  )
}
