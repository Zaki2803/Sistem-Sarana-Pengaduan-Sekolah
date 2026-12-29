import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.coerce.number().default(3306),
  DB_USER: z.string().default('root'),
  DB_PASSWORD: z.string().default(''),
  DB_NAME: z.string().default('sistem sarana pengaduan sekolah'),
  JWT_SECRET: z.string().min(32).default('change-this-to-a-random-string-of-at-least-32-characters'),
  JWT_EXPIRES_IN: z.string().default('8h'),
  COOKIE_SECURE: z.coerce.boolean().default(false),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  UPLOAD_DIR: z.string().default('uploads'),
  MAX_FILE_SIZE_MB: z.coerce.number().default(2),
  SEED_ADMIN_NAME: z.string().default('Admin Sistem Pengaduan Sekolah'),
  SEED_ADMIN_EMAIL: z.string().email().default('admin@example.com'),
  SEED_ADMIN_PASSWORD: z.string().min(8).default('change-me-now')
});

export const env = schema.parse(process.env);
