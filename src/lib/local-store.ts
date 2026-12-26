'use client'
/**
 * Device-local storage for wishlist and recent searches.
 * Milestone 1 keeps these in the browser; later milestones move them to the
 * Wishlist and RecentSearch database tables tied to the signed-in user.
 */
import { useCallback, useEffect, useState } from 'react'
import type { FlightOffer, SearchParams } from './types'

const WISHLIST_KEY = 'skyvoyage.wishlist'
const RECENT_KEY = 'skyvoyage.recentSearches'
const EVENT = 'skyvoyage:store'

export interface RecentSearch extends SearchParams {
  searchedAt: string
}

function read<T>(key: string): T[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(key) ?? '[]') as T[]
  } catch {
    return []
  }
}

function write<T>(key: string, value: T[]) {
  localStorage.setItem(key, JSON.stringify(value))
  window.dispatchEvent(new Event(EVENT))
}

function useStored<T>(key: string) {
  const [items, setItems] = useState<T[]>([])
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const sync = () => setItems(read<T>(key))
    sync()
    setReady(true)
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [key])
  return { items, ready }
}

export function useWishlist() {
  const { items, ready } = useStored<FlightOffer>(WISHLIST_KEY)
  const has = useCallback((id: string) => items.some((f) => f.id === id), [items])
  const toggle = useCallback((offer: FlightOffer) => {
    const current = read<FlightOffer>(WISHLIST_KEY)
    const exists = current.some((f) => f.id === offer.id)
    write(WISHLIST_KEY, exists ? current.filter((f) => f.id !== offer.id) : [offer, ...current].slice(0, 50))
    return !exists
  }, [])
  return { items, ready, has, toggle }
}

export function recordRecentSearch(p: SearchParams) {
  const key = (s: SearchParams) => `${s.origin}-${s.destination}-${s.departDate}-${s.returnDate ?? ''}-${s.cabin}`
  const current = read<RecentSearch>(RECENT_KEY).filter((s) => key(s) !== key(p))
  write(RECENT_KEY, [{ ...p, searchedAt: new Date().toISOString() }, ...current].slice(0, 12))
}

export function useRecentSearches() {
  return useStored<RecentSearch>(RECENT_KEY)
}
