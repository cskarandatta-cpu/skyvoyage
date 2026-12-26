import Link from 'next/link'
import { Logo } from './logo'

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-navy-950 text-navy-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-sm font-display text-xl italic text-white/90">Your Journey Begins Here.</p>
          <p className="max-w-md text-sm leading-relaxed text-navy-300">
            SkyVoyage is a demonstration booking platform. Flights, fares, and airlines shown are sample data — not live airline
            inventory — and no real tickets are issued or payments taken.
          </p>
        </div>
        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-white">Explore</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href="/flights">Search flights</Link></li>
            <li><Link className="hover:text-white" href="/wishlist">Wishlist</Link></li>
            <li><Link className="hover:text-white" href="/recent-searches">Recent searches</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-white">Travel with confidence</h3>
          <ul className="space-y-2.5 text-sm text-navy-300">
            <li>Transparent price breakdowns</li>
            <li>Interactive seat maps</li>
            <li>Baggage &amp; meal add-ons</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 py-5 text-center text-xs text-navy-400">© {new Date().getFullYear()} SkyVoyage · Demo application</div>
    </footer>
  )
}
