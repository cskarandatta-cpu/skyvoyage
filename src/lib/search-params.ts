import type { CabinClass, SearchParams, TripType } from './types'
import { CABIN_LABELS } from './types'
import { findAirport } from './fixtures'

const CABINS = Object.keys(CABIN_LABELS) as CabinClass[]

export function todayPlus(days: number) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

function int(v: string | undefined, fallback: number, min: number, max: number) {
  const n = Number.parseInt(v ?? '', 10)
  if (Number.isNaN(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

/** Parse and sanitise URL search params into a SearchParams object. */
export function parseSearchParams(raw: Record<string, string | string[] | undefined>): SearchParams {
  const get = (k: string) => (Array.isArray(raw[k]) ? raw[k]?.[0] : raw[k]) as string | undefined
  const cabin = (get('cabin') ?? '').toUpperCase() as CabinClass
  const tripType: TripType = get('trip') === 'ROUND_TRIP' ? 'ROUND_TRIP' : 'ONE_WAY'
  const adults = int(get('adults'), 1, 1, 9)
  return {
    origin: (get('from') ?? 'JFK').toUpperCase(),
    destination: (get('to') ?? 'LHR').toUpperCase(),
    departDate: /^\d{4}-\d{2}-\d{2}$/.test(get('depart') ?? '') ? get('depart')! : todayPlus(14),
    returnDate: tripType === 'ROUND_TRIP' && /^\d{4}-\d{2}-\d{2}$/.test(get('return') ?? '') ? get('return') : undefined,
    tripType,
    adults,
    children: int(get('children'), 0, 0, 8),
    infants: int(get('infants'), 0, 0, adults),
    cabin: CABINS.includes(cabin) ? cabin : 'ECONOMY',
  }
}

export function toQueryString(p: SearchParams) {
  const q = new URLSearchParams({
    from: p.origin,
    to: p.destination,
    depart: p.departDate,
    trip: p.tripType,
    adults: String(p.adults),
    children: String(p.children),
    infants: String(p.infants),
    cabin: p.cabin,
  })
  if (p.returnDate) q.set('return', p.returnDate)
  return q.toString()
}

export type SearchErrors = Partial<Record<'origin' | 'destination' | 'departDate' | 'returnDate' | 'passengers', string>>

export function validateSearch(p: SearchParams): SearchErrors {
  const errors: SearchErrors = {}
  const today = new Date().toISOString().slice(0, 10)
  if (!findAirport(p.origin)) errors.origin = 'Choose a departure airport'
  if (!findAirport(p.destination)) errors.destination = 'Choose a destination airport'
  if (p.origin && p.origin === p.destination) errors.destination = 'Destination must differ from origin'
  if (!p.departDate) errors.departDate = 'Pick a departure date'
  else if (p.departDate < today) errors.departDate = 'Departure can’t be in the past'
  if (p.tripType === 'ROUND_TRIP') {
    if (!p.returnDate) errors.returnDate = 'Pick a return date'
    else if (p.returnDate < p.departDate) errors.returnDate = 'Return must be after departure'
  }
  if (p.adults + p.children > 9) errors.passengers = 'Maximum 9 seated passengers per booking'
  else if (p.infants > p.adults) errors.passengers = 'Each infant must travel with an adult'
  return errors
}
