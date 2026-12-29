import { Router } from 'express';
import fs from 'node:fs/promises';
import { pool } from '../config/db.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { photoUpload } from '../middlewares/upload.js';
import { success, error } from '../utils/response.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));
const statuses = ['draft','menunggu','diverifikasi','diproses','menunggu_konfirmasi','selesai','ditolak','dibatalkan'];
const transitions = { menunggu: ['diverifikasi','diproses','ditolak'], diverifikasi: ['diproses','ditolak'], diproses: ['menunggu_konfirmasi','selesai','ditolak'], menunggu_konfirmasi: ['selesai','diproses'] };

router.get('/', async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1); const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50); const offset = (page - 1) * limit;
  const where = ['1=1']; const params = [];
  if (statuses.includes(req.query.status)) { where.push('c.status = ?'); params.push(req.query.status); }
  if (['rendah', 'sedang', 'tinggi'].includes(req.query.urgency)) { where.push('c.urgency = ?'); params.push(req.query.urgency); }
  if (Number(req.query.category_id)) { where.push('c.category_id = ?'); params.push(Number(req.query.category_id)); }
  if (req.query.date_from) { where.push('c.created_at >= ?'); params.push(`${req.query.date_from} 00:00:00`); }
  if (req.query.date_to) { where.push('c.created_at <= ?'); params.push(`${req.query.date_to} 23:59:59`); }
  if (req.query.q) { where.push('(c.title LIKE ? OR c.ticket_code LIKE ? OR u.name LIKE ?)'); params.push(`%${req.query.q}%`, `%${req.query.q}%`, `%${req.query.q}%`); }
  const order = req.query.sort === 'urgency' ? "FIELD(c.urgency,'tinggi','sedang','rendah'), c.created_at DESC" : 'c.created_at DESC';
  const base = `FROM complaints c JOIN users u ON u.id=c.user_id JOIN categories cat ON cat.id=c.category_id JOIN locations loc ON loc.id=c.location_id WHERE ${where.join(' AND ')}`;
  const [count] = await pool.query(`SELECT COUNT(*) total ${base}`, params);
  const [rows] = await pool.query(`SELECT c.id,c.ticket_code,c.title,c.urgency,c.status,c.created_at,c.updated_at,u.id reporter_id,u.name reporter_name,cat.id category_id,cat.name category_name,loc.id location_id,loc.name location_name ${base} ORDER BY ${order} LIMIT ? OFFSET ?`, [...params, limit, offset]);
  return success(res, rows, 200, { page, limit, total: count[0].total, totalPages: Math.ceil(count[0].total / limit) });
});

router.get('/:id', async (req, res) => {
  const [rows] = await pool.query('SELECT c.*,u.name reporter_name,u.email reporter_email,u.identity_number reporter_identity,cat.name category_name,loc.name location_name FROM complaints c JOIN users u ON u.id=c.user_id JOIN categories cat ON cat.id=c.category_id JOIN locations loc ON loc.id=c.location_id WHERE c.id=?', [req.params.id]);
  if (!rows[0]) return error(res, 'Data tidak ditemukan', 404); const c = rows[0];
  const [attachments] = await pool.query('SELECT id,type,original_name,file_path,mime_type,file_size,created_at FROM complaint_attachments WHERE complaint_id=? ORDER BY id', [c.id]);
  const [logs] = await pool.query('SELECT l.*,u.name actor_name,u.role actor_role FROM complaint_logs l JOIN users u ON u.id=l.actor_id WHERE l.complaint_id=? ORDER BY l.created_at', [c.id]);
  return success(res, { ...c, reporter: { name:c.reporter_name,email:c.reporter_email,identity_number:c.reporter_identity }, category:{name:c.category_name}, location:{name:c.location_name}, attachments:attachments.map(a=>({...a,url:`/uploads/${a.file_path}`})), logs:logs.map(l=>({...l,actor:{name:l.actor_name,role:l.actor_role}})) });
});

router.patch('/:id/status', photoUpload.array('photos', 3), async (req, res, next) => {
  const target = req.body.status; const connection = await pool.getConnection();
  try { await connection.beginTransaction(); const [rows] = await connection.query('SELECT * FROM complaints WHERE id=? FOR UPDATE', [req.params.id]); if (!rows[0]) { await connection.rollback(); return error(res, 'Data tidak ditemukan', 404); } const complaint=rows[0]; if (!transitions[complaint.status]?.includes(target)) { await connection.rollback(); return error(res, 'Transisi status tidak valid', 409); } if (target==='ditolak' && (!req.body.rejection_reason || req.body.rejection_reason.length<5 || req.body.rejection_reason.length>500)) { await connection.rollback(); return error(res, 'Alasan penolakan wajib 5-500 karakter', 422); } if (target==='selesai' && complaint.status!=='menunggu_konfirmasi' && (!req.files || req.files.length<1)) { await connection.rollback(); return error(res, 'Bukti perbaikan wajib diunggah', 422); }
    const note = target==='ditolak' ? req.body.rejection_reason : (req.body.note || null); const resolved = target==='selesai' ? 'UTC_TIMESTAMP()' : 'NULL'; await connection.query(`UPDATE complaints SET status=?, rejection_reason=?, resolved_at=${resolved} WHERE id=?`, [target, target==='ditolak'?req.body.rejection_reason:null, req.params.id]); await connection.query('INSERT INTO complaint_logs (complaint_id,actor_id,action,from_status,to_status,note) VALUES (?,?,?,?,?,?)', [req.params.id, req.user.id, 'status_changed', complaint.status, target, note]);
    for (const file of req.files || []) await connection.query('INSERT INTO complaint_attachments (complaint_id,type,original_name,file_path,mime_type,file_size,uploaded_by) VALUES (?,?,?,?,?,?,?)', [req.params.id,'resolution',file.originalname,file.filename,file.mimetype,file.size,req.user.id]); await connection.query('INSERT INTO notifications (user_id,complaint_id,title,message) VALUES (?,?,?,?)', [complaint.user_id, req.params.id, 'Status pengaduan berubah', `Status pengaduan ${complaint.ticket_code} menjadi ${target}`]); await connection.commit(); return success(res,{id:Number(req.params.id),status:target});
  } catch(e) { await connection.rollback(); await Promise.all((req.files||[]).map(f=>fs.unlink(f.path).catch(()=>{}))); next(e); } finally { connection.release(); }
});
router.post('/:id/responses', async (req,res)=>{const note=String(req.body.note||'').trim();if(note.length<1||note.length>1000)return error(res,'Tanggapan harus 1-1000 karakter',422);const connection=await pool.getConnection();try{await connection.beginTransaction();const [rows]=await connection.query('SELECT ticket_code,user_id,status FROM complaints WHERE id=? FOR UPDATE',[req.params.id]);if(!rows[0]){await connection.rollback();return error(res,'Data tidak ditemukan',404);}if(rows[0].status==='dibatalkan'){await connection.rollback();return error(res,'Pengaduan dibatalkan',409);}await connection.query('INSERT INTO complaint_logs (complaint_id,actor_id,action,note) VALUES (?,?,?,?)',[req.params.id,req.user.id,'responded',note]);await connection.query('INSERT INTO notifications (user_id,complaint_id,title,message) VALUES (?,?,?,?)',[rows[0].user_id,req.params.id,'Tanggapan admin',`Ada tanggapan baru untuk pengaduan ${rows[0].ticket_code}`]);await connection.commit();return success(res,{message:'Tanggapan berhasil ditambahkan'},201);}catch(e){await connection.rollback();throw e;}finally{connection.release();}});
export default router;
