# AGENTS.md — SkyVoyage

**Start here:** the roadmap lives in [PLAN.md](./PLAN.md). Milestone 1 (product surface) is done; continue with the next unchecked milestone.

## Architecture
- Next.js App Router in `src/app`, TypeScript, Tailwind CSS v4 (theme tokens in `src/app/globals.css` — `navy-*`, `sky-*`, `sunset`, fonts `font-sans` (Plus Jakarta Sans) and `font-display` (Fraunces italic accents)).
- Deployed on Netlify (Next.js runtime). Server logic belongs in Next.js server components, route handlers, or server actions — not a separate Netlify Server.
- Persistence: MySQL via mysql2 + Drizzle, schema in `db/schema.ts`, connection string in `DATABASE_URL`. Local development connects to the MySQL server managed in MySQL Workbench; migrations live in `db/migrations`. Keep the original model names (User, Airport, FlightOffer, Booking, Passenger, SeatSelection, Payment, Wishlist, RecentSearch).

## Key directories
- `src/app/` — routes: `/` (dashboard), `/flights` (search results + `loading.tsx`), `/flights/[id]/seats`, `/wishlist`, `/recent-searches`.
- `src/components/ui/` — small shadcn-style primitives (button, card, badge, label).
- `src/components/search/` — search form, airport combobox, passenger picker, recent-search list.
- `src/components/flights/` — flight card (+ airline logo, wishlist button), results with filters/sorting, seat selector, wishlist list.
- `src/lib/fixtures.ts` — **all demo data** (airports, fictional airlines, destinations, offers). Replace with DB reads in milestone 2.
- `src/lib/flight-provider.ts` — `FlightProvider` interface + deterministic demo provider. Pages only use `flightProvider`; swap the implementation for a real API or DB.
- `src/lib/seat-map.ts` — demo seat layouts per cabin with deterministic occupancy (to be replaced by `seat_selections`).
- `src/lib/local-store.ts` — device-local wishlist and recent searches (temporary until auth).
- `src/lib/search-params.ts` — parsing/validation of search URLs (shared by client form and server page).
- `public/img/` — generated imagery; always reference via `img(file, width)` from `src/lib/utils.ts` (Netlify Image CDN URL), never the raw PNG.

## Conventions & decisions
- Offer IDs encode `ORIGIN-DEST-YYYY-MM-DD-CABIN-index`, so demo offers can be regenerated server-side without storage.
- Never present demo data as real: keep the "demo inventory" notices and the DEMO PAYMENT label. No claims of real ticketing, payments, cancellations, or refunds.
- Prices shown before payment are estimates; the final price must be computed on the server (milestone 4). Never trust client-submitted prices.
- Features that aren't built yet appear as "Soon"/disabled rather than fake success states.
- Home page is `force-dynamic` so default dates/greeting are computed per request.
- Don't run build/dev commands in agent sessions; the pipeline validates builds.
