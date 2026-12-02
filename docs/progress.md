# Progress Pengerjaan — LMS NUURUSSAADAH

> Terakhir diperbarui: 2026-12-02
> Status keseluruhan: **CP-10 SELESAI — seluruh checkpoint (CP-0 s.d. CP-10) tuntas**

---

## 1. Ringkasan Checkpoint

| CP | Fokus | Status |
|---|---|---|
| CP-0 | Inisialisasi proyek | ✅ Selesai |
| CP-1 | Prisma & database | ✅ Selesai |
| CP-2 | Auth & RBAC | ✅ Selesai |
| CP-3 | Layout dashboard | ✅ Selesai |
| CP-4 | Kelas & enrollment | ✅ Selesai |
| CP-5 | Materi | ✅ Selesai |
| CP-6 | Tugas & submission | ✅ Selesai |
| CP-7 | Nilai | ✅ Selesai |
| CP-8 | Kuis/UTS | ✅ Selesai |
| CP-9 | Pengujian & dokumentasi | ✅ Selesai |
| CP-10 | Deployment | ✅ Selesai |

---

## 2. Environment

| Komponen | Nilai |
|---|---|
| OS | Windows |
| Working directory | `D:\LMS-NUURUSSAADAH` |
| Node.js | v24.11.1 |
| npm | 11.6.2 |
| Git | `C:\Program Files\Git\cmd\git.exe` |
| GitHub | `https://github.com/MustholihHBW/LMS-PESANTREN.git` |

---

## 3. Database — MariaDB

- Versi: **13.0.2** (via winget `MariaDB.Server`)
- Lokasi: `C:\Program Files\MariaDB 13.0`
- Service: **MariaDB**, status **RUNNING**
- Database: `lms_nuurussaadah` (utf8mb4 / utf8mb4_unicode_ci)
- Akses dev: user `root`, tanpa password

### my.ini
```ini
[mysqld]
datadir=C:/Program Files/MariaDB 13.0/data
port=3306
innodb_buffer_pool_size=981M
[client]
port=3306
plugin-dir=C:\Program Files\MariaDB 13.0/lib/plugin
```

### Connection string
```
DATABASE_URL="mysql://root@localhost:3306/lms_nuurussaadah"
```

---

## 3b. Prisma (CP-1)

- Versi: **Prisma 7.10.1** (client & CLI)
- Alasan turun dari v8: Prisma 8 masih RC dan memakai alur config baru (`contract emit` / `family` / `target`)
- Driver adapter: `@prisma/adapter-mariadb`

### File
| File | Isi |
|---|---|
| `prisma/schema.prisma` | 12 model + enum `Role`, `SubmissionStatus` |
| `prisma/migrations/20261118032601_init` | Migrasi awal |
| `prisma.config.ts` | schema path, migrations path, seed, `datasource.url` |
| `prisma/seed.ts` | Akun demo + kelas + materi + tugas + kuis |
| `src/lib/prisma.ts` | Singleton `PrismaClient` dengan adapter MariaDB |

### Konfigurasi penting
- Prisma 7 tidak memuat `.env` otomatis → `prisma.config.ts` memakai `import "dotenv/config"`.
- `url` tidak lagi di `schema.prisma`, dipindah ke `datasource.url` di `prisma.config.ts`.
- Runtime client butuh adapter: `new PrismaClient({ adapter: new PrismaMariaDb(DATABASE_URL) })`.

### Migrasi & seed
```
npx prisma migrate dev --name init
npx prisma generate
npx prisma db seed
```

### Akun demo (password semua: `password123`)
| Role | Email |
|---|---|
| Admin | `admin@lms.test` |
| Guru | `guru@lms.test` |
| Siswa | `siswa@lms.test` |
| Siswa | `siswa2@lms.test` |

### Verifikasi data
| Tabel | Jumlah |
|---|---|
| User | 4 |
| Class | 1 |
| Quiz | 1 |
| Question | 2 |

---

## 4. Aplikasi (Next.js)

| Item | Nilai |
|---|---|
| Framework | Next.js **16.4.6** (Turbopack) |
| React | 19.3.0 |
| Bahasa | TypeScript |
| Styling | Tailwind CSS 4.3.3 |
| UI kit | shadcn/ui (`components.json`, `src/components/ui`, `src/lib/utils.ts`) |
| Struktur | App Router, `src/app` |
| Alias import | `@/*` |

### File konfigurasi
- `.env` — `DATABASE_URL`, `AUTH_SECRET` (gitignored)
- `.env.example` — template
- `.npmrc` — `include=dev` agar devDependencies selalu terpasang
- `components.json` — konfigurasi shadcn

### Verifikasi
- `npm run build` → **berhasil** (TypeScript lolos, 4 halaman statis)

---

## 5. Git & GitHub

- Branch: `main`
- Remote: `origin` → `https://github.com/MustholihHBW/LMS-PESANTREN.git`
- Commit awal: `d769c97` — `chore: initial project scaffold with Next.js and documentation`
- `.commandcode/` di-ignore (preferensi pribadi tidak di-push)

---

## 6. Dokumen Proyek

| File | Isi |
|---|---|
| `docs/spesifikasi-final-lms.md` | Spesifikasi final |
| `docs/rencana-pengerjaan-checkpoint.md` | Rencana CP-0 s.d. CP-10 |
| `docs/diagram-uml.md` | UML (use case, activity, class) |
| `docs/usecase-per-aktor.md` | Use case per aktor |
| `docs/uml/src/*.mmd` | Source Mermaid |
| `docs/uml/png/*.png` | Render PNG |
| `docs/progress.md` | Dokumen ini |

---

## 7. Catatan Teknis

- `NODE_ENV=production` di environment membuat npm melewati devDependencies; diatasi dengan `npm install --production=false` dan `.npmrc` berisi `include=dev`.
- Build pertama gagal karena cache `.next` dibuat sebelum `@tailwindcss/turbopack` terpasang; solusi hapus `.next` lalu build ulang.
- Scaffold dibuat di folder sementara lalu disalin ke root karena root sudah berisi `docs/` dan `.commandcode/`.
- `npm audit` melaporkan 20 vulnerabilities (18 high). Belum di-`audit fix` agar tidak breaking.

---

## 8. Langkah Berikutnya (CP-10)

1. Siapkan database produksi (MariaDB/MySQL).
2. Set environment produksi: `DATABASE_URL`, `AUTH_SECRET` (nilai baru, jangan pakai nilai dev).
3. Jalankan `npx prisma migrate deploy` (+ seed bila perlu) di server.
4. Konfigurasi build & jalankan: `npm run build` lalu `npm start`, atau image Docker.
5. Karena upload disimpan di `public/uploads`, siapkan volume persisten (atau migrasi ke object storage).
6. Smoke test setelah deploy: login tiap role, buat materi, kumpulkan tugas, kerjakan kuis.

---

## 9. Catatan Rinci per Checkpoint

> Setiap CP yang selesai wajib dicatat di sini: apa yang dikerjakan, file yang dibuat, perintah yang dijalankan, dan hasil verifikasinya.

### CP-0 — Inisialisasi Proyek ✅

**Tujuan:** Menyiapkan lingkungan dan kerangka proyek Next.js.

**Yang dikerjakan:**

