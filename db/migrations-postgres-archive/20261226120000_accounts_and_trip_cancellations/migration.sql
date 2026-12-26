ALTER TABLE "users"
  ADD COLUMN "date_of_birth" text,
  ADD COLUMN "gender" text,
  ADD COLUMN "address" text,
  ADD COLUMN "country" text,
  ADD COLUMN "avatar_url" text,
  ADD COLUMN "last_login_at" timestamp with time zone;
--> statement-breakpoint
CREATE TABLE "account_preferences" (
  "user_id" integer PRIMARY KEY NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "cabin" text DEFAULT 'ECONOMY' NOT NULL,
  "currency" text DEFAULT 'USD' NOT NULL,
  "language" text DEFAULT 'en' NOT NULL,
  "preferred_airport" text,
  "meal" text DEFAULT 'STANDARD' NOT NULL,
  "special_preferences" text,
  "privacy_profile_visible" boolean DEFAULT false NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notification_preferences" (
  "user_id" integer PRIMARY KEY NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "booking" boolean DEFAULT true NOT NULL,
  "payment" boolean DEFAULT true NOT NULL,
  "flight_updates" boolean DEFAULT true NOT NULL,
  "cancellation" boolean DEFAULT true NOT NULL,
  "promotions" boolean DEFAULT false NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "account_deletion_requests" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "status" text DEFAULT 'PENDING' NOT NULL,
  "requested_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "account_deletion_user_idx" ON "account_deletion_requests" ("user_id");
--> statement-breakpoint
CREATE TABLE "cancellation_requests" (
  "id" serial PRIMARY KEY,
  "booking_id" integer NOT NULL REFERENCES "bookings"("id") ON DELETE CASCADE,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "status" text DEFAULT 'REQUESTED' NOT NULL,
  "requested_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "cancellation_booking_idx" ON "cancellation_requests" ("booking_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "cancellation_pending_uq" ON "cancellation_requests" ("booking_id", "status");
