-- Jalankan migration ini satu kali pada database aktif project.
-- Jika salah satu kolom sudah ada, lewati ALTER TABLE terkait tersebut.
USE `sistem sarana pengaduan sekolah`;

-- Kolom ini wajib agar proses login dapat mencatat waktu login terakhir.
ALTER TABLE `users`
  ADD COLUMN `last_login_at` DATETIME NULL AFTER `updated_at`;

-- Jalankan bagian berikut hanya jika kolomnya belum ada.
-- ALTER TABLE `users` ADD COLUMN `phone` VARCHAR(30) NULL AFTER `email`;
-- ALTER TABLE `users` ADD COLUMN `class_name` VARCHAR(50) NULL AFTER `identity_number`;
-- ALTER TABLE `users` ADD COLUMN `major` VARCHAR(100) NULL AFTER `class_name`;
-- ALTER TABLE `users` ADD COLUMN `profile_photo` VARCHAR(255) NULL AFTER `phone`;
