# LMS Pesantren Nuurussaadah

Learning Management System berbasis web untuk pesantren, dibangun dengan **Next.js 16 (App Router)** dan **Prisma ORM** di atas **MariaDB/MySQL**.

## Fitur

| Fitur | Admin | Guru | Siswa |
|---|:---:|:---:|:---:|
| Dashboard ringkasan | ✅ | ✅ | ✅ |
| Kelola kelas & assign guru | ✅ | — | — |
| Kelola siswa dalam kelas | ✅ | ✅ (kelas sendiri) | — |
| Materi (upload file / tautan) | — | ✅ | Lihat & unduh |
| Tugas (buat, deadline, lampiran) | — | ✅ | Lihat |
| Pengumpulan tugas (file/teks/tautan) | — | Review status | ✅ |
| Penilaian tugas | — | ✅ | Lihat |
| Rekap nilai | ✅ semua kelas | — | ✅ milik sendiri |
| Kuis/UTS pilihan ganda + timer | — | Buat & kelola | Kerjakan |
| Auto-scoring kuis | — | Lihat hasil | Lihat nilai |

## Stack

- **Next.js 16.4.6** — App Router, Server Actions, Turbopack, Cache Components
- **React 19.3** + **TypeScript**
- **Prisma 7.10** + `@prisma/adapter-mariadb`
- **MariaDB 13 / MySQL** — database relasional
- **Auth.js (next-auth v5)** — credentials + JWT
- **bcryptjs** — hashing password
- **Zod 4** — validasi input (client & server)
- **Tailwind CSS 4** + **shadcn/ui** (Base UI)
- **Vitest 5** — unit test

## Prasyarat

- Node.js **20.6+** (disarankan 24)
- npm 10+
- MariaDB atau MySQL yang berjalan di `localhost:3306`

## Instalasi

```bash
# 1. Install dependency
npm install

# 2. Salin environment
cp .env.example .env
# lalu sesuaikan DATABASE_URL dan AUTH_SECRET

# 3. Buat database (contoh MariaDB/MySQL)
mysql -u root -e "CREATE DATABASE lms_nuurussaadah CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 4. Terapkan migrasi + generate Prisma Client
npx prisma migrate deploy
npx prisma generate

# 5. Isi data demo
npx prisma db seed

# 6. Jalankan
npm run dev
```

Buka <http://localhost:3000>.

### Environment variables

`.env`:

```env
DATABASE_URL="mysql://root@localhost:3306/lms_nuurussaadah"
AUTH_SECRET="buat-dengan-openssl-rand-base64-32"
```

> `AUTH_SECRET` wajib diisi di produksi. Generate dengan `openssl rand -base64 32`.

## Akun Demo

Dibuat oleh `prisma/seed.ts`. Password semua akun: **`password123`**

| Role | Email |
|---|---|
| Admin | `admin@lms.test` |
| Guru | `guru@lms.test` |
| Siswa | `siswa@lms.test` |
| Siswa | `siswa2@lms.test` |

Seed juga membuat kelas **Matematika 7A**, satu materi, satu tugas, dan satu kuis berisi 2 soal.

## Perintah

```bash
npm run dev      # development server
npm run build    # build produksi
npm start        # jalankan hasil build
npm run lint     # ESLint
npm test         # unit test (Vitest)
npm run test:watch
```

Prisma:

```bash
npx prisma migrate deploy   # terapkan migrasi
npx prisma migrate dev      # buat migrasi baru (interaktif)
npx prisma generate         # regenerate client
npx prisma db seed          # seed data
npx prisma studio           # GUI database
```

## Struktur Proyek

