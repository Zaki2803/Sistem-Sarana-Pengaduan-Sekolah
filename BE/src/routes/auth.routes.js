import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { requireAuth } from '../middlewares/auth.js';
import { success, error } from '../utils/response.js';

const router = Router();
const publicSchema = z.object({ name: z.string().min(1).max(100), email: z.string().email().max(150), identity_number: z.string().min(1).max(30), password: z.string().min(8), password_confirmation: z.string() }).refine((v) => v.password === v.password_confirmation, { path: ['password_confirmation'], message: 'Konfirmasi password tidak cocok' });
const loginSchema = z.object({ identifier: z.string().min(1), password: z.string().min(1) });
const tokenCookie = (res, user) => res.cookie('token', jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN }), { httpOnly: true, sameSite: 'lax', secure: env.COOKIE_SECURE, maxAge: 8 * 60 * 60 * 1000 });
const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email, identity_number: user.identity_number, role: user.role });

router.post('/register', async (req, res) => {
  const parsed = publicSchema.safeParse(req.body); if (!parsed.success) return error(res, 'Data yang dikirim tidak valid', 422, parsed.error.flatten().fieldErrors);
  const { name, email, identity_number, password } = parsed.data;
  try { const [result] = await pool.query('INSERT INTO users (name,email,identity_number,password_hash) VALUES (?,?,?,?)', [name, email.toLowerCase(), identity_number, await bcrypt.hash(password, 10)]); return success(res, { id: result.insertId, name, email: email.toLowerCase(), role: 'user' }, 201); } catch (e) { if (e.code === 'ER_DUP_ENTRY') return error(res, 'Email atau nomor induk sudah digunakan', 409); throw e; }
});
router.post('/login', async (req, res) => { const parsed = loginSchema.safeParse(req.body); if (!parsed.success) return error(res, 'Identitas dan password wajib diisi', 422); const [rows] = await pool.query('SELECT * FROM users WHERE email = ? OR identity_number = ? LIMIT 1', [parsed.data.identifier.toLowerCase(), parsed.data.identifier]); const user = rows[0]; if (!user || !(await bcrypt.compare(parsed.data.password, user.password_hash)) || user.status !== 'active') return error(res, 'Identitas atau password salah', 401); try { await pool.query('UPDATE users SET last_login_at=UTC_TIMESTAMP() WHERE id=?',[user.id]); } catch (e) { if (e.code !== 'ER_BAD_FIELD_ERROR') throw e; console.warn('Kolom last_login_at belum tersedia; login tetap dilanjutkan. Jalankan migration fitur user.'); } tokenCookie(res, user); return success(res, publicUser(user)); });
router.post('/logout', (req, res) => { res.clearCookie('token'); return success(res, null); });
router.get('/me', requireAuth, (req, res) => success(res, req.user));

export default router;
