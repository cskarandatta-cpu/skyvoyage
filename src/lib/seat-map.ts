/**
 * Demo aircraft seat maps. Occupancy is generated deterministically per flight,
 * standing in for the SeatSelection table that later milestones read from.
 */
import type { CabinClass } from './types'
import { seededRandom } from './utils'

export type SeatKind = 'standard' | 'premium'
export interface Seat {
  id: string
  row: number
  letter: string
  occupied: boolean
  kind: SeatKind
  price: number
  position: 'Window' | 'Middle' | 'Aisle'
}
export interface SeatMap {
  cabin: CabinClass
  /** Letter groups, e.g. [['A','B','C'],['D','E','F']] — aisles fall between groups */
  groups: string[][]
  rows: { row: number; exit: boolean; seats: Seat[] }[]
}

const LAYOUTS: Record<CabinClass, { groups: string[][]; first: number; count: number; premiumRows: number[]; exitRows: number[]; std: number; prem: number }> = {
  ECONOMY: { groups: [['A', 'B', 'C'], ['D', 'E', 'F'], ['G', 'H', 'K']], first: 20, count: 22, premiumRows: [20, 21], exitRows: [30], std: 12, prem: 39 },
  PREMIUM_ECONOMY: { groups: [['A', 'C'], ['D', 'E', 'F'], ['H', 'K']], first: 10, count: 7, premiumRows: [10], exitRows: [], std: 0, prem: 29 },
  BUSINESS: { groups: [['A'], ['D', 'G'], ['K']], first: 1, count: 8, premiumRows: [1], exitRows: [], std: 0, prem: 0 },
  FIRST: { groups: [['A'], ['E'], ['K']], first: 1, count: 4, premiumRows: [], exitRows: [], std: 0, prem: 0 },
}

export function buildSeatMap(flightId: string, cabin: CabinClass): SeatMap {
  const layout = LAYOUTS[cabin]
  const rand = seededRandom(`seats-${flightId}`)
  const allLetters = layout.groups.flat()
  const rows = Array.from({ length: layout.count }, (_, i) => {
    const row = layout.first + i
    const exit = layout.exitRows.includes(row)
    const premium = exit || layout.premiumRows.includes(row)
    const seats: Seat[] = allLetters.map((letter) => {
      const group = layout.groups.find((g) => g.includes(letter))!
      const gi = layout.groups.indexOf(group)
      const idx = group.indexOf(letter)
      const isWindow = (gi === 0 && idx === 0) || (gi === layout.groups.length - 1 && idx === group.length - 1)
      const isAisle = !isWindow && (idx === 0 || idx === group.length - 1)
      return {
        id: `${row}${letter}`,
        row,
        letter,
        occupied: rand() < (premium ? 0.45 : 0.38),
        kind: premium ? 'premium' : 'standard',
        price: premium ? layout.prem : layout.std,
        position: isWindow || group.length === 1 ? 'Window' : isAisle ? 'Aisle' : 'Middle',
      }
    })
    return { row, exit, seats }
  })
  return { cabin, groups: layout.groups, rows }
}
