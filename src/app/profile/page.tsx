import type { Metadata } from 'next'
import { eq } from 'drizzle-orm'
import { db } from '@db/index'
import { users } from '@db/schema'
import { ProfileForm } from '@/components/account-forms'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { requireUser } from '@/lib/auth'
import { notFound } from 'next/navigation'

export const metadata: Metadata = { title: 'My profile' }
export default async function ProfilePage() {
  const current = await requireUser('/profile')
  const [profile] = await db.select({ fullName: users.fullName, email: users.email, phone: users.phone, dateOfBirth: users.dateOfBirth, gender: users.gender, address: users.address, country: users.country, avatarUrl: users.avatarUrl, createdAt: users.createdAt }).from(users).where(eq(users.id, current.id)).limit(1)
  if (!profile) notFound()
  return <><SiteHeader /><main className="mx-auto max-w-4xl px-4 pb-20 pt-28 sm:px-6"><p className="text-xs font-bold uppercase tracking-[.2em] text-sky-500">My profile</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">Your traveler details</h1><p className="mt-2 text-sm text-navy-500">Profile edits apply to future bookings. Passenger details already attached to a booking stay unchanged.</p><section className="mt-8 rounded-3xl border border-navy-100 bg-white p-6 shadow-xl shadow-navy-900/5 sm:p-8"><ProfileForm profile={profile} /></section></main><SiteFooter /></>
}