1. **Pemeriksaan lingkungan**
   - Direktori `D:\LMS-NUURUSSAADAH` awalnya hanya berisi `.commandcode/` dan `docs/`.
   - Git tersedia di `C:\Program Files\Git\cmd\git.exe`; Node.js v24.11.1; npm 11.6.2.
   - Docker, XAMPP, Laragon, MySQL/MariaDB belum ada. Package manager: winget v1.29.380, Chocolatey 2.5.1.

2. **Instalasi MariaDB**
   - Pencarian paket: `winget search MariaDB --source winget --accept-source-agreements` → paket `MariaDB.Server` 13.0.2.
   - Instalasi: `winget install --id MariaDB.Server -e --source winget --accept-source-agreements --accept-package-agreements`.
   - Data directory sudah terinisialisasi otomatis (ada `mysql`, `sys`, `performance_schema`, `test`).
   - Registrasi service: `mysqld.exe --install MariaDB --defaults-file="C:\Program Files\MariaDB 13.0\data\my.ini"`.
   - Menjalankan service: `net start MariaDB` → RUNNING.
   - Uji koneksi: `mysql -u root -e "SELECT VERSION();"` → `13.0.2-MariaDB`.

3. **Pembuatan database**
   - `CREATE DATABASE IF NOT EXISTS lms_nuurussaadah CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
   - Verifikasi `SHOW DATABASES LIKE 'lms_nuurussaadah';` → ada.

4. **Inisialisasi git**
   - `git init` → repo dibuat, branch awal `master` (kemudian di-rename `main`).
   - `.gitignore` dibuat dari template Next.js + tambahan entri Prisma dan `.commandcode/`.

5. **Scaffold Next.js**
   - Scaffold di folder sementara (root sudah berisi `docs/` & `.commandcode/`):
     `npx create-next-app@latest scaffold --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --skip-install --turbopack --yes`
   - Menyalin ke root dengan robocopy, mengecualikan `.git`, `node_modules`, dan `.gitignore` milik sendiri.
   - `package.json`: nama diubah dari `scaffold` menjadi `lms-nuurussaadah`.

6. **Instalasi dependency**
   - `npm install` awalnya hanya memasang 27 paket (devDependencies terlewat).
   - Penyebab ditemukan: `NODE_ENV=production` + `npm config omit=dev`.
   - Perbaikan: `npm install --production=false` → 271 paket dev terpasang; ditambah `.npmrc` berisi `include=dev`.

7. **shadcn/ui**
   - `npx shadcn@latest init -d -y` → membuat `components.json`, `src/components/ui/button.tsx`, `src/lib/utils.ts`, dan memperbarui `src/app/globals.css`.

8. **Environment**
   - `.env` → `DATABASE_URL`, `AUTH_SECRET`.
   - `.env.example` → template.

9. **Verifikasi**
   - Build pertama gagal: `Cannot find module '@tailwindcss/turbopack'`.
   - Penyebab: cache `.next` dibuat saat paket belum terpasang.
   - Solusi: `rmdir /s /q .next` lalu `npm run build` → **berhasil** (4 halaman statis).

**File yang dibuat/diubah:** `.gitignore`, `.npmrc`, `.env`, `.env.example`, `package.json`, `package-lock.json`, `components.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `src/app/*`, `src/components/ui/button.tsx`, `src/lib/utils.ts`, `public/*`, `AGENTS.md`, `README.md`.

**Hasil:** `npm run build` lolos; aplikasi Next.js + Tailwind + shadcn siap dikembangkan.

---

### CP-1 — Fondasi Prisma & Database ✅

**Tujuan:** ORM dan skema data siap, database ter-migrasi.

**Yang dikerjakan:**

1. **Instalasi Prisma**
   - `npm install @prisma/client --production=false` dan `npm install -D prisma --production=false`.
   - Versi awal terpasang **Prisma 8.0.0-rc.34**; `prisma migrate dev` tidak tersedia (alur baru `contract emit` → `migration plan` → `db migrate`).
   - Pembuatan contract gagal karena `prisma.config.ts` wajib berisi `adapter`, `family`, `target`.
   - Keputusan: turun ke **Prisma 7.10.1** (`npm install @prisma/client@7.10.1`, `npm install -D prisma@7.10.1`).

2. **Adaptasi Prisma 7**
   - Prisma 7 menolak `url` di blok `datasource` → dihapus dari `prisma/schema.prisma`.
   - Dokumentasi resmi dibaca (`prisma-config-reference` v7): perlu `prisma.config.ts` dengan `datasource.url` dan `import "dotenv/config"`.
   - Paket tambahan: `npm install @prisma/adapter-mariadb --production=false`, `npm install -D dotenv --production=false`.

3. **Skema data**
   - `prisma/schema.prisma` berisi 12 model: `User`, `Class`, `Enrollment`, `Material`, `Assignment`, `Submission`, `Grade`, `Quiz`, `Question`, `Option`, `QuizAttempt`, `Answer`.
   - Enum: `Role` (ADMIN, GURU, SISWA), `SubmissionStatus` (BELUM, TERKUMPUL, TERLAMBAT).
   - Relasi, unique constraint (`studentId_classId`, `assignmentId_studentId`, `quizId_studentId`, `attemptId_questionId`), dan index sudah ditentukan.

4. **Konfigurasi**
   - `prisma.config.ts`: `schema`, `migrations.path`, `migrations.seed`, `datasource.url` dari `env("DATABASE_URL")`.
   - `migrations.seed`: `tsx prisma/seed.ts`.

5. **Migrasi**
   - `npx prisma migrate dev --name init` → migrasi `20261118032601_init` dibuat dan diterapkan.
   - `npx prisma generate` → Prisma Client v7.10.1 ter-generate.

6. **Prisma Client singleton**
   - `src/lib/prisma.ts`: `new PrismaClient({ adapter: new PrismaMariaDb(process.env.DATABASE_URL!) })`, disimpan di `globalThis` saat non-production.

7. **Seed**
   - Paket: `npm install bcryptjs --production=false`, `npm install -D tsx --production=false`.
   - `prisma/seed.ts` membuat: 4 user (1 admin, 1 guru, 2 siswa), 1 kelas, 2 enrollment, 1 materi, 1 tugas, 1 kuis dengan 2 soal pilihan ganda.
   - Password semua akun demo di-hash bcrypt dari `password123`.
   - `npx prisma db seed` → berhasil.

8. **Verifikasi**
   - Query langsung ke database: `users=4, classes=1, quizzes=1, questions=2`.
   - `npm run build` → **berhasil**.

**File yang dibuat:** `prisma/schema.prisma`, `prisma/migrations/20261118032601_init/migration.sql`, `prisma/migrations/migration_lock.toml`, `prisma.config.ts`, `prisma/seed.ts`, `src/lib/prisma.ts`.

**Hasil:** Database `lms_nuurussaadah` sinkron dengan schema, data demo tersedia, Prisma Client siap dipakai di server.

---

### CP-2 — Autentikasi & RBAC ✅

**Tujuan:** Login aman dan pembatasan akses per role (Admin/Guru/Siswa).

**Yang dikerjakan:**

1. **Paket**
   - `npm install next-auth@beta zod --production=false` → `next-auth` **5.0.0-beta.32**, `zod` **4.6.7**.
   - `npm install -D cross-env` untuk memaksa `NODE_ENV=development` pada script dev.

