'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { loginAction, registerAction } from '@/app/auth-actions'
import { Button } from '@/components/ui/button'
import type { ActionState } from '@/app/auth-actions'

const initial: ActionState = {}
const field = 'mt-1.5 h-11 w-full rounded-xl border border-navy-100 bg-white px-3.5 text-sm outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100'
const label = 'text-sm font-semibold text-navy-800'

export function AuthForm({ mode, next }: { mode: 'login' | 'register'; next?: string }) {
  const [state, action, pending] = useActionState(mode === 'login' ? loginAction : registerAction, initial)
  return <form action={action} className="space-y-4">
    {next && <input type="hidden" name="next" value={next} />}
    {mode === 'register' && <label className={label}>Full name<input name="fullName" required minLength={2} maxLength={100} autoComplete="name" className={field} /></label>}
    <label className={label}>Email<input name="email" required type="email" autoComplete="email" className={field} /></label>
    {mode === 'register' && <label className={label}>Phone<input name="phone" required type="tel" autoComplete="tel" className={field} /></label>}
    <label className={label}>{mode === 'register' ? 'Password' : 'Password'}<input name="password" required type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className={field} /></label>
    {mode === 'register' && <label className={label}>Confirm password<input name="confirmPassword" required type="password" autoComplete="new-password" className={field} /><span className="mt-1 block text-xs font-normal text-navy-400">Use 8+ characters with upper and lower case letters and a number.</span></label>}
    {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
    <Button className="w-full" disabled={pending}>{pending ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</Button>
    <p className="text-center text-sm text-navy-500">{mode === 'login' ? 'New to SkyVoyage?' : 'Already have an account?'} <Link className="font-bold text-sky-600" href={mode === 'login' ? '/register' : '/login'}>{mode === 'login' ? 'Create account' : 'Sign in'}</Link></p>
  </form>
}
