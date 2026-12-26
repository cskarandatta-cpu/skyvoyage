import Link from 'next/link'
import { ArrowRight, Armchair, BadgePercent, Luggage, ShieldCheck, Sparkles, Ticket, Utensils } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { SearchForm } from '@/components/search/search-form'
import { RecentSearchesStrip, WishlistShortcut } from '@/components/home/recent-strip'
import { FEATURED_OFFERS, POPULAR_DESTINATIONS, findAirport } from '@/lib/fixtures'
import { todayPlus, toQueryString } from '@/lib/search-params'
import { CABIN_LABELS } from '@/lib/types'
import { formatPrice, img } from '@/lib/utils'

function searchLink(origin: string, destination: string, cabin: keyof typeof CABIN_LABELS = 'ECONOMY') {
  return `/flights?${toQueryString({ origin, destination, cabin, departDate: todayPlus(21), returnDate: todayPlus(28), tripType: 'ROUND_TRIP', adults: 1, children: 0, infants: 0 })}`
}

// Rendered per request so greeting and default travel dates stay current.
export const dynamic = 'force-dynamic'

export default function HomePage() {
  const hour = new Date().getUTCHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <>
      <SiteHeader overlay />
      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden bg-navy-950 pb-36 pt-32 sm:pb-44 sm:pt-40">
          <img src={img('hero.png', 1920)} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover object-[70%_center] opacity-90" fetchPriority="high" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/95 via-navy-950/60 to-navy-950/10" />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#f5f8fd] to-transparent" />
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="animate-fade-up max-w-2xl">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-sky-100 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-sunset" /> {greeting}, traveller — where to next?
              </p>
              <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
                Your journey
                <br />
                <span className="font-display font-normal italic text-sky-300">begins here.</span>
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-navy-100/90 sm:text-lg">
                Search flights across 20 world hubs, choose the exact seat you want, and add bags and meals — with every fare broken down before you pay.
              </p>
            </div>
          </div>
        </section>

        {/* Search */}
        <section className="relative z-20 mx-auto -mt-28 max-w-7xl px-4 sm:-mt-32 sm:px-6 lg:px-8">
          <SearchForm />
          <p className="mt-3 text-center text-xs text-navy-400">Demo inventory · fares and schedules are sample data, not live airline availability.</p>
        </section>

        {/* Dashboard shortcuts */}
        <section className="mx-auto mt-14 grid max-w-7xl gap-4 px-4 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr] lg:px-8">
          <RecentSearchesStrip />
          <WishlistShortcut />
          <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-navy-900 to-navy-700 p-6 text-white">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10">
              <Ticket className="h-5 w-5 text-sky-300" />
            </span>
            <div className="mt-6">
              <p className="text-sm font-semibold text-navy-200">My Trips</p>
              <p className="text-2xl font-extrabold">Bookings & boarding</p>
              <p className="mt-1 text-xs text-navy-300">Upcoming, completed and cancelled trips arrive with SkyVoyage accounts.</p>
            </div>
            <span className="mt-3 w-fit rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-200">Coming soon</span>
          </div>
        </section>

        {/* Popular destinations */}
        <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-500">Popular destinations</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">
                Places travellers <span className="font-display font-normal italic">love</span>
              </h2>
            </div>
            <Link href="/flights" className="hidden items-center gap-1 text-sm font-semibold text-navy-700 hover:text-sky-600 sm:flex">
              Explore all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {POPULAR_DESTINATIONS.map((d) => (
              <Link
                key={d.code}
                href={searchLink(d.code === 'JFK' ? 'LHR' : 'JFK', d.code)}
                className="group relative isolate h-72 overflow-hidden rounded-3xl bg-navy-900"
              >
                <img
                  src={img(d.image, 800)}
                  alt={`${d.city}, ${d.country}`}
                  loading="lazy"
                  className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950/85 via-navy-950/10 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{d.tag}</span>
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                  <div>
                    <p className="text-2xl font-extrabold text-white">{d.city}</p>
                    <p className="text-sm text-white/70">{d.country}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-white/60">from</p>
                    <p className="text-lg font-extrabold text-white">{formatPrice(d.fromPrice)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured offers */}
        <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-500">Featured offers</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">This week’s standout fares</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED_OFFERS.map((o) => {
              const from = findAirport(o.origin)!
              const to = findAirport(o.destination)!
              return (
                <Link
                  key={`${o.origin}-${o.destination}`}
                  href={searchLink(o.origin, o.destination, o.cabin)}
                  className="group relative overflow-hidden rounded-3xl border border-navy-100/70 bg-white p-6 transition-all hover:-translate-y-1 hover:border-sky-200 hover:shadow-xl hover:shadow-navy-900/8"
                >
                  <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sky-100/60 transition-transform duration-500 group-hover:scale-125" />
                  <span className="relative inline-flex items-center gap-1 rounded-full bg-sunset/15 px-2.5 py-1 text-xs font-bold text-orange-700">
                    <BadgePercent className="h-3.5 w-3.5" /> {o.label}
                  </span>
                  <div className="relative mt-6 flex items-center gap-3">
                    <span className="text-2xl font-extrabold text-navy-950">{from.code}</span>
                    <span className="dotted-route h-1 flex-1 text-navy-200" />
                    <span className="text-2xl font-extrabold text-navy-950">{to.code}</span>
                  </div>
                  <p className="relative mt-1 text-sm text-navy-500">
                    {from.city} to {to.city}
                  </p>
                  <div className="relative mt-6 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-navy-400">
                        {CABIN_LABELS[o.cabin]} · {o.airline}
                      </p>
                      <p className="text-2xl font-extrabold text-navy-950">
                        {formatPrice(o.price)} <span className="text-sm font-medium text-navy-300 line-through">{formatPrice(o.was)}</span>
                      </p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-sky-500 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        {/* Promo / why SkyVoyage */}
        <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[36px] bg-navy-950 px-6 py-12 text-white sm:px-12 sm:py-16">
            <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-sky-500/30 blur-3xl" />
            <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
            <div className="relative grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-300">The SkyVoyage way</p>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Every detail of your trip, <span className="font-display font-normal italic text-sky-300">on your terms.</span>
                </h2>
                <Link href="/flights" className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-navy-950 transition hover:bg-sky-100">
                  Start searching <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { icon: Armchair, title: 'Pick your exact seat', text: 'Interactive cabin maps with window, aisle and extra-legroom seats.' },
                  { icon: Luggage, title: 'Bags, sorted', text: 'Clear cabin and checked allowances, with add-ons priced upfront.' },
                  { icon: Utensils, title: 'Meals per passenger', text: 'Vegetarian, vegan, gluten-free and more — chosen for each traveller.' },
                  { icon: ShieldCheck, title: 'No surprise totals', text: 'Fares, taxes and extras calculated on our servers and itemised.' },
                ].map(({ icon: Icon, title, text }) => (
                  <div key={title} className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur transition hover:bg-white/10">
                    <Icon className="h-6 w-6 text-sky-300" />
                    <p className="mt-3 font-bold">{title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-navy-200">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
