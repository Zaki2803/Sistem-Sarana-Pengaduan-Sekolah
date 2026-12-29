import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAuth } from '../middlewares/auth.js';
import { success } from '../utils/response.js';

const router = Router();
router.use(requireAuth);
router.get('/categories', async (_req, res) => { const [rows] = await pool.query('SELECT id, name FROM categories WHERE is_active = 1 ORDER BY name'); return success(res, rows); });
router.get('/locations', async (_req, res) => { const [rows] = await pool.query('SELECT id, name FROM locations WHERE is_active = 1 ORDER BY name'); return success(res, rows); });
export default router;