2. **Konfigurasi Auth.js v5 (split config)**
   - `src/lib/auth.config.ts` — konfigurasi edge-safe (tanpa Prisma/bcrypt): `session.strategy = "jwt"`, `pages.signIn = "/login"`, `trustHost: true`, `secret: process.env.AUTH_SECRET`, plus callback `jwt`, `session`, dan `authorized`.
   - `src/lib/auth.ts` — konfigurasi penuh dengan `Credentials` provider; `authorize` memakai Zod, `prisma.user.findUnique`, dan `bcrypt.compare`. Export `handlers`, `auth`, `signIn`, `signOut`.
   - Pemisahan ini penting agar `proxy.ts` tidak membawa Prisma ke runtime proxy.

3. **Route handler**
   - `src/app/api/auth/[...nextauth]/route.ts` → `export const { GET, POST } = handlers`.

4. **Tipe sesi**
   - `src/types/next-auth.d.ts` — augmentasi `Session.user` (`id`, `role`) dan `JWT` (`id`, `role`).

5. **Otorisasi**
   - `src/lib/roles.ts` — `ROLE_HOME` (ADMIN→`/admin`, GURU→`/guru`, SISWA→`/siswa`) dan `PROTECTED_PREFIXES`.
   - `src/lib/access.ts` — `getSession()`, `requireUser()`, `requireRole(...roles)` (redirect ke `/login` bila belum login, redirect ke home role bila role tidak cocok).

6. **Server Actions**
   - `src/app/actions/auth.ts` — `loginAction` (validasi Zod, `signIn("credentials", { redirect: false })`, tangani `AuthError`, lalu `redirect(ROLE_HOME[role])`) dan `logoutAction` (`signOut({ redirectTo: "/login" })`).

7. **UI**
   - `src/app/login/page.tsx` + `login-form.tsx` (client, `useActionState`, Card/Input/Label/Alert shadcn, tombol pending state).
   - `npx shadcn@latest add input label card alert -y`.
   - Halaman dashboard minimal: `src/app/admin/page.tsx`, `src/app/guru/page.tsx`, `src/app/siswa/page.tsx` (memakai `requireRole` + tombol logout).
   - `src/app/page.tsx` — root redirect ke dashboard sesuai sesi atau `/login`.

8. **Proteksi route (Next 16)**
   - Catatan penting: **Next.js 16 men-deprecate `middleware.ts` menjadi `proxy.ts`** (default Node.js runtime).
   - `src/proxy.ts` — memakai `NextAuth(authConfig).auth` sebagai handler; redirect ke `/login?from=...` bila belum login, dan redirect ke home role bila role tidak sesuai. `matcher: ["/admin/:path*", "/guru/:path*", "/siswa/:path*"]`.

9. **Masalah & perbaikan**
   - Build gagal: `Next.js encountered uncached or runtime data during prerendering` pada `/admin` (Cache Components memblokir `auth()` saat prerender). Solusi resmi: `export const instant = false` pada halaman yang membaca sesi (`/`, `/login`, `/admin`, `/guru`, `/siswa`).
   - Endpoint `/api/auth/csrf` mengembalikan 500 "problem with the server configuration". Penyebab: environment global `NODE_ENV=production` sehingga `next dev` jalan dalam mode produksi. Solusi: jalankan dev dengan `NODE_ENV=development`, dan `package.json` sekarang memakai `cross-env NODE_ENV=development next dev`.

10. **Verifikasi runtime (dev server port 3123)**
    - `GET /login` → **200**
    - `GET /api/auth/csrf` → **200** + token
    - Login `admin@lms.test` / `password123` → **302** (sukses)
    - `GET /admin` sebagai admin → **200**
    - `GET /siswa` sebagai admin → **307** (ditolak & diarahkan ke home role)
    - `GET /admin` tanpa sesi → **307** ke `/login`
    - `npm run build` → **berhasil**; route terdaftar: `/`, `/login`, `/admin`, `/guru`, `/siswa`, `/api/auth/[...nextauth]`; `ƒ Proxy (Middleware)` aktif.

**File yang dibuat:** `src/lib/auth.ts`, `src/lib/auth.config.ts`, `src/lib/roles.ts`, `src/lib/access.ts`, `src/types/next-auth.d.ts`, `src/proxy.ts`, `src/app/actions/auth.ts`, `src/app/login/page.tsx`, `src/app/login/login-form.tsx`, `src/app/admin/page.tsx`, `src/app/guru/page.tsx`, `src/app/siswa/page.tsx`, `src/components/ui/{input,label,card,alert}.tsx`.

**File yang diubah:** `src/app/page.tsx`, `package.json`, `.env` (tidak berubah isi, hanya dipakai).

**Hasil:** Setiap role dapat login dan diarahkan ke dashboard-nya; role lain ditolak; route terproteksi berfungsi.

---

### CP-3 — Layout & Dashboard per Role ✅

**Tujuan:** Kerangka UI dan navigasi untuk tiap role (Admin/Guru/Siswa).

**Yang dikerjakan:**

1. **Komponen UI tambahan**
   - `npx shadcn@latest add separator avatar dropdown-menu sheet badge -y`.

2. **Definisi navigasi**
   - `src/lib/nav.ts` — `NAV_ITEMS` per role dan `SHARED_NAV`. Ikon disimpan sebagai **nama** (`NavIconName`: `dashboard`, `book`, `users`, `clipboard`, `graduation`, `file`, `user`) agar data tetap serializable.
   - `src/components/dashboard/nav-icons.tsx` (`"use client"`) — memetakan nama ikon ke komponen Lucide.

3. **Komponen dashboard**
   - `sidebar-nav.tsx` (client, `usePathname` untuk status aktif).
   - `sidebar.tsx` — sidebar desktop (w-64) dengan branding & label role.
   - `mobile-nav.tsx` — Sheet drawer untuk layar kecil (`md:hidden`).
   - `user-menu.tsx` — dropdown avatar + email + badge role + aksi logout.
   - `page-header.tsx` — judul, deskripsi, slot actions.
   - `stat-card.tsx` — kartu statistik dengan ikon.
   - `empty-state.tsx` — placeholder ketika data belum ada.
   - `dashboard-shell.tsx` — shell penyusun sidebar + topbar + main.

4. **Layout per role**
   - `src/app/admin/layout.tsx`, `src/app/guru/layout.tsx`, `src/app/siswa/layout.tsx` — masing-masing `requireRole(...)` lalu membungkus `DashboardShell`.

5. **Halaman**
   - Dashboard dengan statistik dari Prisma:
     - Admin: total pengguna, kelas, kuis.
     - Guru: kelas diampu, materi, tugas (difilter `teacherId`).
     - Siswa: kelas diikuti, tugas, kuis (difilter kelas yang di-enroll).
   - Halaman menu per role (placeholder + empty state yang menunjuk CP terkait):
     - Admin: `/admin/pengguna`, `/admin/kelas`, `/admin/nilai`
     - Guru: `/guru/kelas`, `/guru/materi`, `/guru/tugas`, `/guru/kuis`
     - Siswa: `/siswa/kelas`, `/siswa/tugas`, `/siswa/nilai`
   - `src/app/profil/page.tsx` — detail akun (nama, email, role) + logout.
   - `src/app/layout.tsx` — metadata diubah ke "LMS Nuurussaadah".

