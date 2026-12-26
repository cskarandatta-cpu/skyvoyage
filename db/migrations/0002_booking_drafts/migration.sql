CREATE TABLE IF NOT EXISTS `booking_drafts` (
  `id` VARCHAR(36) NOT NULL,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `offer_id` VARCHAR(150) NOT NULL,
  `data` JSON NOT NULL,
  `expires_at` TIMESTAMP(3) NOT NULL,
  `created_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `booking_drafts_user_idx` (`user_id`),
  KEY `booking_drafts_expiry_idx` (`expires_at`),
  CONSTRAINT `booking_drafts_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
