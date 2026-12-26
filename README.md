# SkyVoyage

*Your Journey Begins Here.*

SkyVoyage is a flight search and account application built with Next.js, TypeScript, Tailwind CSS, MySQL, and Drizzle ORM.

> **Demo inventory.** Flights, fares, and airlines are sample data from fictional carriers. No real tickets are issued and no real payments are taken.

## Features

- Home dashboard and validated flight search with filters and sorting.
- Interactive demo seat map and device-local wishlist / recent searches.
- Registration, login, HTTP-only database-backed sessions, and logout.
- Profile editing, image upload (2 MB maximum), password changes, travel and notification preferences.
- My Trips reads only persisted bookings owned by the signed-in user.
- Account data export and account deletion requests.
- Print / save-as-PDF for booking details through the browser print dialog.

## Local development with MySQL Workbench

1. Start your MySQL Server and create/select the `skyvoyage` schema in MySQL Workbench.
2. Set `DATABASE_URL` in `.env.local` using the server host, port, schema, username, and password. Example:

   ```text
   DATABASE_URL=mysql://root:YOUR_PASSWORD@localhost:3306/skyvoyage
   ```

   Replace `root` with the login used for your MySQL server. URL-encode reserved password characters such as `@` as `%40`.
3. Apply the schema and start the app:

   ```bash
   npm install
   npm run db:migrate
   npm run db:check
   npm run dev
   ```

The SQL migration creates the account and booking tables in the selected MySQL schema. The earlier PostgreSQL migration history is kept in `db/migrations-postgres-archive`; it is not applied to MySQL and its data is not modified or copied.

## Deploying

Set `DATABASE_URL` to a MySQL server reachable from the deployment runtime and apply `db/migrations` before publishing. Do not use a local-only Workbench server URL in hosted deployments.

## Current booking limits

There is no passenger checkout, persisted booking creation, airline supplier, real PNR/ticket issuance, payment gateway, outbound email service, or provider-backed cancellation/refund integration. My Trips displays existing database booking records and never turns demo search results into reservations.
