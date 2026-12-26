import type { Metadata } from 'next'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { WishlistList } from '@/components/flights/wishlist-list'

export const metadata: Metadata = { title: 'Wishlist' }

export default function WishlistPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 pt-28 sm:px-6 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-500">Wishlist</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">Flights you’ve saved</h1>
        <p className="mt-2 text-sm text-navy-500">Saved on this device for now — your wishlist will sync to your SkyVoyage account once sign-in launches.</p>
        <div className="mt-8">
          <WishlistList />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
