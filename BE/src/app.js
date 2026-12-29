import 'express-async-errors';
import express from 'express';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.routes.js';
import accountRoutes from './routes/account.routes.js';
import adminRoutes from './routes/admin.routes.js';
import masterRoutes from './routes/master.routes.js';
import complaintRoutes from './routes/complaint.routes.js';
import adminComplaintRoutes from './routes/admin-complaint.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import reportRoutes from './routes/report.routes.js';
import contentRoutes from './routes/content.routes.js';
import messageRoutes from './routes/message.routes.js';
import draftRoutes from './routes/draft.routes.js';
import preferenceRoutes from './routes/preference.routes.js';
import cors from 'cors';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { pool } from './config/db.js';
import { success, error } from './utils/response.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
const authRateLimit = rateLimit({ windowMs: 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Terlalu banyak percobaan. Silakan coba lagi nanti.' } });
app.use('/api/v1/auth/login', authRateLimit);
app.use('/api/v1/auth/register', authRateLimit);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/auth', accountRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1', masterRoutes);
app.use('/api/v1/complaints', complaintRoutes);
app.use('/api/v1/admin/complaints', adminComplaintRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/admin/reports', reportRoutes);
app.use('/api/v1/content', contentRoutes);
app.use('/api/v1', messageRoutes);
app.use('/api/v1/drafts', draftRoutes);
app.use('/api/v1/preferences', preferenceRoutes);
app.use('/uploads', express.static(path.resolve(__dirname, '..', env.UPLOAD_DIR)));

app.get('/api/v1/health', async (_req, res, next) => {
  try {
    await pool.query('SELECT 1');
    return success(res, { status: 'ok', database: 'connected' });
  } catch (err) { return next(err); }
});

app.use((_req, res) => error(res, 'Endpoint tidak ditemukan', 404));
app.use((err, _req, res, _next) => {
  console.error(err);
  return error(res, 'Terjadi kesalahan pada server', 500);
});

export default app;
