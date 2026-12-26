export type CabinClass = 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST'
export type TripType = 'ONE_WAY' | 'ROUND_TRIP'

export const CABIN_LABELS: Record<CabinClass, string> = {
  ECONOMY: 'Economy',
  PREMIUM_ECONOMY: 'Premium Economy',
  BUSINESS: 'Business',
  FIRST: 'First Class',
}

export interface Airport {
  code: string
  name: string
  city: string
  country: string
}

export interface Airline {
  code: string
  name: string
  /** Tailwind gradient classes used for the logo placeholder */
  color: string
}

export interface FlightOffer {
  id: string
  airline: Airline
  flightNumber: string
  origin: Airport
  destination: Airport
  departureAt: string // ISO local time
  arrivalAt: string
  durationMinutes: number
  stops: number
  stopoverCodes: string[]
  cabin: CabinClass
  aircraft: string
  cabinBaggage: string
  checkedBaggage: string
  /** Per-adult base fare in USD, before taxes */
  baseFare: number
  taxes: number
  seatsLeft: number
}

export interface SearchParams {
  origin: string
  destination: string
  departDate: string
  returnDate?: string
  tripType: TripType
  adults: number
  children: number
  infants: number
  cabin: CabinClass
}
