import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { RecentSearchList } from '@/components/search/recent-search-list'

export const metadata: Metadata = { title: 'Recent searches' }

export default function RecentSearchesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 pt-28 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-500">Recent searches</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">Pick up where you left off</h1>
        <p className="mt-2 text-sm text-navy-500">Your last 12 searches on this device. Tap any search to run it again.</p>
        <div className="mt-8">
          <RecentSearchList />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