6. **Masalah & perbaikan**
   - **shadcn/Base UI tidak memakai `asChild`** → type error. Diganti prop `render` (`<Button />` untuk `SheetTrigger`, `<button type="submit" />` untuk `DropdownMenuItem`).
   - **Error prerender**: `Next.js encountered the unstable value Date.now() while prerendering` pada `/admin` (Prisma memakai waktu internal saat prerender). Solusi: `await connection()` dari `next/server` di awal halaman dashboard (sebelum query Prisma).
   - **Error runtime 500 pada semua halaman dashboard**: `Functions cannot be passed directly to Client Components` — ikon Lucide (komponen/fungsi) dikirim lewat props dari Server Component ke Client Component. Solusi: `NAV_ITEMS` menyimpan nama ikon (string) dan resolusi ke komponen dilakukan di client.

7. **Verifikasi runtime** (dev server, login nyata per role)
   - Admin: `/admin`, `/admin/kelas`, `/admin/pengguna`, `/admin/nilai`, `/profil` → semua **200**.
   - Guru: `/guru`, `/guru/kelas`, `/guru/materi`, `/guru/tugas`, `/guru/kuis` → semua **200**.
   - Siswa: `/siswa`, `/siswa/kelas`, `/siswa/tugas`, `/siswa/nilai` → semua **200**.
   - Uji silang: siswa mengakses `/admin` → **307** dengan `Location: /siswa` (ditolak, bukan bocor).
   - `npm run build` → **berhasil**, 17 route terdaftar.

**File yang dibuat:** `src/lib/nav.ts`, `src/components/dashboard/{nav-icons,sidebar-nav,sidebar,mobile-nav,user-menu,page-header,stat-card,empty-state,dashboard-shell}.tsx`, `src/app/{admin,guru,siswa}/layout.tsx`, halaman menu `admin/{pengguna,kelas,nilai}`, `guru/{kelas,materi,tugas,kuis}`, `siswa/{kelas,tugas,nilai}`, `src/app/profil/page.tsx`, `src/components/ui/{separator,avatar,dropdown-menu,sheet,badge}.tsx`.

**File yang diubah:** `src/app/{admin,guru,siswa}/page.tsx`, `src/app/layout.tsx`.

**Hasil:** Setiap role punya dashboard dan navigasi sendiri, responsif (sidebar desktop + drawer mobile), dan terproteksi sesuai role.

---

### CP-4 — Kelas & Enrollment ✅

**Tujuan:** Manajemen kelas dan keanggotaan (enrollment) dengan kontrol akses per role.

**Yang dikerjakan:**

1. **Komponen UI**
   - `npx shadcn@latest add table dialog select textarea -y`.

2. **Validasi**
   - `src/lib/validators/class.ts` — `classSchema` (name 2–100 char, description ≤2000, teacherId wajib), `enrollSchema`, dan tipe `ActionResult`.

3. **Server Actions** (`src/app/actions/classes.ts`)
   - `createClassAction` / `updateClassAction` — khusus ADMIN, validasi Zod, `revalidatePath` untuk ketiga halaman kelas.
   - `deleteClassAction` — khusus ADMIN.
   - `enrollStudentAction` — ADMIN & GURU; guru hanya boleh kelas miliknya (`teacherId` dicek), target wajib user ber-role SISWA.
   - `unenrollStudentAction` — ADMIN & GURU dengan cek kepemilikan kelas.

4. **Komponen kelas**
   - `class-form.tsx` — form bersama (nama, deskripsi, Select guru), `useActionState`, tutup dialog saat sukses.
   - `create-class-dialog.tsx`, `edit-class-dialog.tsx`, `delete-class-button.tsx`.
   - `enroll-student-dialog.tsx` (Select siswa yang belum terdaftar), `unenroll-button.tsx`.

5. **Halaman**
   - Admin: `/admin/kelas` (tabel kelas + guru + jumlah siswa + aksi) dan `/admin/kelas/[id]` (detail, daftar siswa, tambah/keluarkan siswa).
   - Guru: `/guru/kelas` (hanya kelas `teacherId` sendiri) dan `/guru/kelas/[id]` (kelola enrollment, `findFirst` dengan filter `teacherId` → 404 bila bukan miliknya).
   - Siswa: `/siswa/kelas` (kartu kelas yang diikuti + jumlah materi/tugas) dan `/siswa/kelas/[id]` (detail, validasi keanggotaan via `Enrollment` → 404 bila bukan anggota).

6. **Catatan teknis & perbaikan**
   - Base UI: `DialogTrigger`/`Button`/`Select` memakai prop `render`, bukan `asChild`.
   - `Select` Base UI menerima `name` sehingga nilai ikut terkirim di `FormData` (tidak perlu state tambahan).
   - Halaman detail memakai `params: Promise<{id}>` + `await params` (Next 16), `connection()` sebelum query Prisma, dan `notFound()` untuk data tidak sah.

7. **Verifikasi**
   - Build: **berhasil**, 22 route (`/admin/kelas/[id]`, `/guru/kelas/[id]`, `/siswa/kelas/[id]` terdaftar sebagai Partial Prerender).
   - Uji DB (skrip sementara, lalu dihapus): create class → sukses; enroll → sukses; **enroll duplikat ditolak** oleh `@@unique([studentId, classId])`; delete enrollment + class → cleanup bersih.
   - Uji HTTP: admin `/admin/kelas` 200; detail kelas 200 untuk admin, guru, dan siswa (masing-masing sesuai keanggotaan); kelas tidak ada → **404**; siswa membuka `/guru/kelas/[id]` dan `/admin/kelas/[id]` → **307** ke `/siswa`.
   - Dev server dihentikan dan port 3123 dipastikan bebas.

**File yang dibuat:** `src/lib/validators/class.ts`, `src/app/actions/classes.ts`, `src/components/classes/{class-form,create-class-dialog,edit-class-dialog,delete-class-button,enroll-student-dialog,unenroll-button}.tsx`, `src/app/admin/kelas/[id]/page.tsx`, `src/app/guru/kelas/[id]/page.tsx`, `src/app/siswa/kelas/[id]/page.tsx`, `src/components/ui/{table,dialog,select,textarea}.tsx`.

**File yang diubah:** `src/app/admin/kelas/page.tsx`, `src/app/guru/kelas/page.tsx`, `src/app/siswa/kelas/page.tsx`.

**Hasil:** Admin dapat CRUD kelas dan menugaskan guru; guru dapat mengelola kelas miliknya; siswa hanya melihat kelas yang diikuti; data kelas dan keanggotaan konsisten serta terproteksi.

---

### CP-5 — Materi ✅

**Tujuan:** Guru dapat mengunggah materi; siswa dapat mengakses materi kelas yang diikuti.

**Yang dikerjakan:**

1. **Konfigurasi upload**
   - `next.config.ts`: `experimental.serverActions.bodySizeLimit = "10mb"` (default Next hanya 1MB sehingga upload file gagal).
   - `.gitignore`: `public/uploads/` diabaikan (file runtime, bukan source).

