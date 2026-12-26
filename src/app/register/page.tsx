import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { DatabaseSetupNotice } from '@/components/db-setup-notice'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { getCurrentUser } from '@/lib/auth'
import { databaseConfigured } from '@db/index'

export const metadata: Metadata = { title: 'Create account' }
export default async function RegisterPage() {
  if (databaseConfigured && await getCurrentUser()) redirect('/profile')
  return <><SiteHeader /><main className="mx-auto max-w-md px-4 pb-20 pt-32"><p className="text-xs font-bold uppercase tracking-[.2em] text-sky-500">SkyVoyage account</p><h1 className="mt-3 text-3xl font-extrabold text-navy-950">Create your account</h1><p className="mt-2 text-sm text-navy-500">Your profile and trip information stay tied to your account.</p>{databaseConfigured ? <div className="mt-7 rounded-3xl border border-navy-100 bg-white p-6 shadow-xl shadow-navy-900/5"><AuthForm mode="register" /></div> : <DatabaseSetupNotice />}</main><SiteFooter /></>
}
