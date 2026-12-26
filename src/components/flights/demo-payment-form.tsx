'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Building2, CreditCard, Landmark, LoaderCircle } from 'lucide-react'
import type { FlightOffer } from '@/lib/types'
import type { PriceBreakdown } from '@/lib/booking-pricing'
import { completeDemoPaymentAction } from '@/app/booking-actions'
import { formatPrice } from '@/lib/utils'

const METHODS = [
  { id: 'DEMO_CARD', title: 'Demo card', description: 'Simulation only · no card details requested', Icon: CreditCard },
  { id: 'DEMO_UPI', title: 'Demo UPI', description: 'Simulation only · no UPI ID requested', Icon: Building2 },
  { id: 'DEMO_BANK', title: 'Demo net banking', description: 'Simulation only · no bank credentials requested', Icon: Landmark },
] as const

export function DemoPaymentForm({ draftId, offer, price, extraBagPrice }: { draftId: string; offer: FlightOffer; price: PriceBreakdown; extraBagPrice: number }) {
  const router = useRouter()
  const [method, setMethod] = useState<(typeof METHODS)[number]['id']>('DEMO_CARD')
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')

  async function submit() {
    setProcessing(true)
    setError('')
    try {
      const result = await completeDemoPaymentAction(draftId, method)
      if (!result.ok) { setError(result.error); setProcessing(false); return }
      router.push(`/booking-confirmation/${result.bookingId}`)
    } catch {
      setError('The demo payment could not be saved. Your draft remains available; please retry.')
      setProcessing(false)
    }
  }

  return <div className="grid items-start gap-6 pb-12 lg:grid-cols-[1fr_360px]"><section className="rounded-3xl border border-navy-100/70 bg-white p-5 sm:p-7"><div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900"><strong>Demo only.</strong> SkyVoyage will not charge you and does not connect to a bank or payment provider. This saves a clearly labeled demo booking record.</div><h2 className="text-xl font-bold text-navy-900">Choose a demo method</h2><div className="mt-4 space-y-3">{METHODS.map(({ id, title, description, Icon }) => <label key={id} className={`flex cursor-pointer gap-3 rounded-2xl border p-4 transition-colors ${method === id ? 'border-sky-400 bg-sky-50 ring-2 ring-sky-100' : 'border-navy-100 hover:border-navy-200'}`}><input type="radio" name="demoMethod" value={id} checked={method === id} onChange={() => setMethod(id)} className="mt-1 accent-sky-600" /><Icon className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" /><span><span className="block text-sm font-bold text-navy-900">{title}</span><span className="mt-1 block text-xs text-navy-500">{description}</span></span></label>)}</div>{error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</p>}<button type="button" onClick={submit} disabled={processing} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-3.5 text-sm font-bold text-white hover:bg-navy-800 disabled:cursor-wait disabled:opacity-60">{processing ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Saving demo booking…</> : <>Simulate demo payment <ArrowRight className="h-4 w-4" /></>}</button><p className="mt-3 text-center text-xs text-navy-400">No card number, CVV, bank login, or UPI ID is collected or stored.</p></section>
    <aside className="rounded-3xl border border-navy-100/70 bg-white p-6 lg:sticky lg:top-24"><p className="text-xs font-bold uppercase tracking-wider text-navy-400">Price estimate</p><h2 className="mt-2 font-bold text-navy-900">{offer.origin.city} to {offer.destination.city}</h2><p className="mt-1 text-sm text-navy-500">{offer.airline.name} · {offer.flightNumber}</p><dl className="mt-5 space-y-2 border-t border-dashed border-navy-100 pt-4 text-sm">{[['Adult fares', price.adultFare], ['Child fares', price.childFare], ['Taxes & fees', price.taxes], ['Seats', price.seats], [`Extra bags (${formatPrice(extraBagPrice)} each)`, price.extraBags], ['Meals', price.meals]].map(([label, amount]) => <div key={String(label)} className="flex justify-between gap-3"><dt className="text-navy-500">{label}</dt><dd className="font-semibold text-navy-800">{formatPrice(Number(amount))}</dd></div>)}<div className="flex justify-between border-t border-navy-100 pt-3"><dt className="font-bold text-navy-900">Demo total</dt><dd className="text-xl font-extrabold text-navy-950">{formatPrice(price.total)}</dd></div></dl><p className="mt-3 text-xs leading-relaxed text-navy-400">The server recalculates this total from the saved draft. Completing the simulation records a demo payment only; it does not issue an airline ticket.</p></aside>
  </div>
}
