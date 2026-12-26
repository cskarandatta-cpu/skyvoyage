'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, BaggageClaim, Utensils } from 'lucide-react'
import type { FlightOffer } from '@/lib/types'
import type { DraftData, MealChoice } from '@/lib/booking-draft'
import { EXTRA_BAG_PRICE, calculateBookingPrice } from '@/lib/booking-pricing'
import { saveBookingDraftAction } from '@/app/booking-actions'
import { formatPrice } from '@/lib/utils'

const mealOptions: { value: MealChoice; label: string }[] = [
  { value: 'NO_PREFERENCE', label: 'No preference' }, { value: 'VEGETARIAN', label: 'Vegetarian' },
  { value: 'VEGAN', label: 'Vegan' }, { value: 'GLUTEN_FREE', label: 'Gluten-free' }, { value: 'CHILD_MEAL', label: 'Child meal' },
]
const selectClass = 'h-11 w-full rounded-xl border border-navy-100 bg-white px-3 text-sm font-medium outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100'

export function ExtrasSelector({ offer, draftId, data }: { offer: FlightOffer; draftId: string; data: DraftData }) {
  const router = useRouter()
  const [extras, setExtras] = useState(data.extras)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const nextData = { ...data, extras }
  const price = calculateBookingPrice(offer, nextData)

  async function continueToPayment() {
    setSaving(true)
    setError('')
    try {
      const result = await saveBookingDraftAction(draftId, offer.id, nextData)
      if (!result.ok) { setError(result.error); setSaving(false); return }
      router.push(`/flights/${encodeURIComponent(offer.id)}/payment?draft=${encodeURIComponent(draftId)}`)
    } catch {
      setError('Could not save these preferences. Check the MySQL connection and retry.')
      setSaving(false)
    }
  }

  return <div className="grid items-start gap-6 pb-12 lg:grid-cols-[1fr_360px]">
    <section className="min-w-0 space-y-4 rounded-3xl border border-navy-100/70 bg-white p-5 sm:p-7"><div><h2 className="text-xl font-bold text-navy-900">Choose preferences</h2><p className="mt-1 text-sm text-navy-500">Demo extras are saved to your draft. Extra bags are estimated at {formatPrice(EXTRA_BAG_PRICE)} each; meals are free.</p></div>
      {data.passengers.map((traveller) => { const preference = extras[traveller.key]; return <article key={traveller.key} className="rounded-2xl border border-navy-100 p-4 sm:p-5"><div className="mb-4 flex items-center justify-between gap-3"><h3 className="font-bold text-navy-900">{traveller.firstName} {traveller.lastName}</h3><span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-500">{traveller.type === 'INFANT' ? 'Lap infant' : `Seat ${data.seats[traveller.key]}`}</span></div><div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-navy-700"><span className="mb-2 flex items-center gap-2"><BaggageClaim className="h-4 w-4 text-sky-600" /> Extra checked bags</span><select value={preference.bags} onChange={(event) => setExtras((current) => ({ ...current, [traveller.key]: { ...current[traveller.key], bags: Number(event.target.value) } }))} className={selectClass}><option value={0}>No extra bag</option><option value={1}>1 extra bag · {formatPrice(EXTRA_BAG_PRICE)}</option><option value={2}>2 extra bags · {formatPrice(EXTRA_BAG_PRICE * 2)}</option></select></label>
        <label className="block text-sm font-semibold text-navy-700"><span className="mb-2 flex items-center gap-2"><Utensils className="h-4 w-4 text-sky-600" /> Meal preference</span><select value={preference.meal} onChange={(event) => setExtras((current) => ({ ...current, [traveller.key]: { ...current[traveller.key], meal: event.target.value as MealChoice } }))} className={selectClass}>{mealOptions.map((meal) => <option key={meal.value} value={meal.value}>{meal.label}</option>)}</select></label>
      </div></article> })}
      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</p>}
    </section>
    <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start"><section className="rounded-3xl border border-navy-100/70 bg-white p-6"><p className="text-xs font-bold uppercase tracking-wider text-navy-400">Your flight</p><h2 className="mt-2 font-bold text-navy-900">{offer.origin.city} to {offer.destination.city}</h2><p className="mt-1 text-sm text-navy-500">{offer.airline.name} · {offer.flightNumber}</p><dl className="mt-5 space-y-2 border-t border-dashed border-navy-100 pt-4 text-sm"><div className="flex justify-between"><dt className="text-navy-500">Extra bags</dt><dd className="font-semibold text-navy-800">{formatPrice(price.extraBags)}</dd></div><div className="flex justify-between"><dt className="text-navy-500">Meals</dt><dd className="font-semibold text-navy-800">Included</dd></div><div className="flex justify-between border-t border-navy-100 pt-3"><dt className="font-bold text-navy-900">Estimated total</dt><dd className="font-extrabold text-navy-950">{formatPrice(price.total)}</dd></div></dl><p className="mt-2 text-xs leading-relaxed text-navy-400">The total is recalculated on the server before demo payment. No airline service is booked by this step.</p><button type="button" disabled={saving} onClick={continueToPayment} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-3.5 text-sm font-bold text-white hover:bg-navy-800 disabled:cursor-wait disabled:opacity-60">{saving ? 'Saving preferences…' : 'Continue to demo payment'} <ArrowRight className="h-4 w-4" /></button></section><div className="rounded-2xl border border-sky-100 bg-sky-50 p-4 text-sm text-navy-700">Included baggage allowance depends on the selected cabin and airline. Extra bag choices and meals here are illustrative.</div></aside>
  </div>
}