2. **Pustaka upload terpisah**
   - `src/lib/uploads.ts` — `saveUploadedFile(file, subdir)`, `removeUploadedFile(url, subdir)`, `MAX_UPLOAD_BYTES` (10MB), dan whitelist MIME (`ALLOWED_UPLOAD_TYPES`) berisi PDF, gambar, dokumen Office, txt, zip.
   - Ekstensi file ditentukan dari MIME (bukan dari nama file kiriman user), nama file di-`randomUUID()` → mencegah path traversal dan tabrakan nama.
   - `UploadError` dipakai agar pesan validasi bisa diteruskan ke UI.

3. **Validasi & Server Actions**
   - `src/lib/validators/material.ts` — `materialSchema` (classId, title 2–200, description ≤5000, linkUrl URL opsional) dan tipe `MaterialActionResult`.
   - `src/app/actions/materials.ts`:
     - `createMaterialAction` — hanya GURU, cek kepemilikan kelas, simpan file **atau** tautan (`linkUrl` dipakai hanya bila tidak ada file), dan hapus file bila penyimpanan DB gagal (rollback).
     - `deleteMaterialAction` — hanya GURU pemilik kelas; menghapus row **dan** file fisiknya.
     - `revalidatePath` untuk `/guru/materi`, `/guru/kelas/[id]`, `/siswa/kelas/[id]`.

4. **Komponen**
   - `material-form.tsx` — form dengan `useActionState`, file input, dan kolom tautan alternatif; `action` dapat di-override lewat prop.
   - `create-material-dialog.tsx`, `delete-material-button.tsx`, `material-list.tsx` (ikon file vs tautan, tombol Buka/unduh).

5. **Halaman**
   - Guru `/guru/materi` — daftar materi lintas kelas + filter keahlian (hanya kelas miliknya).
   - Guru `/guru/kelas/[id]` — bagian Materi dengan tombol tambah (kelas sudah terpilih) dan hapus.
   - Siswa `/siswa/kelas/[id]` — daftar materi (hanya kelas yang diikuti, divalidasi lewat `Enrollment`).

6. **Perbaikan lint (React 19 / react-hooks)**
   - Lint menolak `setState` di dalam `useEffect` pada dialog. Pola diperbaiki: penutupan dialog dilakukan di dalam wrapper action (`if (result.ok) setOpen(false)`), bukan effect.
   - Diterapkan pada `class-form`, `create-class-dialog`, `edit-class-dialog`, `enroll-student-dialog`, `material-form`, `create-material-dialog`. Prop `onSuccess` dihapus.

7. **Verifikasi**
   - `npm run lint` → **bersih**.
   - `npm run build` → **berhasil** (22 route).
   - Uji langsung pustaka upload: file tersimpan ke `public/uploads/materials/` dengan nama UUID; record `Material` terbuat; materi terhitung untuk siswa ter-enroll; **file bertipe berbahaya (`.exe`) ditolak**; cleanup menghapus row dan file.
   - Uji HTTP: `/guru/materi`, `/guru/kelas/[id]` (guru) dan `/siswa/kelas/[id]` (siswa) → 200; file statis hasil upload dapat diakses (200); guru membuka `/siswa/...` dan `/admin/kelas` → **307** ke `/guru`.
   - Dev server dihentikan, port 3123 bebas, file uji dibersihkan.

**File yang dibuat:** `src/lib/uploads.ts`, `src/lib/validators/material.ts`, `src/app/actions/materials.ts`, `src/components/materials/{material-form,create-material-dialog,delete-material-button,material-list}.tsx`.

**File yang diubah:** `next.config.ts`, `.gitignore`, `src/app/guru/materi/page.tsx`, `src/app/guru/kelas/[id]/page.tsx`, `src/app/siswa/kelas/[id]/page.tsx`, `src/components/classes/*` (perbaikan lint).

**Hasil:** Guru dapat mengunggah file atau tautan materi per kelas (dibatasi tipe & ukuran); siswa hanya melihat materi kelas yang diikuti; penghapusan materi ikut membersihkan file fisik.

---

### CP-6 — Tugas & Submission ✅

**Tujuan:** Alur tugas dari pembuatan guru sampai pengumpulan siswa beserta statusnya.

**Yang dikerjakan:**

1. **Validasi**
   - `src/lib/validators/assignment.ts` — `assignmentSchema` (classId, title 2–200, description ≤5000, `dueDate` wajib tanggal valid, `linkUrl` opsional) dan `submissionSchema` (assignmentId, content ≤5000, linkUrl opsional).

2. **Server Actions** (`src/app/actions/assignments.ts`)
   - `createAssignmentAction`, `updateAssignmentAction`, `deleteAssignmentAction` — khusus GURU dengan cek kepemilikan kelas. Update mengganti file lama (file baru disimpan dulu, baru file lama dihapus; rollback bila DB gagal). Delete menghapus lampiran tugas **dan seluruh lampiran submission**.
   - `submitAssignmentAction` — khusus SISWA, wajib ter-enroll di kelas tugas tersebut.
   - Keputusan desain: pengumpulan setelah deadline **tetap diterima** dengan status `TERLAMBAT` (enum `SubmissionStatus` dipakai sesuai maksudnya), bukan ditolak — pesan sukses menjelaskan keterlambatan.
   - Pengumpulan ulang memakai `upsert`-manual lewat `@@unique([assignmentId, studentId])`: update bila sudah ada, dan lampiran lama dihapus bila diganti.
   - Semua aksi memakai ulang `src/lib/uploads.ts` dengan subdir `assignments` / `submissions`.

3. **Komponen**
   - `assignment-form.tsx` (judul, deskripsi, `datetime-local` untuk deadline, lampiran, tautan), `assignment-dialog.tsx` (mode buat/ubah), `delete-assignment-button.tsx`.
   - `submit-assignment-form.tsx`, `submit-assignment-dialog.tsx`.
   - `status-badge.tsx` — badge status `BELUM`/`TERKUMPUL`/`TERLAMBAT` + helper `isOverdue()`.

4. **Halaman**
   - Guru `/guru/tugas` — tabel tugas lintas kelas (deadline, badge "Lewat", rasio pengumpulan `x/y`, aksi ubah/hapus).
   - Guru `/guru/tugas/[id]` — detail tugas + tabel status **setiap siswa ter-enroll** (belum/terkumpul/terlambat, waktu, lampiran).
   - Siswa `/siswa/tugas` — tugas dari kelas yang diikuti, lengkap dengan status pengumpulan sendiri.
   - Siswa `/siswa/tugas/[id]` — detail + form kumpulkan/perbarui; akses divalidasi lewat `Enrollment` → 404 bila bukan anggota.
   - Bagian "Tugas" juga ditambahkan di detail kelas guru dan siswa.

5. **Verifikasi**
   - `npm run lint` → **bersih**; `npm run build` → **berhasil** (24 route, termasuk `/guru/tugas/[id]` dan `/siswa/tugas/[id]`).
   - Uji DB (skrip sementara lalu dihapus): tugas dengan deadline jauh → submission `TERKUMPUL`; tugas dengan deadline lewat → submission `TERLAMBAT`; **pengumpulan duplikat ditolak** constraint; cleanup menghapus tugas dan submission terkait (0 sisa).
   - Uji HTTP: `/guru/tugas`, `/guru/kelas/[id]`, `/siswa/tugas`, `/siswa/kelas/[id]` → 200; tugas tidak ada → **404**; siswa membuka `/guru/tugas` dan `/admin/kelas` → **307** ke `/siswa`.
   - Dev server dihentikan, port 3123 bebas.