```
prisma/
  schema.prisma              # 12 model + enum Role & SubmissionStatus
  migrations/                # riwayat migrasi
  seed.ts                    # data demo
prisma.config.ts             # config Prisma 7 (datasource URL, seed)
src/
  app/
    actions/                 # Server Actions (auth, classes, materials, assignments, grades, quizzes)
    admin/ guru/ siswa/      # area per role (layout terproteksi)
    api/auth/[...nextauth]/  # route handler Auth.js
    login/ profil/
  components/
    dashboard/               # shell, sidebar, nav, stat card, empty state
    classes/ materials/ assignments/ grades/ quizzes/
    ui/                      # komponen shadcn/ui
  lib/
    prisma.ts                # singleton Prisma Client + adapter MariaDB
    auth.ts auth.config.ts   # Auth.js v5 (split config)
    access.ts roles.ts       # requireRole, ROLE_HOME
    uploads.ts               # simpan/hapus file upload (validasi MIME & ukuran)
    quiz-rules.ts            # status & deadline kuis
    validators/              # skema Zod per domain
  proxy.ts                   # proteksi route berbasis role (pengganti middleware Next 16)
tests/                       # unit test Vitest
docs/                        # spesifikasi, checkpoint, UML, progress
```

## Model Data

`User` (role ADMIN/GURU/SISWA) · `Class` · `Enrollment` · `Material` · `Assignment` · `Submission` · `Grade` · `Quiz` · `Question` · `Option` · `QuizAttempt` · `Answer`

Aturan penting:

- `Enrollment` unik per `(studentId, classId)`
- `Submission` unik per `(assignmentId, studentId)`
- `Grade` unik per `(studentId, assignmentId)`; nilai kuis terhubung lewat `quizAttemptId`
- `QuizAttempt` unik per `(quizId, studentId)` → satu percobaan per siswa
- `Answer` unik per `(attemptId, questionId)`

## Keamanan

- Semua Server Action memverifikasi role lewat `requireRole()` dan mengecek kepemilikan data (guru hanya kelas yang diampu).
- Password di-hash bcrypt; sesi berbasis JWT.
- Upload: whitelist MIME, maksimal 10 MB, nama file di-UUID (aman dari path traversal), ekstensi diturunkan dari MIME.
- Akses halaman lintas role diblokir di `proxy.ts` dan divalidasi ulang di server.
- Siswa hanya dapat mengakses materi/tugas/kuis dari kelas yang diikuti.

## Catatan Teknis

- **Next 16**: `middleware.ts` sudah *deprecated* → diganti `proxy.ts`. Halaman yang membaca sesi memakai `export const instant = false`; halaman yang mengakses Prisma memakai `await connection()` sebelum query.
- **Prisma 7**: `url` tidak lagi di `schema.prisma` → dipindah ke `datasource.url` di `prisma.config.ts`; runtime memakai driver adapter `PrismaMariaDb`.
- **Server Actions** memiliki batas body default 1 MB → dinaikkan ke 10 MB lewat `experimental.serverActions.bodySizeLimit`.
- `npm run dev` dipaksa `NODE_ENV=development` (via `cross-env`) karena environment global bisa men-set production.

## Deployment

Panduan lengkap (Docker Compose & VPS + PM2 + Nginx) ada di **[docs/deployment.md](docs/deployment.md)**.

Ringkas — Docker Compose:

```bash
export AUTH_SECRET="$(openssl rand -base64 32)"
docker compose up -d --build
```

Container aplikasi otomatis menjalankan `prisma migrate deploy` sebelum start, dan folder upload di-mount ke volume persisten.

Poin penting produksi:

- Ganti `AUTH_SECRET` dan password database; jangan pakai nilai development.
- Jalankan `npx prisma migrate deploy` (bukan `migrate dev`).
- Pastikan folder `public/uploads/` persisten (volume atau disk).
- Reverse proxy harus meneruskan `X-Forwarded-Host` dan `X-Forwarded-Proto` agar Auth.js tidak menolak login.
- Samakan batas upload Nginx (`client_max_body_size`) dengan `bodySizeLimit` 10 MB.

## Lisensi

Proyek internal Pesantren Nuurussaadah.
