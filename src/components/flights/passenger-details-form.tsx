'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, UserRound } from 'lucide-react'
import { saveBookingDraftAction } from '@/app/booking-actions'
import type { DraftData } from '@/lib/booking-draft'

const inputClass = 'h-11 w-full rounded-xl border border-navy-100 bg-white px-3 text-sm text-navy-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100'

export function PassengerDetailsForm({ offerId, draftId, passportRequired, data: initial }: { offerId: string; draftId: string | null; passportRequired: boolean; data: DraftData }) {
  const router = useRouter()
  const [data, setData] = useState(initial)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function update(index: number, field: string, value: string) {
    setData((current) => ({ ...current, passengers: current.passengers.map((person, i) => i === index ? { ...person, [field]: value } : person) }))
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const result = await saveBookingDraftAction(draftId, offerId, data)
      if (!result.ok) { setError(result.error); setSaving(false); return }
      router.push(`/flights/${encodeURIComponent(offerId)}/seats?draft=${encodeURIComponent(result.draftId)}`)
    } catch {
      setError('Could not save passenger details. Check your database connection and try again.')
      setSaving(false)
    }
  }

  return <form onSubmit={submit} className="grid items-start gap-6 pb-12 lg:grid-cols-[1fr_350px]">
    <section className="space-y-4 rounded-3xl border border-navy-100/70 bg-white p-5 sm:p-7">
      <div><h2 className="text-xl font-bold text-navy-900">Who is travelling?</h2><p className="mt-1 text-sm text-navy-500">Passenger details are stored in your private booking draft and used for this demo record.</p></div>
      {data.passengers.map((person, index) => <article key={person.key} className="rounded-2xl border border-navy-100 p-4 sm:p-5"><div className="mb-4 flex items-center gap-2"><UserRound className="h-5 w-5 text-sky-600" /><h3 className="font-bold text-navy-900">{person.type === 'ADULT' ? 'Adult' : person.type === 'CHILD' ? 'Child' : 'Infant'} {person.type === 'ADULT' ? Number(person.key.slice(1)) : person.type === 'CHILD' ? Number(person.key.slice(1)) : Number(person.key.slice(1))}</h3></div><div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-navy-700">First name<input required maxLength={100} autoComplete={index === 0 ? 'given-name' : 'off'} value={person.firstName} onChange={(e) => update(index, 'firstName', e.target.value)} className={`${inputClass} mt-2`} /></label>
        <label className="text-sm font-semibold text-navy-700">Last name<input required maxLength={100} autoComplete={index === 0 ? 'family-name' : 'off'} value={person.lastName} onChange={(e) => update(index, 'lastName', e.target.value)} className={`${inputClass} mt-2`} /></label>
        <label className="text-sm font-semibold text-navy-700">Date of birth<input required type="date" max={new Date().toISOString().slice(0, 10)} value={person.dateOfBirth} onChange={(e) => update(index, 'dateOfBirth', e.target.value)} className={`${inputClass} mt-2`} /></label>
        <label className="text-sm font-semibold text-navy-700">Gender<select required value={person.gender} onChange={(e) => update(index, 'gender', e.target.value)} className={`${inputClass} mt-2`}><option value="">Choose one</option><option value="FEMALE">Female</option><option value="MALE">Male</option><option value="NON_BINARY">Non-binary</option><option value="PREFER_NOT_TO_SAY">Prefer not to say</option></select></label>
        <label className="text-sm font-semibold text-navy-700">Nationality<input required maxLength={80} autoComplete="country-name" value={person.nationality} onChange={(e) => update(index, 'nationality', e.target.value)} className={`${inputClass} mt-2`} /></label>
        <label className="text-sm font-semibold text-navy-700">Passport number {!passportRequired && <span className="font-normal text-navy-400">(optional)</span>}<input required={passportRequired} maxLength={80} value={person.passportNumber} onChange={(e) => update(index, 'passportNumber', e.target.value)} className={`${inputClass} mt-2`} /></label>
      </div></article>)}
      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</p>}
    </section>
    <aside className="rounded-3xl border border-navy-100/70 bg-white p-6 lg:sticky lg:top-24"><p className="text-xs font-bold uppercase tracking-wider text-navy-400">Before you continue</p><ul className="mt-3 space-y-2 text-sm text-navy-600"><li>Enter names exactly as they appear on travel documents.</li><li>Children and lap infants need their own passenger details.</li><li>This is a demo booking flow, not an airline reservation.</li></ul><button disabled={saving} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-5 py-3.5 text-sm font-bold text-white hover:bg-navy-800 disabled:cursor-wait disabled:opacity-60">{saving ? 'Saving details…' : 'Continue to seat selection'} <ArrowRight className="h-4 w-4" /></button></aside>
  </form>
}
