# Panduan Deployment — LMS Nuurussaadah

Ada dua jalur: **Docker Compose** (paling cepat) atau **VPS manual** (Node + MariaDB).

---

## 1. Persiapan yang sama untuk keduanya

### a. Environment produksi

Buat `.env` di server (jangan pakai nilai dev):

```env
DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/lms_nuurussaadah"
AUTH_SECRET="<hasil openssl rand -base64 32>"
```

Generate secret:

```bash
openssl rand -base64 32
```

`.env` **tidak boleh** ikut ke git (sudah ada di `.gitignore`).

### b. Database

Buat database + user khusus aplikasi (jangan pakai `root`):

```sql
CREATE DATABASE lms_nuurussaadah CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'lms'@'%' IDENTIFIED BY 'PASSWORD_KUAT';
GRANT ALL PRIVILEGES ON lms_nuurussaadah.* TO 'lms'@'%';
FLUSH PRIVILEGES;
```

### c. Migrasi

```bash
npx prisma migrate deploy
```

`migrate deploy` hanya menerapkan migrasi yang ada (aman untuk produksi, tidak interaktif). Jangan pakai `migrate dev` di produksi.

Seed data demo **hanya** untuk staging — di produksi lewati, lalu buat akun admin pertama secara manual.

---

## 2. Jalur A — Docker Compose (disarankan)

File: `Dockerfile`, `.dockerignore`, `docker-compose.yml`.

```bash
export AUTH_SECRET="$(openssl rand -base64 32)"
export DB_PASSWORD="password-db-kuat"
export DB_ROOT_PASSWORD="password-root-kuat"

docker compose up -d --build
```

Yang terjadi:

- Service `db` (MariaDB 11) menyimpan data di volume `db_data`, diekspos ke host di port **3307**.
- Service `app` di-build multi-stage, lalu saat start menjalankan `npx prisma migrate deploy` sebelum `npm start`.
- Volume `uploads` di-mount ke `/app/public/uploads` agar file materi/tugas **tidak hilang** saat container dibuat ulang.

Cek status & log:

```bash
docker compose ps
docker compose logs -f app
```

Seed (opsional, staging):

```bash
docker compose exec app npx prisma db seed
```

Akses aplikasi di `http://SERVER:3000`.

> Backend memakai `DATABASE_URL` dengan host `db`. Jangan ganti ke `localhost` di dalam container.

### Update versi

```bash
git pull
docker compose up -d --build
```

Migrasi otomatis dijalankan ulang saat container start.

---

## 3. Jalur B — VPS manual (PM2)

Prasyarat: Node.js 20.6+ (disarankan 24), MariaDB/MySQL, reverse proxy (Nginx/Caddy).

```bash
git clone <repo> && cd LMS-NUURUSSAADAH
npm ci --include=dev

# .env sudah dibuat pada langkah 1
npx prisma generate
npx prisma migrate deploy
npm run build
```

Jalankan dengan PM2:

```bash
npm i -g pm2
pm2 start npm --name lms -- start
pm2 save
pm2 startup     # ikuti instruksi yang dicetak
```

Nginx (contoh):

```nginx
server {
  listen 80;
  server_name lms.contoh.sch.id;

  client_max_body_size 10m;   # sesuaikan dengan bodySizeLimit Server Actions

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
}
```

> `X-Forwarded-Host` penting: Auth.js membandingkan host dari header ini dengan `Origin` untuk mencegah CSRF. Bila tidak diteruskan, login bisa gagal.

HTTPS: gunakan Certbot (`certbot --nginx`) atau Caddy.

---

## 4. Hal yang WAJIB diperhatikan

| Topik | Catatan |
|---|---|
| **Folder upload** | Disimpan di `public/uploads/`. Di Docker gunakan volume `uploads`; di VPS pastikan folder itu ada dan bisa ditulis user aplikasi. Tanpa ini, file hilang setiap deploy/container restart. |
| **AUTH_SECRET** | Harus nilai baru untuk produksi. Jangan pakai secret dev — siapa pun yang tahu secret bisa memalsukan sesi. |
| **Password admin** | Setelah seed, segera ganti password akun demo atau hapus akunnya. |
| **Batas upload** | `bodySizeLimit` 10 MB di `next.config.ts`; samakan `client_max_body_size` di Nginx. |
| **Port DB** | Di Docker, MariaDB diekspos ke **3307** di host agar tidak bentrok dengan MariaDB lokal. Untuk publik, hapus mapping port DB sama sekali. |
| **Backup** | `db_data` (Docker volume) atau `mysqldump lms_nuurussaadah > backup.sql` + folder `uploads`. |
| **Reverse proxy** | Wajib meneruskan `X-Forwarded-Host` dan `X-Forwarded-Proto`. |

---

## 5. Smoke test setelah deploy

```bash
curl -I https://lms.contoh.sch.id/login          # 200
curl -I https://lms.contoh.sch.id/admin          # 307 (belum login)
```

Lalu di browser:

1. Login sebagai admin → dashboard tampil.
2. Login sebagai guru → buat materi, buat tugas, buat kuis + soal.
3. Login sebagai siswa → buka materi, kumpulkan tugas, kerjakan kuis → nilai muncul.
4. Cek file upload bisa dibuka (bukti volume persisten benar).

---

## 6. Rollback

```bash
git checkout <commit-sebelumnya>
docker compose up -d --build     # atau: npm ci && npm run build && pm2 restart lms
```

Catatan: migrasi database tidak otomatis dibatalkan. Karena itu **backup database sebelum deploy** bila ada migrasi baru.
