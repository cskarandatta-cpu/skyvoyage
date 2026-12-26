'use client'

import { useActionState, useEffect } from 'react'
import { toast } from 'sonner'
import { changePasswordAction, requestAccountDeletionAction, requestBookingCancellationAction, updateProfileAction, updateSettingsAction, type ActionState } from '@/app/auth-actions'
import { Button } from '@/components/ui/button'

const initial: ActionState = {}
function useFeedback(state: ActionState) {
  useEffect(() => {
    if (state.success) toast.success(state.success)
    if (state.error) toast.error(state.error)
  }, [state])
}
const field = 'mt-1.5 h-11 w-full rounded-xl border border-navy-100 bg-white px-3.5 text-sm text-navy-900 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100'
const label = 'text-sm font-semibold text-navy-800'

export function ProfileForm({ profile }: { profile: { fullName: string; email: string; phone: string; dateOfBirth: string | null; gender: string | null; address: string | null; country: string | null; avatarUrl: string | null; createdAt: Date } }) {
  const [state, action, pending] = useActionState(updateProfileAction, initial); useFeedback(state)
  return <form action={action} encType="multipart/form-data" className="grid gap-5 sm:grid-cols-2">
    <div className="flex items-center gap-4 sm:col-span-2">{profile.avatarUrl ? <img src={profile.avatarUrl} alt="Your profile avatar" className="h-16 w-16 rounded-2xl object-cover" /> : <div className="grid h-16 w-16 place-items-center rounded-2xl bg-navy-900 text-xl font-bold text-white">{profile.fullName.slice(0, 1).toUpperCase()}</div>}<label className={label}>Profile photo<input type="file" name="avatar" accept="image/png,image/jpeg,image/webp" className="mt-1 block max-w-full text-xs font-normal text-navy-500" /><span className="mt-1 block text-xs font-normal text-navy-400">PNG, JPEG or WebP, up to 2 MB.</span></label></div>
    <label className={label}>Full name<input name="fullName" required minLength={2} maxLength={100} defaultValue={profile.fullName} className={field} /></label>
    <label className={label}>Email address<input value={profile.email} readOnly className={`${field} bg-navy-50 text-navy-500`} /><span className="mt-1 block text-xs font-normal text-navy-400">Changing email requires verification and is not enabled yet.</span></label>
    <label className={label}>Phone<input name="phone" required defaultValue={profile.phone} className={field} /></label>
    <label className={label}>Date of birth<input name="dateOfBirth" type="date" max={new Date().toISOString().slice(0, 10)} defaultValue={profile.dateOfBirth ?? ''} className={field} /></label>
    <label className={label}>Gender<select name="gender" defaultValue={profile.gender ?? ''} className={field}><option value="">Choose an option</option><option value="FEMALE">Female</option><option value="MALE">Male</option><option value="NON_BINARY">Non-binary</option><option value="PREFER_NOT_TO_SAY">Prefer not to say</option></select></label>
    <label className={label}>Country<input name="country" maxLength={80} defaultValue={profile.country ?? ''} className={field} /></label>
    <label className={`${label} sm:col-span-2`}>Address<textarea name="address" maxLength={300} rows={3} defaultValue={profile.address ?? ''} className={`${field} h-auto py-3`} /></label>
    <div className="flex items-center justify-between gap-4 sm:col-span-2"><p className="text-xs text-navy-400">Member since {new Date(profile.createdAt).toLocaleDateString()}</p><Button disabled={pending}>{pending ? 'Saving…' : 'Save profile'}</Button></div>
  </form>
}