**File yang dibuat:** `src/lib/validators/assignment.ts`, `src/app/actions/assignments.ts`, `src/components/assignments/{assignment-form,assignment-dialog,delete-assignment-button,status-badge,submit-assignment-form,submit-assignment-dialog}.tsx`, `src/app/guru/tugas/[id]/page.tsx`, `src/app/siswa/tugas/[id]/page.tsx`.

**File yang diubah:** `src/app/guru/tugas/page.tsx`, `src/app/siswa/tugas/page.tsx`, `src/app/guru/kelas/[id]/page.tsx`, `src/app/siswa/kelas/[id]/page.tsx`.

**Hasil:** Guru membuat/mengubah/menghapus tugas dan melihat status pengumpulan tiap siswa; siswa hanya melihat tugas kelasnya, mengumpulkan (file/teks/tautan) tepat waktu atau terlambat, dan dapat memperbarui pengumpulannya.

---

### CP-7 — Nilai ✅

**Tujuan:** Guru menilai tugas; siswa dan admin melihat rekap nilai.

**Yang dikerjakan:**

1. **Perubahan schema + migrasi**
   - `Grade` diberi `@@unique([studentId, assignmentId])` agar penilaian memakai `upsert` (satu nilai per siswa per tugas).
   - Migrasi `20261201190000_add_grade_unique` — `CREATE UNIQUE INDEX Grade_studentId_assignmentId_key`.
   - **Bug ditemukan saat verifikasi**: relasi `Grade.assignment` dan `Grade.quizAttempt` memakai `onDelete: SetNull`, sehingga menghapus tugas/tugas-kuis **menyisakan nilai yatim** (komponen "—") yang ikut mengacaukan rata-rata. Diubah menjadi `onDelete: Cascade`.
   - Migrasi `20261202050000_grade_cascade` — memperbaiki FK + `DELETE` nilai yatim lama.
   - Catatan: di database nyata nama tabelnya `grade` (lowercase) walau model `Grade`, sehingga SQL migrasi ditulis manual (diff Prisma menghasilkan casing yang tidak konsisten).

2. **Validasi**
   - `src/lib/validators/grade.ts` — `gradeSchema`: `submissionId`, `score` (`z.coerce.number()` 0–100 dengan pesan Indonesia), `feedback` ≤2000.

3. **Server Actions** (`src/app/actions/grades.ts`)
   - `gradeSubmissionAction` — khusus GURU; memastikan submission ada dan guru adalah pengampu kelas; lalu `prisma.grade.upsert` pada kunci `studentId_assignmentId` (nilai `classId` diambil dari tugas, bukan dari input klien).
   - `deleteGradeAction` — khusus GURU pemilik kelas.
   - `revalidatePath` untuk detail tugas guru, daftar tugas, nilai siswa, dan rekap admin.

4. **Komponen**
   - `grade-form.tsx` (input nilai 0–100 + catatan), `grade-dialog.tsx` (Beri/Ubah Nilai), `delete-grade-button.tsx`.

5. **Halaman**
   - Guru `/guru/tugas/[id]` — tabel status siswa kini bertambah kolom **Nilai** (skor + catatan) dan kolom aksi berisi tombol Beri/Ubah Nilai + hapus nilai. Aksi hanya muncul bila siswa sudah mengumpulkan.
   - Siswa `/siswa/nilai` — kartu rata-rata / total penilaian / nilai tertinggi + tabel riwayat (komponen, kelas, nilai, catatan, tanggal) yang membedakan Tugas vs Kuis.
   - Admin `/admin/nilai` — rekap per kelas (guru, jumlah siswa, jumlah nilai, rata-rata) beserta tabel nilai seluruh siswa.

6. **Verifikasi**
   - Uji DB: `upsert` pertama membuat nilai 85; `upsert` kedua memperbarui ke 92 **dengan id yang sama** (tidak menduplikasi); insert duplikat langsung **ditolak** unique constraint.
   - Uji cascade (setelah perbaikan): hapus tugas → nilai 1 → 0, submission 1 → 0, **nilai yatim 0**.
   - Uji HTTP: `/admin/nilai` 200, `/siswa/nilai` 200, `/guru/tugas/assignment-latihan-1` 200, tugas tidak ada → **404**, siswa membuka `/admin/nilai` → **307** ke `/siswa`.
   - `npm run lint` **bersih**, `npm run build` **berhasil** (24 route).
   - Dev server dihentikan, port 3123 bebas.

**File yang dibuat:** `src/lib/validators/grade.ts`, `src/app/actions/grades.ts`, `src/components/grades/{grade-form,grade-dialog,delete-grade-button}.tsx`, `prisma/migrations/20261201190000_add_grade_unique/migration.sql`, `prisma/migrations/20261202050000_grade_cascade/migration.sql`.

**File yang diubah:** `prisma/schema.prisma`, `src/app/guru/tugas/[id]/page.tsx`, `src/app/siswa/nilai/page.tsx`, `src/app/admin/nilai/page.tsx`.

**Hasil:** Guru dapat memberi/mengubah/menghapus nilai per pengumpulan; nilai unik per siswa per tugas; siswa melihat rekapnya sendiri; admin melihat rekap seluruh kelas; data nilai ikut terhapus saat komponennya dihapus.

---

### CP-8 — Kuis / UTS Online ✅

**Tujuan:** Kuis pilihan ganda dengan timer, auto-scoring, dan rekap hasil.

**Yang dikerjakan:**

1. **Aturan kuis** (`src/lib/quiz-rules.ts`)
   - `getQuizAccessState()` → `TERBUKA` / `BELUM_DIBUKA` / `DITUTUP` berdasarkan `startAt` & `endAt`.
   - `quizDeadline()` → batas efektif = `min(startedAt + durasi, endAt)`, sehingga waktu tutup kuis tetap dihormati.
   - `QUIZ_STATE_LABEL` untuk label UI.

2. **Validasi** (`src/lib/validators/quiz.ts`)
   - `quizSchema` — judul, deskripsi, durasi 1–600 menit, `startAt`/`endAt` opsional.
   - `questionSchema` — soal ≥3 karakter, poin 1–100, **2–6 pilihan**, dan `refine` yang memaksa **tepat satu jawaban benar**.
   - `quizDetailSchema` — minimal 1 soal.
   - `submittedAnswersSchema` — `record(questionId, optionId)`.

3. **Server Actions** (`src/app/actions/quizzes.ts`)
   - Guru: `createQuizAction`, `updateQuizAction` (validasi `endAt > startAt`), `deleteQuizAction`, `saveQuizQuestionsAction` (ganti seluruh soal dalam `$transaction`).
   - Siswa: `startQuizAttemptAction` (hanya jika ter-enroll, ada soal, waktu terbuka, belum submit) dan `submitQuizAttemptAction`.
   - **Auto-scoring**: skor = `earned/total * 100` (dibulatkan 2 desimal), disimpan ke `Answer[]`, `QuizAttempt.score` + `submittedAt`, lalu `Grade` dibuat otomatis (`quizAttemptId`) sehingga langsung tampil di menu Nilai.
   - **Anti-submit-ganda**: dijaga oleh `@@unique([quizId, studentId])` pada `QuizAttempt` plus pengecekan `submittedAt`.
   - **Toleransi waktu**: server menerima submit hingga **60 detik** setelah batas, agar auto-submit klien saat timer habis tidak ditolak.

