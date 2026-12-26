import { and, eq, gt } from 'drizzle-orm'
import { bookingDrafts } from '@db/schema'
import { db } from '@db/index'
import { getCurrentUser } from '@/lib/auth'

export type PassengerType = 'ADULT' | 'CHILD' | 'INFANT'
export type MealChoice = 'NO_PREFERENCE' | 'VEGETARIAN' | 'VEGAN' | 'GLUTEN_FREE' | 'CHILD_MEAL'
export interface DraftPassenger {
  key: string
  type: PassengerType
  firstName: string
  lastName: string
  dateOfBirth: string
  gender: 'FEMALE' | 'MALE' | 'NON_BINARY' | 'PREFER_NOT_TO_SAY'
  nationality: string
  passportNumber: string
}
export interface DraftData {
  adults: number
  children: number
  infants: number
  passengers: DraftPassenger[]
  seats: Record<string, string>
  extras: Record<string, { bags: number; meal: MealChoice }>
}

const genders = new Set(['FEMALE', 'MALE', 'NON_BINARY', 'PREFER_NOT_TO_SAY'])
const meals = new Set<MealChoice>(['NO_PREFERENCE', 'VEGETARIAN', 'VEGAN', 'GLUTEN_FREE', 'CHILD_MEAL'])

export function emptyDraftData(adults: number, children: number, infants: number): DraftData {
  const passengers: DraftPassenger[] = [
    ...Array.from({ length: adults }, (_, i) => ({ key: `A${i + 1}`, type: 'ADULT' as const })),
    ...Array.from({ length: children }, (_, i) => ({ key: `C${i + 1}`, type: 'CHILD' as const })),
    ...Array.from({ length: infants }, (_, i) => ({ key: `I${i + 1}`, type: 'INFANT' as const })),
  ].map((passenger) => ({ ...passenger, firstName: '', lastName: '', dateOfBirth: '', gender: 'PREFER_NOT_TO_SAY', nationality: '', passportNumber: '' }))
  return { adults, children, infants, passengers, seats: {}, extras: Object.fromEntries(passengers.map((p) => [p.key, { bags: 0, meal: 'NO_PREFERENCE' }])) }
}

export function parseDraftData(value: unknown): DraftData | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const raw = value as Record<string, unknown>
  const { adults, children, infants } = raw
  if (!Number.isInteger(adults) || !Number.isInteger(children) || !Number.isInteger(infants)) return null
  if ((adults as number) < 1 || (adults as number) > 9 || (children as number) < 0 || (adults as number) + (children as number) > 9 || (infants as number) < 0 || (infants as number) > (adults as number)) return null
  const count = (adults as number) + (children as number) + (infants as number)
  if (!Array.isArray(raw.passengers) || raw.passengers.length !== count) return null
  const expected = emptyDraftData(adults as number, children as number, infants as number).passengers
  const passengers: DraftPassenger[] = []
  for (let i = 0; i < expected.length; i++) {
    const item = raw.passengers[i]
    if (!item || typeof item !== 'object' || Array.isArray(item)) return null
    const p = item as Record<string, unknown>
    if (p.key !== expected[i].key || p.type !== expected[i].type || typeof p.firstName !== 'string' || p.firstName.trim().length < 1 || p.firstName.length > 100 || typeof p.lastName !== 'string' || p.lastName.trim().length < 1 || p.lastName.length > 100) return null
    if (typeof p.dateOfBirth !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(p.dateOfBirth) || Number.isNaN(Date.parse(`${p.dateOfBirth}T00:00:00Z`)) || p.dateOfBirth > new Date().toISOString().slice(0, 10)) return null
    if (typeof p.gender !== 'string' || !genders.has(p.gender) || typeof p.nationality !== 'string' || !p.nationality.trim() || p.nationality.length > 80 || typeof p.passportNumber !== 'string' || p.passportNumber.length > 80) return null
    passengers.push({ key: p.key as string, type: p.type as PassengerType, firstName: p.firstName.trim(), lastName: p.lastName.trim(), dateOfBirth: p.dateOfBirth, gender: p.gender as DraftPassenger['gender'], nationality: p.nationality.trim(), passportNumber: p.passportNumber.trim() })
  }

  const seatsRaw = raw.seats
  if (!seatsRaw || typeof seatsRaw !== 'object' || Array.isArray(seatsRaw)) return null
  const seats: Record<string, string> = {}
  for (const [key, seat] of Object.entries(seatsRaw)) {
    if (!expected.some((p) => p.type !== 'INFANT' && p.key === key) || typeof seat !== 'string' || !/^[0-9]{1,2}[A-Z]$/.test(seat)) return null
    seats[key] = seat
  }

  const extrasRaw = raw.extras
  if (!extrasRaw || typeof extrasRaw !== 'object' || Array.isArray(extrasRaw)) return null
  const extras: DraftData['extras'] = {}
  for (const p of expected) {
    const item = (extrasRaw as Record<string, unknown>)[p.key]
    if (!item || typeof item !== 'object' || Array.isArray(item)) return null
    const extra = item as Record<string, unknown>
    if (!Number.isInteger(extra.bags) || (extra.bags as number) < 0 || (extra.bags as number) > 2 || typeof extra.meal !== 'string' || !meals.has(extra.meal as MealChoice)) return null
    extras[p.key] = { bags: extra.bags as number, meal: extra.meal as MealChoice }
  }
  return { adults: adults as number, children: children as number, infants: infants as number, passengers, seats, extras }
}

export async function getOwnedDraft(id: string) {
  const user = await getCurrentUser()
  if (!user) return null
  const [draft] = await db.select().from(bookingDrafts).where(and(eq(bookingDrafts.id, id), eq(bookingDrafts.userId, user.id), gt(bookingDrafts.expiresAt, new Date()))).limit(1)
  if (!draft) return null
  const data = parseDraftData(draft.data)
  return data ? { draft, data, user } : null
}
