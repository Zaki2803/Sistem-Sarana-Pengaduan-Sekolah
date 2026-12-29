import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAuth } from '../middlewares/auth.js';
import { success } from '../utils/response.js';
const router=Router(); router.use(requireAuth);
router.get('/announcements', async (req,res)=>{const page=Math.max(Number(req.query.page)||1,1),limit=10,offset=(page-1)*limit;const [count]=await pool.query('SELECT COUNT(*) total FROM announcements WHERE status="published"');const [rows]=await pool.query('SELECT id,title,content,image_url,category,created_at FROM announcements WHERE status="published" ORDER BY created_at DESC LIMIT ? OFFSET ?',[limit,offset]);return success(res,rows,200,{page,limit,total:count[0].total,totalPages:Math.ceil(count[0].total/limit)})});
router.get('/announcements/:id',async(req,res)=>{const [rows]=await pool.query('SELECT id,title,content,image_url,category,created_at FROM announcements WHERE id=? AND status="published"',[req.params.id]);return rows[0]?success(res,rows[0]):res.status(404).json({success:false,message:'Pengumuman tidak ditemukan'})});
router.get('/help/faqs',async(req,res)=>{const [rows]=await pool.query('SELECT id,question,answer,category FROM faqs WHERE is_active=1 ORDER BY id');return success(res,rows)});
export default router;