export function SettingsForm({ preferences, notifications }: { preferences: { cabin: string; currency: string; language: string; preferredAirport: string | null; meal: string; specialPreferences: string | null; privacyProfileVisible: boolean }; notifications: { booking: boolean; payment: boolean; flightUpdates: boolean; cancellation: boolean; promotions: boolean } }) {
  const [state, action, pending] = useActionState(updateSettingsAction, initial); useFeedback(state)
  const check = (name: string, title: string, checked: boolean) => <label key={name} className="flex items-center justify-between gap-3 rounded-xl border border-navy-100 px-3 py-3 text-sm font-medium text-navy-700">{title}<input type="checkbox" name={name} defaultChecked={checked} className="h-4 w-4 accent-sky-500" /></label>
  return <form action={action} className="space-y-7">
    <section><h2 className="font-bold text-navy-950">Travel preferences</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">
      <label className={label}>Preferred cabin<select name="cabin" defaultValue={preferences.cabin} className={field}><option value="ECONOMY">Economy</option><option value="PREMIUM_ECONOMY">Premium economy</option><option value="BUSINESS">Business</option><option value="FIRST">First</option></select></label>
      <label className={label}>Currency (ISO code)<input name="currency" pattern="[A-Z]{3}" maxLength={3} defaultValue={preferences.currency} className={field} /></label>
      <label className={label}>Language code<input name="language" pattern="[a-z]{2}(-[A-Z]{2})?" defaultValue={preferences.language} className={field} /></label>
      <label className={label}>Preferred airport code<input name="preferredAirport" maxLength={3} defaultValue={preferences.preferredAirport ?? ''} className={field} placeholder="e.g. JFK" /></label>
      <label className={`${label} sm:col-span-2`}>Meal preference<select name="meal" defaultValue={preferences.meal} className={field}><option value="STANDARD">Standard</option><option value="VEGETARIAN">Vegetarian</option><option value="VEGAN">Vegan</option><option value="GLUTEN_FREE">Gluten-free</option><option value="HALAL">Halal</option><option value="KOSHER">Kosher</option></select></label>
      <label className={`${label} sm:col-span-2`}>Special travel preferences<textarea name="specialPreferences" maxLength={500} rows={3} defaultValue={preferences.specialPreferences ?? ''} className={`${field} h-auto py-3`} placeholder="Accessibility or seating notes" /></label>
    </div><div className="mt-3">{check('privacyProfileVisible', 'Allow profile details to appear to other travelers', preferences.privacyProfileVisible)}</div></section>
    <section><h2 className="font-bold text-navy-950">Notifications</h2><div className="mt-3 grid gap-2 sm:grid-cols-2">{check('notifyBooking', 'Booking confirmations', notifications.booking)}{check('notifyPayment', 'Payment updates', notifications.payment)}{check('notifyFlightUpdates', 'Flight updates', notifications.flightUpdates)}{check('notifyCancellation', 'Cancellation updates', notifications.cancellation)}{check('notifyPromotions', 'Promotional emails', notifications.promotions)}</div><p className="mt-2 text-xs text-navy-400">These preferences are saved for account use; outbound email delivery is not configured.</p></section>
    <Button disabled={pending}>{pending ? 'Saving…' : 'Save settings'}</Button>
  </form>
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, initial); useFeedback(state)
  return <form action={action} className="grid gap-4 sm:grid-cols-3"><label className={label}>Current password<input required name="currentPassword" type="password" autoComplete="current-password" className={field} /></label><label className={label}>New password<input required name="newPassword" type="password" minLength={8} autoComplete="new-password" className={field} /><span className="mt-1 block text-xs font-normal text-navy-400">8+ characters, upper and lower case, and a number.</span></label><label className={label}>Confirm new password<input required name="confirmPassword" type="password" autoComplete="new-password" className={field} /></label><div className="sm:col-span-3"><Button disabled={pending}>{pending ? 'Updating…' : 'Change password'}</Button></div>{state.error && <p role="alert" className="text-sm text-red-600 sm:col-span-3">{state.error}</p>}</form>
}

export function DeletionRequestForm() {
  const [state, action, pending] = useActionState(requestAccountDeletionAction, initial); useFeedback(state)
  return <form action={action} className="mt-4 flex flex-wrap items-end gap-3"><label className={`${label} flex-1`}>Type DELETE to request account deletion<input name="confirm" required className={field} /></label><Button variant="outline" disabled={pending} className="border-red-200 text-red-700">{pending ? 'Submitting…' : 'Request deletion'}</Button>{state.error && <p role="alert" className="w-full text-sm text-red-600">{state.error}</p>}</form>
}

export function CancellationRequestForm({ bookingId }: { bookingId: number }) {
  const [state, action, pending] = useActionState(requestBookingCancellationAction, initial); useFeedback(state)
  return <form action={action}><input type="hidden" name="bookingId" value={bookingId} /><Button variant="outline" disabled={pending} className="border-amber-200 text-amber-800">{pending ? 'Submitting…' : 'Request cancellation'}</Button>{state.error && <p role="alert" className="mt-2 text-sm text-red-600">{state.error}</p>}</form>
}
