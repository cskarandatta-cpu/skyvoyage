/**
 * Demo data for SkyVoyage.
 *
 * Everything in this file is sample content — NOT live airline inventory.
 * Later milestones move airports/offers into the database and swap the
 * demo flight provider (see flight-provider.ts) for a real flight API.
 */
import type { Airline, Airport } from './types'

export const AIRPORTS: Airport[] = [
  { code: 'JFK', name: 'John F. Kennedy International', city: 'New York', country: 'United States' },
  { code: 'LAX', name: 'Los Angeles International', city: 'Los Angeles', country: 'United States' },
  { code: 'SFO', name: 'San Francisco International', city: 'San Francisco', country: 'United States' },
  { code: 'ORD', name: "O'Hare International", city: 'Chicago', country: 'United States' },
  { code: 'LHR', name: 'Heathrow', city: 'London', country: 'United Kingdom' },
  { code: 'CDG', name: 'Charles de Gaulle', city: 'Paris', country: 'France' },
  { code: 'FRA', name: 'Frankfurt am Main', city: 'Frankfurt', country: 'Germany' },
  { code: 'AMS', name: 'Schiphol', city: 'Amsterdam', country: 'Netherlands' },
  { code: 'DXB', name: 'Dubai International', city: 'Dubai', country: 'United Arab Emirates' },
  { code: 'DOH', name: 'Hamad International', city: 'Doha', country: 'Qatar' },
  { code: 'SIN', name: 'Changi', city: 'Singapore', country: 'Singapore' },
  { code: 'HND', name: 'Haneda', city: 'Tokyo', country: 'Japan' },
  { code: 'HKG', name: 'Hong Kong International', city: 'Hong Kong', country: 'Hong Kong' },
  { code: 'SYD', name: 'Kingsford Smith', city: 'Sydney', country: 'Australia' },
  { code: 'DPS', name: 'Ngurah Rai International', city: 'Bali', country: 'Indonesia' },
  { code: 'DEL', name: 'Indira Gandhi International', city: 'New Delhi', country: 'India' },
  { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International', city: 'Mumbai', country: 'India' },
  { code: 'BLR', name: 'Kempegowda International', city: 'Bengaluru', country: 'India' },
  { code: 'IST', name: 'Istanbul Airport', city: 'Istanbul', country: 'Türkiye' },
  { code: 'YYZ', name: 'Toronto Pearson', city: 'Toronto', country: 'Canada' },
]

/** Fictional carriers so demo results are never mistaken for real schedules. */
export const AIRLINES: Airline[] = [
  { code: 'SV', name: 'SkyVoyage Air', color: 'from-navy-800 to-sky-500' },
  { code: 'AZ', name: 'Azure Pacific', color: 'from-cyan-600 to-sky-400' },
  { code: 'NR', name: 'Northern Crest', color: 'from-indigo-700 to-violet-500' },
  { code: 'MR', name: 'Meridian Airways', color: 'from-amber-500 to-orange-400' },
  { code: 'HZ', name: 'Horizon Atlantic', color: 'from-emerald-600 to-teal-400' },
  { code: 'CL', name: 'Coral Wings', color: 'from-rose-500 to-pink-400' },
]

export const AIRCRAFT = ['Airbus A350-900', 'Boeing 787-9', 'Airbus A321neo', 'Boeing 777-300ER', 'Airbus A330-900']

export function findAirport(code: string) {
  return AIRPORTS.find((a) => a.code === code.toUpperCase())
}

export const POPULAR_DESTINATIONS = [
  { code: 'DXB', city: 'Dubai', country: 'UAE', image: 'dest-dubai.png', fromPrice: 489, tag: 'Desert luxe' },
  { code: 'CDG', city: 'Paris', country: 'France', image: 'dest-paris.png', fromPrice: 412, tag: 'City of light' },
  { code: 'HND', city: 'Tokyo', country: 'Japan', image: 'dest-tokyo.png', fromPrice: 698, tag: 'Neon nights' },
  { code: 'DPS', city: 'Bali', country: 'Indonesia', image: 'dest-bali.png', fromPrice: 734, tag: 'Island calm' },
  { code: 'JFK', city: 'New York', country: 'USA', image: 'dest-newyork.png', fromPrice: 365, tag: 'Big city' },
  { code: 'SIN', city: 'Singapore', country: 'Singapore', image: 'dest-singapore.png', fromPrice: 612, tag: 'Garden city' },
]

export const FEATURED_OFFERS = [
  { origin: 'JFK', destination: 'LHR', cabin: 'BUSINESS', price: 1890, was: 2450, airline: 'Northern Crest', label: 'Lie-flat sale' },
  { origin: 'LAX', destination: 'HND', cabin: 'PREMIUM_ECONOMY', price: 980, was: 1240, airline: 'Azure Pacific', label: 'Weekend escape' },
  { origin: 'DEL', destination: 'DXB', cabin: 'ECONOMY', price: 219, was: 289, airline: 'Meridian Airways', label: 'Short hop' },
  { origin: 'SIN', destination: 'SYD', cabin: 'ECONOMY', price: 345, was: 420, airline: 'Coral Wings', label: 'Summer fares' },
] as const

export const BAGGAGE_NOTE = 'Demo baggage rules — final allowances confirmed at booking.'
