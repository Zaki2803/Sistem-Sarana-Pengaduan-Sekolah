-- SARPRAS CARE - Migration fitur lanjutan Dashboard User
-- Jalankan satu kali pada database pengaduan_sarana.
-- Migration ini ditujukan untuk database yang sudah memiliki tabel dasar:
-- users, categories, locations, complaints, complaint_attachments,
-- complaint_logs, notifications, announcements, dan faqs.

-- Gunakan database yang sama dengan schema.sql dan konfigurasi project.
USE `sistem sarana pengaduan sekolah`;

-- =========================================================
-- 1. Kolom tambahan profil dan keamanan akun
-- =========================================================
ALTER TABLE `users`
  ADD COLUMN `phone` VARCHAR(30) NULL AFTER `email`,
  ADD COLUMN `class_name` VARCHAR(50) NULL AFTER `identity_number`,
  ADD COLUMN `major` VARCHAR(100) NULL AFTER `class_name`,
  ADD COLUMN `profile_photo` VARCHAR(255) NULL AFTER `phone`,
  ADD COLUMN `last_login_at` DATETIME NULL AFTER `updated_at`;

-- =========================================================
-- 2. Preferensi dashboard dan notifikasi
-- =========================================================
CREATE TABLE IF NOT EXISTS `user_preferences` (
  `user_id` BIGINT UNSIGNED NOT NULL,
  `theme` ENUM('light', 'dark', 'system') NOT NULL DEFAULT 'system',
  `language` VARCHAR(10) NOT NULL DEFAULT 'id',
  `email_notifications` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `in_app_notifications` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `fk_user_preferences_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================================
-- 3. Kolom konfirmasi penyelesaian pengaduan
-- =========================================================
ALTER TABLE `complaints`
  ADD COLUMN `resolution_note` VARCHAR(1000) NULL AFTER `rejection_reason`,
  ADD COLUMN `confirmed_at` DATETIME NULL AFTER `resolved_at`,
  ADD COLUMN `confirmation_note` VARCHAR(1000) NULL AFTER `confirmed_at`;

-- =========================================================
-- 4. Status workflow pengaduan lengkap
-- =========================================================
ALTER TABLE `complaints`
  MODIFY COLUMN `status` ENUM(
    'draft',
    'menunggu',
    'diverifikasi',
    'diproses',
    'menunggu_konfirmasi',
    'selesai',
    'ditolak',
    'dibatalkan'
  ) NOT NULL DEFAULT 'menunggu';

ALTER TABLE `complaint_logs`
  MODIFY COLUMN `from_status` ENUM(
    'draft',
    'menunggu',
    'diverifikasi',
    'diproses',
    'menunggu_konfirmasi',
    'selesai',
    'ditolak',
    'dibatalkan'
  ) NULL,
  MODIFY COLUMN `to_status` ENUM(
    'draft',
    'menunggu',
    'diverifikasi',
    'diproses',
    'menunggu_konfirmasi',
    'selesai',
    'ditolak',
    'dibatalkan'
  ) NULL;

-- =========================================================
-- 5. Percakapan siswa dan admin
-- =========================================================
CREATE TABLE IF NOT EXISTS `messages` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `complaint_id` BIGINT UNSIGNED NOT NULL,
  `sender_id` BIGINT UNSIGNED NOT NULL,
  `message` TEXT NOT NULL,
  `is_read` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_messages_complaint_created` (`complaint_id`, `created_at`),
  KEY `idx_messages_sender_read` (`sender_id`, `is_read`),
  CONSTRAINT `fk_messages_complaint`
    FOREIGN KEY (`complaint_id`) REFERENCES `complaints` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_messages_sender`
    FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================================
-- 6. Lampiran pesan
-- =========================================================
CREATE TABLE IF NOT EXISTS `message_attachments` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `message_id` BIGINT UNSIGNED NOT NULL,
  `original_name` VARCHAR(255) NOT NULL,
  `file_path` VARCHAR(255) NOT NULL,
  `mime_type` VARCHAR(50) NOT NULL,
  `file_size` INT UNSIGNED NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_message_attachments_message` (`message_id`),
  CONSTRAINT `fk_message_attachments_message`
    FOREIGN KEY (`message_id`) REFERENCES `messages` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================================
-- 7. Index tambahan pengaduan
-- =========================================================
ALTER TABLE `complaints`
  ADD INDEX `idx_complaints_user_created` (`user_id`, `created_at`);

-- =========================================================
-- 8. Verifikasi struktur
-- =========================================================
SHOW TABLES;
DESCRIBE users;
DESCRIBE complaints;
DESCRIBE user_preferences;
DESCRIBE messages;
DESCRIBE message_attachments;