4. **Komponen**
   - `quiz-form.tsx` (durasi + rentang waktu), `quiz-dialog.tsx` (buat/ubah), `delete-quiz-button.tsx`.
   - `question-editor.tsx` — editor soal client-side: tambah/hapus soal, tambah/hapus pilihan, radio untuk menandai jawaban benar, total poin, diserialisasi ke `FormData` sebagai JSON.
   - `quiz-runner.tsx` — timer hitung-mundur (interval 1 detik), indikator "Terjawab x/y", auto-submit saat waktu habis, input dinonaktifkan setelah habis.

5. **Halaman**
   - Guru `/guru/kuis` — daftar kuis (durasi, jumlah soal, status, aksi ubah/hapus).
   - Guru `/guru/kuis/[id]` — info kuis, **editor soal**, dan tabel hasil siswa (belum mulai / sedang mengerjakan / selesai + nilai + waktu).
   - Siswa `/siswa/kuis` — daftar kuis kelasnya beserta status dan nilai.
   - Siswa `/siswa/kuis/[id]` — halaman mulai → mengerjakan dengan timer → setelah submit menampilkan nilai dan **rincian benar/salah per soal**.
   - Menu "Kuis" ditambahkan ke navigasi siswa (ikon `timer`).

6. **Verifikasi**
   - Uji logika: status `TERBUKA` tanpa jadwal, `BELUM_DIBUKA` untuk `startAt` masa depan, `DITUTUP` untuk `endAt` lampau; deadline = start + 30 menit.
   - Uji auto-scoring: 1 soal benar (10 poin) dari total 40 → skor **25** (sesuai harapan), `Grade` otomatis tersimpan 25.
   - Percobaan kedua untuk kuis yang sama **ditolak** unique constraint.
   - Cascade: hapus kuis → grade 1→0 dan answer 0 sisa.
   - Uji HTTP: `/guru/kuis`, `/guru/kuis/quiz-aljabar-1`, `/siswa/kuis`, `/siswa/kuis/quiz-aljabar-1` → 200; siswa membuka `/guru/kuis` & `/admin/kelas` → **307** ke `/siswa`.
   - `npm run lint` **bersih**, `npm run build` **berhasil** (27 route).
   - Dev server dihentikan, port 3123 bebas.

**File yang dibuat:** `src/lib/quiz-rules.ts`, `src/lib/validators/quiz.ts`, `src/app/actions/quizzes.ts`, `src/components/quizzes/{quiz-form,quiz-dialog,delete-quiz-button,question-editor,quiz-runner}.tsx`, `src/app/guru/kuis/[id]/page.tsx`, `src/app/siswa/kuis/page.tsx`, `src/app/siswa/kuis/[id]/page.tsx`.

**File yang diubah:** `src/lib/nav.ts`, `src/components/dashboard/nav-icons.tsx`, `src/app/guru/kuis/page.tsx`.

**Hasil:** Guru membuat kuis + soal pilihan ganda dengan kunci; siswa mengerjakan dengan timer dan tidak bisa mengulang; skor dihitung otomatis dan masuk ke rekap nilai.

---

### CP-9 — Pengujian & Dokumentasi ✅

**Tujuan:** Menambah pengujian otomatis, audit keamanan, dan dokumentasi penggunaan.

**Yang dikerjakan:**

1. **Infrastruktur test**
   - `npm install -D vitest` → **Vitest 5.1.2**.
   - Masalah: Vitest 5 mensyaratkan `@types/node` ≥ 22, sedangkan proyek memakai `^20` → konflik peer dependency. Solusi: naikkan ke `@types/node@^24` (runtime Node 24).
   - `vitest.config.mts` — environment `node`, include `tests/**/*.test.ts`, alias `@` → `src`. Ekstensi `.mts` dipilih karena config `.ts` dimuat sebagai CommonJS dan memunculkan peringatan Vite (`ESM syntax in a file loaded as CommonJS`).
   - Script baru: `npm test` (`vitest run`) dan `npm run test:watch`.

2. **Berkas pengujian (44 tes, 4 file)**
   - `tests/quiz-rules.test.ts` (9) — status kuis (terbuka/tanpa jadwal, belum dibuka, ditutup, prioritas jadwal), label state, dan `quizDeadline` (durasi saja, endAt lebih awal, endAt lebih lambat).
   - `tests/quiz-validators.test.ts` (14) — `quizSchema` (durasi 0/601, judul pendek, tanggal invalid), `questionSchema` (tepat satu jawaban benar, 0/2 benar, 1 & 7 pilihan, poin 0), `quizDetailSchema` (daftar kosong).
   - `tests/validators.test.ts` (15) — `classSchema`, `enrollSchema`, `materialSchema` (URL), `assignmentSchema` (dueDate), `submissionSchema`, `gradeSchema` (coerce string, batas 0–100, bukan angka).
   - `tests/scoring.test.ts` (6) — perhitungan skor berbobot poin (25 dari 10/40), semua benar = 100, semua salah = 0, tidak dijawab tidak dihitung benar, kuis tanpa soal, pembulatan 2 desimal (33.33).

3. **Audit keamanan akses**
   - Memeriksa seluruh `src/app/actions/*.ts`: **semua** fungsi yang melakukan mutasi memanggil `requireRole(...)` sebelum menyentuh database (auth, classes, materials, assignments, grades, quizzes). Tidak ditemukan action tanpa proteksi role.
   - Kepemilikan data tetap dicek per aksi (guru hanya kelas yang diampu, siswa hanya kelas yang diikuti).

4. **Dokumentasi**
   - `README.md` ditulis ulang total: tabel fitur per role, stack + versi, prasyarat, langkah instalasi (DB → migrasi → seed → dev), environment variables, akun demo, daftar perintah, struktur proyek, model data + aturan unik, bagian keamanan, dan catatan teknis khusus (proxy Next 16, Prisma 7 config, batas body Server Actions, NODE_ENV dev).

5. **Aksesibilitas dasar**
   - `<html lang="en">` → `lang="id"` (seluruh UI berbahasa Indonesia).
   - Form login sudah memiliki `<Label htmlFor>` yang terhubung ke input serta `autoComplete="email"` / `"current-password"`.

6. **Verifikasi menyeluruh**
   - `npm test` → **44/44 lulus**, tanpa peringatan.
   - `npm run lint` → **bersih**.
   - `npm run build` → **berhasil** (27 route).
   - Smoke test HTTP 15 halaman utama lintas 3 role → **semua 200, 0 kegagalan**.
   - Matriks isolasi role 6 skenario (siswa→guru, siswa→admin, admin→siswa, guru→admin, guru→siswa, admin→guru) → **semua 307 dengan tujuan yang benar**; anonymous ke `/admin` → 307.
   - Dev server dihentikan, port 3123 bebas.

**File yang dibuat:** `vitest.config.mts`, `tests/quiz-rules.test.ts`, `tests/quiz-validators.test.ts`, `tests/validators.test.ts`, `tests/scoring.test.ts`.

**File yang diubah:** `package.json` (script + devDeps), `README.md`, `src/app/layout.tsx`.

