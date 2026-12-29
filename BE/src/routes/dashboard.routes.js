import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { success } from '../utils/response.js';

const router = Router();
router.use(requireAuth);
router.get('/user', requireRole('user'), async (req, res) => {
  const [byStatus] = await pool.query('SELECT status, COUNT(*) count FROM complaints WHERE user_id = ? GROUP BY status', [req.user.id]);
  const [latest] = await pool.query(`SELECT c.id, c.ticket_code, c.title, c.status, c.urgency, c.created_at, cat.name category_name, loc.name location_name
    FROM complaints c JOIN categories cat ON cat.id=c.category_id JOIN locations loc ON loc.id=c.location_id
    WHERE c.user_id = ? ORDER BY c.created_at DESC LIMIT 5`, [req.user.id]);
  const counts = Object.fromEntries(['draft','menunggu','diverifikasi','diproses','menunggu_konfirmasi','selesai','ditolak','dibatalkan'].map(s => [s, 0])); byStatus.forEach(row => { counts[row.status] = Number(row.count); });
  const [profile] = await pool.query('SELECT id, name, email, identity_number, class_name, major, profile_photo FROM users WHERE id = ?', [req.user.id]);
  const [activities] = await pool.query(`SELECT l.id, l.action, l.to_status, l.note, l.created_at, c.id complaint_id, c.ticket_code, c.title FROM complaint_logs l JOIN complaints c ON c.id=l.complaint_id WHERE c.user_id=? ORDER BY l.created_at DESC LIMIT 6`, [req.user.id]);
  return success(res, { profile: profile[0], total: Object.values(counts).reduce((a,b) => a+b, 0), by_status: counts, latest, activities });
});
router.get('/admin', requireRole('admin'), async (_req, res) => {
  const [total] = await pool.query('SELECT COUNT(*) count FROM complaints');
  const [byStatus] = await pool.query('SELECT status, COUNT(*) count FROM complaints GROUP BY status');
  const [byCategory] = await pool.query('SELECT cat.name, COUNT(c.id) count FROM categories cat LEFT JOIN complaints c ON c.category_id=cat.id GROUP BY cat.id,cat.name ORDER BY count DESC');
  const [monthly] = await pool.query("SELECT DATE_FORMAT(created_at, '%Y-%m') month, COUNT(*) count FROM complaints WHERE created_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 11 MONTH) GROUP BY month ORDER BY month");
  const [latest] = await pool.query("SELECT id,ticket_code,title,urgency,created_at FROM complaints WHERE status='menunggu' ORDER BY created_at DESC LIMIT 5");
  const counts = Object.fromEntries(['menunggu','diproses','selesai','ditolak','dibatalkan'].map(s => [s, 0])); byStatus.forEach(row => { counts[row.status] = Number(row.count); });
  return success(res, { total: Number(total[0].count), by_status: counts, by_category: byCategory, monthly, latest_waiting: latest });
});
export default router;
