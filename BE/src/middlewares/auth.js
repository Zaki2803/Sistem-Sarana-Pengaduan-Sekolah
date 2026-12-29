import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { pool } from '../config/db.js';

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ success: false, message: 'Belum login' });
    const payload = jwt.verify(token, env.JWT_SECRET);
    const [rows] = await pool.query('SELECT id, name, email, identity_number, role, status FROM users WHERE id = ?', [payload.sub]);
    if (!rows[0] || rows[0].status !== 'active') return res.status(401).json({ success: false, message: 'Sesi tidak valid' });
    req.user = rows[0];
    next();
  } catch { return res.status(401).json({ success: false, message: 'Sesi tidak valid' }); }
}

export const requireRole = (role) => (req, res, next) => {
  if (req.user?.role !== role) return res.status(403).json({ success: false, message: 'Akses ditolak' });
  next();
};
