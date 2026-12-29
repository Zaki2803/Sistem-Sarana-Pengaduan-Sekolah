# Sistem Pengaduan Sekolah

Aplikasi web pengaduan sarana sekolah dengan backend Express dan frontend Next.js.

## Struktur

- `BE`: REST API Express, MySQL, JWT cookie, upload foto.
- `FE`: Next.js App Router, dashboard user dan admin.

## Menjalankan backend

```bash
cd BE
copy .env.example .env
npm install
npm run migrate
npm run seed
npm run dev
```

Isi `BE/.env` dengan kredensial MySQL dan secret JWT. MySQL harus aktif pada port yang dikonfigurasi.

## Menjalankan frontend

```bash
cd FE
copy .env.example .env.local
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Akun admin

Akun admin dibuat dari variabel berikut di `BE/.env`:

- `SEED_ADMIN_EMAIL`
- `SEED_ADMIN_PASSWORD`

Jalankan `npm run seed` setelah mengubahnya.

## API utama

- `GET /api/v1/health`
- `/api/v1/auth/*`
- `/api/v1/complaints/*`
- `/api/v1/admin/complaints/*`
- `/api/v1/dashboard/*`
- `/api/v1/notifications/*`
- `/api/v1/admin/reports/*`

## Catatan

Semua data pengaduan, user, kategori, lokasi, dan notifikasi berasal dari MySQL. Tidak ada data dummy aplikasi.
