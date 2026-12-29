-- Gunakan database yang sama dengan konfigurasi default project.
USE `sistem sarana pengaduan sekolah`;
ALTER TABLE complaints ADD COLUMN service_speed_rating TINYINT UNSIGNED NULL, ADD COLUMN repair_quality_rating TINYINT UNSIGNED NULL;
ALTER TABLE complaints ADD CONSTRAINT chk_service_ratings CHECK ((service_speed_rating IS NULL OR service_speed_rating BETWEEN 1 AND 5) AND (repair_quality_rating IS NULL OR repair_quality_rating BETWEEN 1 AND 5));
