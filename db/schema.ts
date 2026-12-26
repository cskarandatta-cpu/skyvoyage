import {
  bigint,
  boolean,
  index,
  int,
  json,
  mediumtext,
  mysqlTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/mysql-core'

const timestamps = {
  createdAt: timestamp('created_at', { mode: 'date', fsp: 3 }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { mode: 'date', fsp: 3 }).defaultNow().notNull(),
}

const foreignId = (name: string) => bigint(name, { mode: 'number', unsigned: true })

export const users = mysqlTable('users', {
  id: serial('id').primaryKey(),
  fullName: varchar('full_name', { length: 100 }).notNull(),
  email: varchar('email', { length: 320 }).notNull(),
  phone: varchar('phone', { length: 20 }).notNull(),
  dateOfBirth: varchar('date_of_birth', { length: 10 }),
  gender: varchar('gender', { length: 32 }),
  address: text('address'),
  country: varchar('country', { length: 80 }),
  avatarUrl: mediumtext('avatar_url'),
  passwordHash: varchar('password_hash', { length: 100 }).notNull(),
  isActive: boolean('is_active').notNull().default(true),
  lastLoginAt: timestamp('last_login_at', { mode: 'date', fsp: 3 }),
  ...timestamps,
}, (table) => [uniqueIndex('users_email_uq').on(table.email)])

export const sessions = mysqlTable('sessions', {
  id: serial('id').primaryKey(),
  userId: foreignId('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: varchar('token_hash', { length: 64 }).notNull(),
  expiresAt: timestamp('expires_at', { mode: 'date', fsp: 3 }).notNull(),
  createdAt: timestamp('created_at', { mode: 'date', fsp: 3 }).defaultNow().notNull(),
}, (table) => [uniqueIndex('sessions_token_hash_uq').on(table.tokenHash), index('sessions_user_idx').on(table.userId)])

export const accountPreferences = mysqlTable('account_preferences', {
  userId: foreignId('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  cabin: varchar('cabin', { length: 32 }).notNull().default('ECONOMY'),
  currency: varchar('currency', { length: 3 }).notNull().default('USD'),
  language: varchar('language', { length: 8 }).notNull().default('en'),
  preferredAirport: varchar('preferred_airport', { length: 3 }),
  meal: varchar('meal', { length: 32 }).notNull().default('STANDARD'),
  specialPreferences: varchar('special_preferences', { length: 500 }),
  privacyProfileVisible: boolean('privacy_profile_visible').notNull().default(false),
  updatedAt: timestamp('updated_at', { mode: 'date', fsp: 3 }).defaultNow().notNull(),
})

export const notificationPreferences = mysqlTable('notification_preferences', {
  userId: foreignId('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  booking: boolean('booking').notNull().default(true),
  payment: boolean('payment').notNull().default(true),
  flightUpdates: boolean('flight_updates').notNull().default(true),
  cancellation: boolean('cancellation').notNull().default(true),
  promotions: boolean('promotions').notNull().default(false),
  updatedAt: timestamp('updated_at', { mode: 'date', fsp: 3 }).defaultNow().notNull(),
})

export const accountDeletionRequests = mysqlTable('account_deletion_requests', {
  id: serial('id').primaryKey(),
  userId: foreignId('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  status: varchar('status', { length: 32 }).notNull().default('PENDING'),
  requestedAt: timestamp('requested_at', { mode: 'date', fsp: 3 }).defaultNow().notNull(),
}, (table) => [index('account_deletion_user_idx').on(table.userId)])

export const flightOffers = mysqlTable('flight_offers', {
  id: varchar('id', { length: 150 }).primaryKey(),
  airlineCode: varchar('airline_code', { length: 8 }).notNull(),
  airlineName: varchar('airline_name', { length: 120 }).notNull(),
  flightNumber: varchar('flight_number', { length: 32 }).notNull(),
  originCode: varchar('origin_code', { length: 3 }).notNull(),
  originCity: varchar('origin_city', { length: 120 }).notNull(),
  destinationCode: varchar('destination_code', { length: 3 }).notNull(),
  destinationCity: varchar('destination_city', { length: 120 }).notNull(),
  departureAt: varchar('departure_at', { length: 40 }).notNull(),
  arrivalAt: varchar('arrival_at', { length: 40 }).notNull(),
  durationMinutes: int('duration_minutes').notNull(),
  stops: int('stops').notNull(),
  cabin: varchar('cabin', { length: 32 }).notNull(),
  aircraft: varchar('aircraft', { length: 100 }).notNull(),
  baseFare: int('base_fare').notNull(),
  taxes: int('taxes').notNull(),
  ...timestamps,
})

export const bookingDrafts = mysqlTable('booking_drafts', {
  id: varchar('id', { length: 36 }).primaryKey(),
  userId: foreignId('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  offerId: varchar('offer_id', { length: 150 }).notNull(),
  data: json('data').$type<Record<string, unknown>>().notNull(),
  expiresAt: timestamp('expires_at', { mode: 'date', fsp: 3 }).notNull(),
  ...timestamps,
}, (table) => [index('booking_drafts_user_idx').on(table.userId), index('booking_drafts_expiry_idx').on(table.expiresAt)])

export const bookings = mysqlTable('bookings', {
  id: serial('id').primaryKey(),
  reference: varchar('reference', { length: 40 }).notNull(),
  userId: foreignId('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  offerId: varchar('offer_id', { length: 150 }).notNull().references(() => flightOffers.id, { onDelete: 'restrict' }),
  status: varchar('status', { length: 32 }).notNull().default('PENDING_PAYMENT'),
  paymentStatus: varchar('payment_status', { length: 32 }).notNull().default('UNPAID'),
  refundStatus: varchar('refund_status', { length: 32 }).notNull().default('NONE'),
  adults: int('adults').notNull(),
  children: int('children').notNull(),
  infants: int('infants').notNull(),
  contactEmail: varchar('contact_email', { length: 320 }).notNull(),
  contactPhone: varchar('contact_phone', { length: 20 }).notNull(),
  priceBreakdown: json('price_breakdown').$type<Record<string, unknown>>().notNull(),
  totalAmount: int('total_amount').notNull(),
  cancelledAt: timestamp('cancelled_at', { mode: 'date', fsp: 3 }),
  ...timestamps,
}, (table) => [uniqueIndex('bookings_reference_uq').on(table.reference), index('bookings_user_idx').on(table.userId)])

export const cancellationRequests = mysqlTable('cancellation_requests', {
  id: serial('id').primaryKey(),
  bookingId: foreignId('booking_id').notNull().references(() => bookings.id, { onDelete: 'cascade' }),
  userId: foreignId('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  status: varchar('status', { length: 32 }).notNull().default('REQUESTED'),
  requestedAt: timestamp('requested_at', { mode: 'date', fsp: 3 }).defaultNow().notNull(),
}, (table) => [index('cancellation_booking_idx').on(table.bookingId), uniqueIndex('cancellation_pending_uq').on(table.bookingId, table.status)])

export const passengers = mysqlTable('passengers', {
  id: serial('id').primaryKey(),
  bookingId: foreignId('booking_id').notNull().references(() => bookings.id, { onDelete: 'cascade' }),
  position: int('position').notNull(),
  type: varchar('type', { length: 20 }).notNull(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  dateOfBirth: varchar('date_of_birth', { length: 10 }).notNull(),
  gender: varchar('gender', { length: 32 }).notNull(),
  nationality: varchar('nationality', { length: 80 }).notNull(),
  passportNumber: varchar('passport_number', { length: 80 }),
  seatNumber: varchar('seat_number', { length: 16 }),
  extraBags: int('extra_bags').notNull().default(0),
  meal: varchar('meal', { length: 32 }).notNull().default('STANDARD'),
  ...timestamps,
}, (table) => [index('passengers_booking_idx').on(table.bookingId)])

export const seatSelections = mysqlTable('seat_selections', {
  id: serial('id').primaryKey(),
  bookingId: foreignId('booking_id').notNull().references(() => bookings.id, { onDelete: 'cascade' }),
  passengerId: foreignId('passenger_id').notNull().references(() => passengers.id, { onDelete: 'cascade' }),
  offerId: varchar('offer_id', { length: 150 }).notNull().references(() => flightOffers.id, { onDelete: 'restrict' }),
  seatNumber: varchar('seat_number', { length: 16 }).notNull(),
  price: int('price').notNull(),
  ...timestamps,
}, (table) => [uniqueIndex('seat_selections_offer_seat_uq').on(table.offerId, table.seatNumber), index('seat_selections_booking_idx').on(table.bookingId)])

export const payments = mysqlTable('payments', {
  id: serial('id').primaryKey(),
  bookingId: foreignId('booking_id').notNull().references(() => bookings.id, { onDelete: 'cascade' }),
  method: varchar('method', { length: 32 }).notNull(),
  maskedDetail: varchar('masked_detail', { length: 100 }).notNull(),
  amount: int('amount').notNull(),
  status: varchar('status', { length: 32 }).notNull(),
  providerReference: varchar('provider_reference', { length: 120 }).notNull(),
  ...timestamps,
}, (table) => [index('payments_booking_idx').on(table.bookingId)])
