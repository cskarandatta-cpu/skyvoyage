/**
 * Flight search provider.
 *
 * `demoFlightProvider` generates deterministic sample offers from fixtures.
 * To integrate a real flight API later, implement `FlightProvider` and export
 * it as `flightProvider` — the pages only depend on this interface.
 */
import { AIRCRAFT, AIRLINES, findAirport } from './fixtures'
import type { CabinClass, FlightOffer, SearchParams } from './types'
import { seededRandom } from './utils'

export interface FlightProvider {
  search(params: SearchParams): Promise<FlightOffer[]>
  getOffer(id: string): Promise<FlightOffer | null>
}

const CABIN_MULTIPLIER: Record<CabinClass, number> = {
  ECONOMY: 1,
  PREMIUM_ECONOMY: 1.7,
  BUSINESS: 3.4,
  FIRST: 5.6,
}

const BAGGAGE: Record<CabinClass, { cabin: string; checked: string }> = {
  ECONOMY: { cabin: '1 × 7 kg', checked: '1 × 23 kg' },
  PREMIUM_ECONOMY: { cabin: '1 × 10 kg', checked: '2 × 23 kg' },
  BUSINESS: { cabin: '2 × 7 kg', checked: '2 × 32 kg' },
  FIRST: { cabin: '2 × 7 kg', checked: '3 × 32 kg' },
}

const HUBS = ['DXB', 'DOH', 'IST', 'FRA', 'AMS', 'SIN', 'HKG', 'ORD']

function addMinutes(isoLocal: string, minutes: number) {
  const d = new Date(`${isoLocal}Z`)
  d.setUTCMinutes(d.getUTCMinutes() + minutes)
  return d.toISOString().slice(0, 16)
}

function generate(origin: string, destination: string, date: string, cabin: CabinClass): FlightOffer[] {
  const from = findAirport(origin)
  const to = findAirport(destination)
  if (!from || !to || from.code === to.code) return []

  // Route "distance" is stable per city pair so durations/prices feel consistent.
  const routeRand = seededRandom([from.code, to.code].sort().join('-'))
  const baseDuration = 90 + Math.floor(routeRand() * 720)
  const routeBase = 120 + baseDuration * 0.55

  const rand = seededRandom(`${from.code}-${to.code}-${date}-${cabin}`)
  const count = 9 + Math.floor(rand() * 5)
  const offers: FlightOffer[] = []

  for (let i = 0; i < count; i++) {
    const airline = AIRLINES[Math.floor(rand() * AIRLINES.length)]
    const stops = baseDuration < 240 ? (rand() < 0.8 ? 0 : 1) : rand() < 0.4 ? 0 : rand() < 0.8 ? 1 : 2
    const layover = stops * (55 + Math.floor(rand() * 150))
    const duration = Math.round((baseDuration + layover + Math.floor(rand() * 40)) / 5) * 5
    const depHour = 5 + Math.floor(rand() * 18)
    const depMin = [0, 10, 15, 25, 30, 40, 45, 55][Math.floor(rand() * 8)]
    const departureAt = `${date}T${String(depHour).padStart(2, '0')}:${String(depMin).padStart(2, '0')}`
    const fareNoise = 0.8 + rand() * 0.6 - stops * 0.12
    const baseFare = Math.round(routeBase * fareNoise * CABIN_MULTIPLIER[cabin])
    const stopoverCodes = HUBS.filter((h) => h !== from.code && h !== to.code)
      .sort(() => rand() - 0.5)
      .slice(0, stops)

    offers.push({
      id: `${from.code}-${to.code}-${date}-${cabin}-${i}`,
      airline,
      flightNumber: `${airline.code} ${100 + Math.floor(rand() * 899)}`,
      origin: from,
      destination: to,
      departureAt,
      arrivalAt: addMinutes(departureAt, duration),
      durationMinutes: duration,
      stops,
      stopoverCodes,
      cabin,
      aircraft: AIRCRAFT[Math.floor(rand() * AIRCRAFT.length)],
      cabinBaggage: BAGGAGE[cabin].cabin,
      checkedBaggage: BAGGAGE[cabin].checked,
      baseFare,
      taxes: Math.round(baseFare * 0.14 + 28),
      seatsLeft: 2 + Math.floor(rand() * 14),
    })
  }
  return offers
}

export const demoFlightProvider: FlightProvider = {
  async search(params) {
    return generate(params.origin, params.destination, params.departDate, params.cabin)
  },
  async getOffer(id) {
    const [origin, destination, y, m, d, cabin, idx] = id.split('-')
    if (!origin || !destination || !cabin) return null
    const date = `${y}-${m}-${d}`
    const offers = generate(origin, destination, date, cabin as CabinClass)
    return offers[Number(idx)] ?? null
  },
}

export const flightProvider: FlightProvider = demoFlightProvider
