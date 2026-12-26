CREATE TABLE "bookings" (
	"id" serial PRIMARY KEY,
	"reference" text NOT NULL UNIQUE,
	"user_id" integer NOT NULL,
	"offer_id" text NOT NULL,
	"status" text DEFAULT 'PENDING_PAYMENT' NOT NULL,
	"payment_status" text DEFAULT 'UNPAID' NOT NULL,
	"refund_status" text DEFAULT 'NONE' NOT NULL,
	"adults" integer NOT NULL,
	"children" integer NOT NULL,
	"infants" integer NOT NULL,
	"contact_email" text NOT NULL,
	"contact_phone" text NOT NULL,
	"price_breakdown" jsonb NOT NULL,
	"total_amount" integer NOT NULL,
	"cancelled_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "flight_offers" (
	"id" text PRIMARY KEY,
	"airline_code" text NOT NULL,
	"airline_name" text NOT NULL,
	"flight_number" text NOT NULL,
	"origin_code" text NOT NULL,
	"origin_city" text NOT NULL,
	"destination_code" text NOT NULL,
	"destination_city" text NOT NULL,
	"departure_at" text NOT NULL,
	"arrival_at" text NOT NULL,
	"duration_minutes" integer NOT NULL,
	"stops" integer NOT NULL,
	"cabin" text NOT NULL,
	"aircraft" text NOT NULL,
	"base_fare" integer NOT NULL,
	"taxes" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "passengers" (
	"id" serial PRIMARY KEY,
	"booking_id" integer NOT NULL,
	"position" integer NOT NULL,
	"type" text NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"date_of_birth" text NOT NULL,
	"gender" text NOT NULL,
	"nationality" text NOT NULL,
	"passport_number" text,
	"seat_number" text,
	"extra_bags" integer DEFAULT 0 NOT NULL,
	"meal" text DEFAULT 'STANDARD' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" serial PRIMARY KEY,
	"booking_id" integer NOT NULL,
	"method" text NOT NULL,
	"masked_detail" text NOT NULL,
	"amount" integer NOT NULL,
	"status" text NOT NULL,
	"provider_reference" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "seat_selections" (
	"id" serial PRIMARY KEY,
	"booking_id" integer NOT NULL,
	"passenger_id" integer NOT NULL,
	"offer_id" text NOT NULL,
	"seat_number" text NOT NULL,
	"price" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" serial PRIMARY KEY,
	"user_id" integer NOT NULL,
	"token_hash" text NOT NULL UNIQUE,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY,
	"full_name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"phone" text NOT NULL,
	"password_hash" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "bookings_user_idx" ON "bookings" ("user_id");--> statement-breakpoint
CREATE INDEX "passengers_booking_idx" ON "passengers" ("booking_id");--> statement-breakpoint
CREATE INDEX "payments_booking_idx" ON "payments" ("booking_id");--> statement-breakpoint
CREATE UNIQUE INDEX "seat_selections_offer_seat_uq" ON "seat_selections" ("offer_id","seat_number");--> statement-breakpoint
CREATE INDEX "seat_selections_booking_idx" ON "seat_selections" ("booking_id");--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "sessions" ("user_id");--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_offer_id_flight_offers_id_fkey" FOREIGN KEY ("offer_id") REFERENCES "flight_offers"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "passengers" ADD CONSTRAINT "passengers_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "seat_selections" ADD CONSTRAINT "seat_selections_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "seat_selections" ADD CONSTRAINT "seat_selections_passenger_id_passengers_id_fkey" FOREIGN KEY ("passenger_id") REFERENCES "passengers"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "seat_selections" ADD CONSTRAINT "seat_selections_offer_id_flight_offers_id_fkey" FOREIGN KEY ("offer_id") REFERENCES "flight_offers"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;