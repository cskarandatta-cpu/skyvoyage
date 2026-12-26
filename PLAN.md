# SkyVoyage roadmap

SkyVoyage is a full flight-booking platform: accounts, search, a multi-step booking journey, demo payment, and trip management. It is delivered in milestones so each one ships something usable.

## Milestone 1 — Product surface ✅ (done)
- Next.js App Router project, SkyVoyage branding, Tailwind theme (navy/sky), shared UI components.
- Home dashboard: hero, validated search form (airport autocomplete, trip type, dates, adults/children/infants, cabin), popular destinations, featured offers, recent-search and wishlist shortcuts.
- Search Flights: demo results from `src/lib/flight-provider.ts`, flight cards, sort (price/duration/departure), filters (stops, price, airline, cabin), skeleton loading, empty states.
- Seat Selection: interactive seat map per cabin, available/occupied/selected/preferred states, per-passenger assignment, duplicate-seat prevention, live price estimate.
- Wishlist and Recent Searches pages (device-local storage until accounts exist).

## Milestone 2 — Database foundation
- Local or hosted MySQL with a Drizzle schema in `db/schema.ts` and SQL migrations in `db/migrations`.
- Tables matching the original SkyVoyage models: `users`, `airports`, `flight_offers`, `bookings`, `passengers`, `seat_selections`, `payments`, `wishlists`, `recent_searches` — PKs, FKs with cascade rules, unique constraints (email, booking reference, seat per offer), indexes, created/updated timestamps.
- Seed script for airports and demo flight offers (idempotent; never deletes existing data).
- Move `AIRPORTS` and demo offers out of `src/lib/fixtures.ts` into the database; add a database-backed `FlightProvider`.

## Milestone 3 — Authentication & accounts (foundation shipped; hardening remains)
- Register (full name, email, phone, password + confirm) and Login pages with server-side validation, email-format and password-strength checks, duplicate-email prevention.
- bcrypt password hashing; HTTP-only, signed session cookies (`AUTH_SECRET`) with a `sessions` table; account-active check; logout.
- Route protection for booking, My Trips, profile, wishlist, recent searches; user menu in the header replaces the "Accounts coming soon" pill.
- Shipped: registration/login, bcrypt passwords, database-backed HTTP-only sessions, protected profile/trips/account routes, password changes, sign-out, profile fields/photo, preferences, account export, and deletion requests.
- Remaining: email verification, rate limiting, session inventory/revocation UI, and protecting wishlist/recent searches through accounts.

## Milestone 4 — Booking journey (server-priced)
- Passenger Details step (first/last name, DOB, gender, passenger type, nationality, passport where required) with validation.
- Seat selection persisted to `seat_selections` with a unique constraint per offer + seat (transaction-safe).
- Baggage step (cabin info, standard checked, paid extra bags) and Meal step (vegetarian, non-veg, vegan, gluten-free, special — per passenger).
- Server-side price engine: base fare, taxes, passenger-type charges, seats, bags, meals, discounts → itemised breakdown. Client never submits prices.

## Milestone 5 — Demo payment & confirmation
- DEMO PAYMENT page (credit/debit card, UPI, net banking) with form validation, processing animation, success and failure screens. Only masked last-4 / method type stored — never card numbers or CVV.
- `PaymentProvider` interface so a real gateway can be swapped in later.
- Booking + payment status updates in one transaction; unique booking reference; confirmation page.

## Milestone 6 — My Trips & booking management (persisted-record views shipped)
- My Trips: upcoming / completed / cancelled tabs with reference, airline, flight, route, date, passengers, booking + payment status, total.
- Booking Details page (passengers, seats, bags, meals, price breakdown).
- Cancel eligible bookings (confirmation dialog) → status updated in Postgres; separate demo refund status. Clearly labelled as demonstration only.
- Shipped: owner-scoped booking list/details for existing records, status filters, passenger/seat/payment/fare details, print-to-PDF, and a cancellation request record for unpaid pending demo bookings.
- Remaining: bookings cannot yet be created by the app; airline ticket downloads, provider cancellation, and refunds require the booking/payment integrations from earlier milestones.

## Milestone 7 — Profile, settings, and synced lists (profile/account shipped)
- My Profile (view email, update name/phone) and Account Settings (secure password change with current-password check).
- Wishlist and Recent Searches move from device storage to the database, scoped to the signed-in user with ownership checks.
- Shipped: editable account profile, avatar upload, travel and notification preference persistence, password change, and data/deletion requests.
- Remaining: verified email changes, actual notification delivery, profile image object storage, and syncing wishlist/recent searches.

## Milestone 8 — Hardening
- Rate limiting on auth endpoints, consistent safe error handling, accessibility pass, deployment guide refresh.

## Notes on platform choices
- The project can be hosted on Netlify, which runs Next.js App Router (server components, route handlers, server actions) natively; the application code stays portable.
- Persistence uses MySQL via mysql2 and Drizzle. Local development connects to the developer's MySQL server through `DATABASE_URL`; MySQL Workbench manages the server, and schema migrations are applied with `npm run db:migrate`.
