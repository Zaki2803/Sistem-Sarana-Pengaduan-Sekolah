import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { requireAuth } from '../middlewares/auth.js';
import { success, error } from '../utils/response.js';
import { profileUpload } from '../middlewares/profile-upload.js';

const router = Router();
router.use(requireAuth);
const profileSchema = z.object({ name: z.string().min(1).max(100), email: z.string().email().max(150), phone: z.string().max(30).optional(), class_name: z.string().max(50).optional(), major: z.string().max(100).optional() });
const passwordSchema = z.object({ current_password: z.string().min(1), new_password: z.string().min(8) });

router.patch('/profile', async (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) return error(res, 'Data yang dikirim tidak valid', 422, parsed.error.flatten().fieldErrors);
  try {
    await pool.query('UPDATE users SET name = ?, email = ?, phone = ?, class_name = ?, major = ? WHERE id = ?', [parsed.data.name, parsed.data.email.toLowerCase(), parsed.data.phone || null, parsed.data.class_name || null, parsed.data.major || null, req.user.id]);
    const [rows] = await pool.query('SELECT id, name, email, identity_number, phone, class_name, major, profile_photo, last_login_at, role, status FROM users WHERE id = ?', [req.user.id]);
    return success(res, rows[0]);
  } catch (err) { if (err.code === 'ER_DUP_ENTRY') return error(res, 'Email sudah digunakan', 409); throw err; }
});

router.patch('/profile/photo', profileUpload.single('photo'), async(req,res)=>{if(!req.file)return error(res,'Foto wajib dipilih',422);await pool.query('UPDATE users SET profile_photo=? WHERE id=?',[req.file.filename,req.user.id]);return success(res,{profile_photo:`/uploads/${req.file.filename}`})});
router.get('/security', async (req,res)=>{const [rows]=await pool.query('SELECT last_login_at,updated_at FROM users WHERE id=?',[req.user.id]);return success(res,{last_login_at:rows[0]?.last_login_at,password_updated_at:rows[0]?.updated_at})});
router.patch('/password', async (req, res) => {
  const parsed = passwordSchema.safeParse(req.body);
  if (!parsed.success) return error(res, 'Data yang dikirim tidak valid', 422, parsed.error.flatten().fieldErrors);
  const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
  if (!rows[0] || !(await bcrypt.compare(parsed.data.current_password, rows[0].password_hash))) return error(res, 'Password lama salah', 422);
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(parsed.data.new_password, 10), req.user.id]);
  return success(res, { message: 'Password berhasil diubah' });
});

export default router;
