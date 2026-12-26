import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { DatabaseSetupNotice } from '@/components/db-setup-notice'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { getCurrentUser, safeNext } from '@/lib/auth'
import { databaseConfigured } from '@db/index'

export const metadata: Metadata = { title: 'Sign in' }
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; changed?: string }> }) {
  const params = await searchParams, next = safeNext(params.next)
  if (databaseConfigured && await getCurrentUser()) redirect(next)
  return <><SiteHeader /><main className="mx-auto max-w-md px-4 pb-20 pt-32"><Link href="/" className="text-xs font-bold uppercase tracking-[.2em] text-sky-500">SkyVoyage account</Link><h1 className="mt-3 text-3xl font-extrabold text-navy-950">Welcome back</h1><p className="mt-2 text-sm text-navy-500">Sign in to manage your profile and persisted trips.</p>{params.changed && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">Password changed. Sign in with your new password.</p>}{databaseConfigured ? <div className="mt-7 rounded-3xl border border-navy-100 bg-white p-6 shadow-xl shadow-navy-900/5"><AuthForm mode="login" next={next} /></div> : <DatabaseSetupNotice />}</main><SiteFooter /></>
}
