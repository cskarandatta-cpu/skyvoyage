CREATE TABLE IF NOT EXISTS `users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(320) NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `date_of_birth` VARCHAR(10) NULL,
  `gender` VARCHAR(32) NULL,
  `address` TEXT NULL,
  `country` VARCHAR(80) NULL,
  `avatar_url` MEDIUMTEXT NULL,
  `password_hash` VARCHAR(100) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_login_at` TIMESTAMP(3) NULL,
  `created_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_uq` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `sessions` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `token_hash` VARCHAR(64) NOT NULL,
  `expires_at` TIMESTAMP(3) NOT NULL,
  `created_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `sessions_token_hash_uq` (`token_hash`),
  KEY `sessions_user_idx` (`user_id`),
  CONSTRAINT `sessions_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `account_preferences` (
  `user_id` BIGINT UNSIGNED NOT NULL,
  `cabin` VARCHAR(32) NOT NULL DEFAULT 'ECONOMY',
  `currency` VARCHAR(3) NOT NULL DEFAULT 'USD',
  `language` VARCHAR(8) NOT NULL DEFAULT 'en',
  `preferred_airport` VARCHAR(3) NULL,
  `meal` VARCHAR(32) NOT NULL DEFAULT 'STANDARD',
  `special_preferences` VARCHAR(500) NULL,
  `privacy_profile_visible` TINYINT(1) NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`user_id`),
  CONSTRAINT `account_preferences_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notification_preferences` (
  `user_id` BIGINT UNSIGNED NOT NULL,
  `booking` TINYINT(1) NOT NULL DEFAULT 1,
  `payment` TINYINT(1) NOT NULL DEFAULT 1,
  `flight_updates` TINYINT(1) NOT NULL DEFAULT 1,
  `cancellation` TINYINT(1) NOT NULL DEFAULT 1,
  `promotions` TINYINT(1) NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`user_id`),
  CONSTRAINT `notification_preferences_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `account_deletion_requests` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'PENDING',
  `requested_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `account_deletion_user_idx` (`user_id`),
  CONSTRAINT `account_deletion_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `flight_offers` (
  `id` VARCHAR(150) NOT NULL,
  `airline_code` VARCHAR(8) NOT NULL,
  `airline_name` VARCHAR(120) NOT NULL,
  `flight_number` VARCHAR(32) NOT NULL,
  `origin_code` VARCHAR(3) NOT NULL,
  `origin_city` VARCHAR(120) NOT NULL,
  `destination_code` VARCHAR(3) NOT NULL,
  `destination_city` VARCHAR(120) NOT NULL,
  `departure_at` VARCHAR(40) NOT NULL,
  `arrival_at` VARCHAR(40) NOT NULL,
  `duration_minutes` INT NOT NULL,
  `stops` INT NOT NULL,
  `cabin` VARCHAR(32) NOT NULL,
  `aircraft` VARCHAR(100) NOT NULL,
  `base_fare` INT NOT NULL,
  `taxes` INT NOT NULL,
  `created_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `bookings` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `reference` VARCHAR(40) NOT NULL,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `offer_id` VARCHAR(150) NOT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'PENDING_PAYMENT',
  `payment_status` VARCHAR(32) NOT NULL DEFAULT 'UNPAID',
  `refund_status` VARCHAR(32) NOT NULL DEFAULT 'NONE',
  `adults` INT NOT NULL,
  `children` INT NOT NULL,
  `infants` INT NOT NULL,
  `contact_email` VARCHAR(320) NOT NULL,
  `contact_phone` VARCHAR(20) NOT NULL,
  `price_breakdown` JSON NOT NULL,
  `total_amount` INT NOT NULL,
  `cancelled_at` TIMESTAMP(3) NULL,
  `created_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `bookings_reference_uq` (`reference`),
  KEY `bookings_user_idx` (`user_id`),
  CONSTRAINT `bookings_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bookings_offer_fk` FOREIGN KEY (`offer_id`) REFERENCES `flight_offers` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `passengers` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_id` BIGINT UNSIGNED NOT NULL,
  `position` INT NOT NULL,
  `type` VARCHAR(20) NOT NULL,
  `first_name` VARCHAR(100) NOT NULL,
  `last_name` VARCHAR(100) NOT NULL,
  `date_of_birth` VARCHAR(10) NOT NULL,
  `gender` VARCHAR(32) NOT NULL,
  `nationality` VARCHAR(80) NOT NULL,
  `passport_number` VARCHAR(80) NULL,
  `seat_number` VARCHAR(16) NULL,
  `extra_bags` INT NOT NULL DEFAULT 0,
  `meal` VARCHAR(32) NOT NULL DEFAULT 'STANDARD',
  `created_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `passengers_booking_idx` (`booking_id`),
  CONSTRAINT `passengers_booking_fk` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `seat_selections` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_id` BIGINT UNSIGNED NOT NULL,
  `passenger_id` BIGINT UNSIGNED NOT NULL,
  `offer_id` VARCHAR(150) NOT NULL,
  `seat_number` VARCHAR(16) NOT NULL,
  `price` INT NOT NULL,
  `created_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `seat_selections_offer_seat_uq` (`offer_id`, `seat_number`),
  KEY `seat_selections_booking_idx` (`booking_id`),
  CONSTRAINT `seat_selections_booking_fk` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `seat_selections_passenger_fk` FOREIGN KEY (`passenger_id`) REFERENCES `passengers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `seat_selections_offer_fk` FOREIGN KEY (`offer_id`) REFERENCES `flight_offers` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payments` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_id` BIGINT UNSIGNED NOT NULL,
  `method` VARCHAR(32) NOT NULL,
  `masked_detail` VARCHAR(100) NOT NULL,
  `amount` INT NOT NULL,
  `status` VARCHAR(32) NOT NULL,
  `provider_reference` VARCHAR(120) NOT NULL,
  `created_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `payments_booking_idx` (`booking_id`),
  CONSTRAINT `payments_booking_fk` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cancellation_requests` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_id` BIGINT UNSIGNED NOT NULL,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'REQUESTED',
  `requested_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `cancellation_booking_idx` (`booking_id`),
  UNIQUE KEY `cancellation_pending_uq` (`booking_id`, `status`),
  CONSTRAINT `cancellation_booking_fk` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cancellation_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
