'use client'

import Link from 'next/link'
import { Briefcase, Clock, Heart, Luggage, Plane } from 'lucide-react'
import { toast } from 'sonner'
import { useWishlist } from '@/lib/local-store'
import { CABIN_LABELS, type FlightOffer } from '@/lib/types'
import { cn, formatDate, formatDuration, formatPrice, formatTime } from '@/lib/utils'

export function AirlineLogo({ offer, size = 'md' }: { offer: Pick<FlightOffer, 'airline'>; size?: 'sm' | 'md' }) {
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center rounded-2xl bg-gradient-to-br font-extrabold text-white shadow-inner',
        offer.airline.color,
        size === 'md' ? 'h-12 w-12 text-sm' : 'h-9 w-9 text-xs',
      )}
      aria-hidden
    >
      {offer.airline.code}
    </span>
  )
}

export function WishlistButton({ offer, className }: { offer: FlightOffer; className?: string }) {
  const { has, toggle, ready } = useWishlist()
  const saved = ready && has(offer.id)
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
      onClick={() => {
        const added = toggle(offer)
        toast[added ? 'success' : 'message'](added ? 'Saved to your wishlist' : 'Removed from wishlist', {
          description: `${offer.origin.city} → ${offer.destination.city} · ${offer.flightNumber}`,
        })
      }}
      className={cn(
        'grid h-10 w-10 place-items-center rounded-full border transition-all hover:scale-105',
        saved ? 'border-rose-200 bg-rose-50 text-rose-500' : 'border-navy-100 text-navy-400 hover:text-rose-500',
        className,
      )}
    >
      <Heart className={cn('h-4.5 w-4.5', saved && 'fill-current')} />
    </button>
  )
}

export function FlightCard({ offer, passengers, selectHref, index = 0 }: { offer: FlightOffer; passengers: number; selectHref: string; index?: number }) {
  const total = (offer.baseFare + offer.taxes) * passengers
  const nextDay = offer.arrivalAt.slice(0, 10) !== offer.departureAt.slice(0, 10)

  return (
    <article
      className="animate-fade-up group overflow-hidden rounded-3xl border border-navy-100/70 bg-white shadow-[0_1px_2px_rgba(11,26,59,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-xl hover:shadow-navy-900/8"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="grid gap-5 p-5 md:grid-cols-[1fr_auto] md:p-6">
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <AirlineLogo offer={offer} />
            <div className="min-w-0">
              <p className="truncate font-bold text-navy-900">{offer.airline.name}</p>
              <p className="text-xs text-navy-400">
                {offer.flightNumber} · {offer.aircraft}
              </p>
            </div>
            <span className="ml-auto rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-600">{CABIN_LABELS[offer.cabin]}</span>
          </div>

          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-4">
            <div>
              <p className="text-2xl font-extrabold tracking-tight text-navy-950">{formatTime(offer.departureAt)}</p>
              <p className="text-sm font-semibold text-navy-500">{offer.origin.code}</p>
            </div>
            <div className="text-center">
              <p className="mb-1 flex items-center justify-center gap-1 text-xs font-medium text-navy-400">
                <Clock className="h-3 w-3" /> {formatDuration(offer.durationMinutes)}
              </p>
              <div className="relative flex items-center">
                <span className="h-2 w-2 rounded-full border-2 border-navy-300" />
                <span className="dotted-route h-1 flex-1 text-navy-200" />
                {offer.stopoverCodes.map((c) => (
                  <span key={c} className="flex items-center">
                    <span className="h-2 w-2 rounded-full bg-amber-400 ring-2 ring-white" title={`Stop in ${c}`} />
                    <span className="dotted-route h-1 w-8 text-navy-200 sm:w-14" />
                  </span>
                ))}
                <Plane className="h-4 w-4 text-sky-500 transition-transform duration-500 group-hover:translate-x-1" />
              </div>
              <p className={cn('mt-1 text-xs font-semibold', offer.stops === 0 ? 'text-emerald-600' : 'text-amber-600')}>
                {offer.stops === 0 ? 'Non-stop' : `${offer.stops} stop${offer.stops > 1 ? 's' : ''} · ${offer.stopoverCodes.join(', ')}`}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-extrabold tracking-tight text-navy-950">
                {formatTime(offer.arrivalAt)}
                {nextDay && <sup className="ml-0.5 text-xs font-bold text-sunset">+1</sup>}
              </p>
              <p className="text-sm font-semibold text-navy-500">{offer.destination.code}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-navy-500">
            <span className="flex items-center gap-1.5">
              <Briefcase className="h-3.5 w-3.5 text-navy-300" /> Cabin {offer.cabinBaggage}
            </span>
            <span className="flex items-center gap-1.5">
              <Luggage className="h-3.5 w-3.5 text-navy-300" /> Checked {offer.checkedBaggage}
            </span>
            <span>{formatDate(offer.departureAt)}</span>
            {offer.seatsLeft <= 5 && <span className="font-semibold text-rose-500">Only {offer.seatsLeft} seats left</span>}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-dashed border-navy-100 pt-4 md:w-48 md:flex-col md:items-end md:justify-center md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <div className="md:text-right">
            <p className="text-xs text-navy-400">per adult from</p>
            <p className="text-3xl font-extrabold tracking-tight text-navy-950">{formatPrice(offer.baseFare + offer.taxes)}</p>
            {passengers > 1 && <p className="text-xs text-navy-400">{formatPrice(total)} for {passengers}</p>}
          </div>
          <div className="flex items-center gap-2">
            <WishlistButton offer={offer} />
            <Link
              href={selectHref}
              className="rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-navy-900/20 transition hover:bg-sky-500 hover:shadow-sky-500/30"
            >
              Start booking
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
