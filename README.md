# SkyVoyage

https://skyvoyage-xi.vercel.app

SkyVoyage is a flight-search and account demo built with Next.js, TypeScript, Tailwind CSS, MySQL, and Drizzle ORM.

> **Demo only:** Flight inventory and fares are sample data. The demo checkout saves a SkyVoyage booking record, but does not charge money, reserve a seat with an airline, or issue a ticket.

## Features

- Search and filter sample flight offers.
- Complete a multi-step demo flow with passenger details, seat selection, baggage, and meal preferences.
- Simulate a clearly labeled demo payment and save the resulting record to the signed-in user's account.
- Register, sign in, manage a profile, and view saved demo bookings in My Trips.
- Save wishlist and recent searches in the current browser.
- Export account data and request account deletion.

## Requirements

- Node.js and npm.
- A MySQL server and an empty `skyvoyage` database. MySQL Workbench can be used to create and manage the database; it is not required to run the app.

## Local development

1. Clone the repository and install dependencies:

   ```bash
   npm install
   ```

2. Create the `skyvoyage` database in MySQL Workbench, or run this in a MySQL query tab:

   ```sql
   CREATE DATABASE skyvoyage CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

3. Create a local environment file from the example:

   **Windows PowerShell**

   ```powershell
   Copy-Item .env.example .env.local
   ```

   **macOS / Linux**

   ```bash
   cp .env.example .env.local
   ```

4. In `.env.local`, set `DATABASE_URL` to your MySQL server. For example:

   ```text
   DATABASE_URL=mysql://root:YOUR_PASSWORD@localhost:3306/skyvoyage
   ```

   Replace the username and password with your MySQL credentials. URL-encode reserved characters in the password (for example, `@` becomes `%40`). Keep `.env.local` private; never commit it.

5. Apply the database migrations and start the app:

   ```bash
   npm run db:migrate
   npm run db:check
   npm run dev
   ```

   Open `http://localhost:3000`. `db:migrate` applies unapplied SQL files from `db/migrations`; it is safe to run again. `db:check` checks the required application schema.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | MySQL connection URL for the application database. |

Use `.env.example` as the template. Do not put database passwords, production credentials, or personal data in the repository.

## Deploying

The app is configured for the Next.js runtime on Netlify. Add `DATABASE_URL` in the site's environment-variable settings and point it at a MySQL server reachable by the deployed app. A Workbench connection to `localhost` is only for local development. Apply migrations to the deployment database before sending users to the site, and keep the database credentials out of Git.

## Demo limitations

- Flight offers and seat maps are generated demo inventory, not live availability.
- Demo payment does not connect to a payment provider and never collects card, bank, or UPI credentials.
- A `DEMO_CONFIRMED` booking and `DEMO_PAID` record are app-side demo statuses only. They are not an airline reservation, payment, PNR, or ticket.
- Extra checked bags use an illustrative $35 per-bag estimate; meals add no demo fee. The server recalculates the saved total.
- There is no airline supplier integration, real ticket issuance, provider cancellation, or refund processing.
