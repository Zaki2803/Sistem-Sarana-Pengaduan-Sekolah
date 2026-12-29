import bcrypt from 'bcryptjs';
import { pool } from '../../src/config/db.js';
import { env } from '../../src/config/env.js';

const categories = ['Ruang kelas dan furnitur', 'Listrik dan penerangan', 'Air dan sanitasi', 'AC dan ventilasi', 'Peralatan laboratorium', 'Perpustakaan', 'Fasilitas olahraga', 'Jaringan dan perangkat TIK', 'Lainnya'];
const locations = ['Ruang kelas', 'Laboratorium', 'Toilet', 'Perpustakaan', 'Ruang guru', 'Aula', 'Kantin', 'Lapangan', 'Area parkir', 'Lainnya'];

try {
  const passwordHash = await bcrypt.hash(env.SEED_ADMIN_PASSWORD, 10);
  await pool.query('INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, \'admin\', \'active\') ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash), role = \'admin\', status = \'active\'', [env.SEED_ADMIN_NAME, env.SEED_ADMIN_EMAIL.toLowerCase(), passwordHash]);
  for (const name of categories) await pool.query('INSERT IGNORE INTO categories (name) VALUES (?)', [name]);
  for (const name of locations) await pool.query('INSERT IGNORE INTO locations (name) VALUES (?)', [name]);
  console.log('Seed berhasil.');
} finally { await pool.end(); }
