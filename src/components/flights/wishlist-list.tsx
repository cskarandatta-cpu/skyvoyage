'use client'

import Link from 'next/link'
import { Heart } from 'lucide-react'
import { FlightCard } from './flight-card'
import { useWishlist } from '@/lib/local-store'

export function WishlistList() {
  const { items, ready } = useWishlist()
  if (!ready)
    return (
      <div className="space-y-4">
        {[0, 1].map((i) => (
          <div key={i} className="skeleton h-44 rounded-3xl" />
        ))}
      </div>
    )
  if (items.length === 0)
    return (
      <div className="rounded-3xl border border-dashed border-navy-200 bg-white px-6 py-16 text-center">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-rose-50">
          <Heart className="h-7 w-7 text-rose-400" />
        </div>
        <h2 className="text-lg font-bold text-navy-900">Your wishlist is empty</h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-navy-500">Tap the heart on any flight to keep an eye on it here.</p>
        <Link href="/flights" className="mt-5 inline-flex rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800">
          Find flights
        </Link>
      </div>
    )
  return (
    <div className="space-y-4">
      {items.map((o, i) => (
        <FlightCard key={o.id} offer={o} passengers={1} index={i} selectHref={`/flights/${o.id}/passengers?adults=1`} />
      ))}
    </div>
  )
}
