import type { Metadata } from 'next'
import Link from 'next/link'
import { and, desc, eq, sql } from 'drizzle-orm'
import { db } from '@db/index'
import { accountDeletionRequests, accountPreferences, notificationPreferences, sessions, users } from '@db/schema'
import { DeletionRequestForm, PasswordForm, SettingsForm } from '@/components/account-forms'
import { Button } from '@/components/ui/button'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { requireUser } from '@/lib/auth'
import { logoutAction } from '@/app/auth-actions'

export const metadata: Metadata = { title: 'My account' }
export default async function AccountPage() {
  const current = await requireUser('/account')
  const [user] = await db.select({ id: users.id, email: users.email, isActive: users.isActive, createdAt: users.createdAt, lastLoginAt: users.lastLoginAt }).from(users).where(eq(users.id, current.id)).limit(1)
  const [preferences] = await db.select().from(accountPreferences).where(eq(accountPreferences.userId, current.id)).limit(1)
  const [notifications] = await db.select().from(notificationPreferences).where(eq(notificationPreferences.userId, current.id)).limit(1)
  const [pendingDelete] = await db.select({ id: accountDeletionRequests.id }).from(accountDeletionRequests).where(and(eq(accountDeletionRequests.userId, current.id), eq(accountDeletionRequests.status, 'PENDING'))).orderBy(desc(accountDeletionRequests.requestedAt)).limit(1)
  const [sessionCount] = await db.select({ count: sql<number>`count(*)` }).from(sessions).where(eq(sessions.userId, current.id))
  const prefs = preferences ?? { cabin: 'ECONOMY', currency: 'USD', language: 'en', preferredAirport: null, meal: 'STANDARD', specialPreferences: null, privacyProfileVisible: false }
  const notices = notifications ?? { booking: true, payment: true, flightUpdates: true, cancellation: true, promotions: false }
  return <><SiteHeader /><main className="mx-auto max-w-4xl px-4 pb-20 pt-28 sm:px-6"><p className="text-xs font-bold uppercase tracking-[.2em] text-sky-500">My account</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">Account and security</h1><p className="mt-2 text-sm text-navy-500">Manage your sign-in, travel preferences, and privacy.</p>
    <section className="mt-8 rounded-3xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-lg font-bold text-navy-950">Account information</h2><p className="mt-1 text-sm text-navy-500">Registered email: {user.email}</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{user.isActive ? 'Active' : 'Inactive'}</span></div><dl className="mt-5 grid gap-4 text-sm sm:grid-cols-3"><div><dt className="text-navy-400">User ID</dt><dd className="mt-1 font-semibold text-navy-800">SV-{user.id}</dd></div><div><dt className="text-navy-400">Registered</dt><dd className="mt-1 font-semibold text-navy-800">{user.createdAt.toLocaleDateString()}</dd></div><div><dt className="text-navy-400">Last login</dt><dd className="mt-1 font-semibold text-navy-800">{user.lastLoginAt?.toLocaleString() ?? 'Current session'}</dd></div><div><dt className="text-navy-400">Active sessions</dt><dd className="mt-1 font-semibold text-navy-800">{sessionCount.count}</dd></div></dl><form action={logoutAction} className="mt-5"><Button variant="outline" size="sm">Sign out</Button></form></section>
    <section className="mt-5 rounded-3xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8"><h2 className="mb-6 text-lg font-bold text-navy-950">Security</h2><PasswordForm /></section>
    <section className="mt-5 rounded-3xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8"><SettingsForm preferences={prefs} notifications={notices} /></section>
    <section className="mt-5 rounded-3xl border border-navy-100 bg-white p-6 shadow-sm sm:p-8"><h2 className="text-lg font-bold text-navy-950">Privacy and data</h2><p className="mt-2 text-sm text-navy-500">Export your account data, or request deletion. Deletion requests are recorded for review; booking and payment records are retained according to applicable obligations.</p><div className="mt-4 flex flex-wrap gap-3"><Link href="/api/account/export" className="inline-flex h-10 items-center rounded-full border border-navy-100 px-4 text-sm font-semibold text-navy-800 hover:bg-navy-50">Download account data</Link></div>{pendingDelete ? <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Your deletion request is pending review.</p> : <DeletionRequestForm />}</section>
  </main><SiteFooter /></>
}