**Hasil:** Logika inti (penjadwalan kuis, auto-scoring, validasi) terlindungi unit test; seluruh permukaan akses terverifikasi; proyek terdokumentasi dan siap dijalankan orang lain.

---

### CP-10 — Deployment ✅

**Tujuan:** Menyiapkan artefak dan prosedur agar aplikasi dapat dijalankan di server produksi.

> Catatan: deploy ke infrastruktur nyata butuh kredensial server, sehingga CP ini menghasilkan artefak + panduan yang siap pakai, lalu diverifikasi dengan menjalankan build & server produksi secara lokal.

**Yang dikerjakan:**

1. **Docker**
   - `Dockerfile` multi-stage (`deps` → `builder` → `runner`) berbasis `node:24-alpine` + `openssl` (Prisma butuh OpenSSL).
   - Tahap runner: user non-root `nextjs`, hanya membawa `node_modules`, `.next`, `public`, `prisma`, config, dan `package.json`.
   - `CMD` menjalankan `npx prisma migrate deploy` **sebelum** `npm start` → migrasi otomatis saat container naik.
   - Folder `public/uploads/{materials,assignments,submissions}` dibuat & di-`chown` ke user aplikasi.
   - `.dockerignore` mengecualikan `node_modules`, `.next`, `.env`, `docs`, `tests`, dll.

2. **Docker Compose**
   - `db` (MariaDB 11) dengan `healthcheck`, volume `db_data`, dan user/database otomatis via env.
   - `app` bergantung pada `db` berstatus *healthy*; `DATABASE_URL` memakai host `db`.
   - Volume `uploads` di-mount ke `/app/public/uploads` → file upload tetap ada walau container di-recreate.
   - Port DB diekspos ke host di **3307** agar tidak bentrok dengan MariaDB lokal di 3306.
   - `AUTH_SECRET` diwajibkan (compose gagal bila kosong).

3. **Dokumentasi deployment** (`docs/deployment.md`)
   - Langkah persiapan bersama: `.env` produksi, `openssl rand -base64 32`, pembuatan database + user MySQL (bukan root), `prisma migrate deploy`.
   - Jalur A: Docker Compose (perintah, cek log, seed staging, update versi).
   - Jalur B: VPS manual + PM2 + contoh konfigurasi Nginx.
   - Tabel hal wajib: volume upload, `AUTH_SECRET` baru, ganti/hapus akun demo, `client_max_body_size`, backup, dan **`X-Forwarded-Host`/`X-Forwarded-Proto`** (tanpa ini Auth.js menolak login).
   - Prosedur smoke test pasca-deploy dan rollback (termasuk peringatan backup DB sebelum migrasi).
   - README ditambah bagian Deployment yang merujuk dokumen ini.

4. **Verifikasi**
   - Build dengan `NODE_ENV=production` → **berhasil** (27 route).
   - `npx next start --port 3124` (server produksi nyata):
     - `/login` → **200**
     - `/api/auth/csrf` → **200**
     - login `admin@lms.test` → sukses, `/admin` → **200**
     - `/admin` tanpa sesi → **307** (redirect ke login)
   - `npm test` → **44/44 lulus**; `npm run lint` → **bersih**; `npm run build` → **berhasil**.
   - Server produksi dihentikan, port 3124 bebas.

**File yang dibuat:** `Dockerfile`, `.dockerignore`, `docker-compose.yml`, `docs/deployment.md`.

**File yang diubah:** `README.md`, `docs/progress.md`.

**Hasil:** Aplikasi memiliki jalur deploy reproducible (Docker Compose atau VPS+PM2), migrasi otomatis, upload persisten, dan panduan operasional lengkap termasuk keamanan serta rollback.

---

## 10. Status Akhir Proyek

Seluruh checkpoint **CP-0 s.d. CP-10 selesai**.

| Aspek | Status |
|---|---|
| Fitur inti (kelas, materi, tugas, nilai, kuis) | ✅ Berjalan |
| Autentikasi & RBAC (3 role) | ✅ Terverifikasi |
| Prisma ORM + MariaDB (12 model, 3 migrasi) | ✅ Selesai |
| Unit test | ✅ 44 tes |
| Lint & build | ✅ Bersih |
| Dokumentasi (README, deployment, UML, progres) | ✅ Lengkap |
| Artefak deployment | ✅ Siap (Docker + panduan) |

**Langkah opsional lanjutan (di luar cakupan rencana awal):**

- ✅ **CRUD pengguna untuk Admin** — dikerjakan setelah CP-10 (lihat bagian 11).
- Reset password / ganti password mandiri.
- Migrasi penyimpanan upload ke object storage (S3/R2) untuk multi-instance.
- Pagination & pencarian pada tabel yang datanya bisa besar.
- Integrasi CI (jalankan `npm test`, `lint`, `build` di setiap PR).

---

## 11. Tambahan Pasca-CP-10 — Manajemen Pengguna (Admin)

**Latar:** menu Admin → Pengguna sebelumnya hanya placeholder. Celah ini ditutup.

**Yang dikerjakan:**

1. **Validasi** (`src/lib/validators/user.ts`)
   - `createUserSchema` — nama 2–100, email (di-`toLowerCase()`), password 8–72, role enum `ADMIN|GURU|SISWA`.
   - `updateUserSchema` — sama tanpa mewajibkan password; bila diisi harus ≥8 karakter.

2. **Server Actions** (`src/app/actions/users.ts`) — semua `requireRole("ADMIN")`:
   - `createUserAction` — tolak email duplikat, hash password bcrypt.
   - `updateUserAction` — cek email dipakai user lain; **cegah admin mengubah role akunnya sendiri**; **cegah menurunkan role guru yang masih mengampu kelas** (agar tidak melanggar FK `onDelete: Restrict`); password hanya di-hash bila diisi.
   - `deleteUserAction` — tidak dapat menghapus akun sendiri, dan menolak menghapus guru yang masih mengampu kelas.

3. **Komponen & halaman**
   - `user-form.tsx` (nama, email, role Select, password kondisional), `user-dialog.tsx` (buat/ubah), `delete-user-button.tsx` (dengan `disabled` + alasan).
   - `/admin/pengguna` — tabel pengguna + badge jumlah per role, kolom keterangan (guru: jumlah kelas diampu; siswa: kelas diikuti), penanda "(Anda)" untuk akun sendiri.

4. **Verifikasi**
   - Unit test baru `tests/user-validators.test.ts` (10 tes) → total **54 tes lulus**.
   - Uji DB: create sukses, **email duplikat ditolak**, update nama & password benar-benar berubah (diverifikasi dengan `bcrypt.compare`), **hapus guru yang masih mengampu kelas diblokir**, setelah kelas dihapus user bisa dihapus, cleanup 0 sisa.
   - Uji HTTP: admin `/admin/pengguna` → **200** dan menampilkan data seed; guru → **307** `/guru`; siswa → **307** `/siswa`.
   - `npm run lint` bersih, `npm run build` berhasil (27 route).
   - Dev server dihentikan, port bebas.

**File dibuat:** `src/lib/validators/user.ts`, `src/app/actions/users.ts`, `src/components/users/{user-form,user-dialog,delete-user-button}.tsx`, `tests/user-validators.test.ts`.

**File diubah:** `src/app/admin/pengguna/page.tsx`.

