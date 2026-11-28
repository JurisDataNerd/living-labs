# Panduan Kontainerisasi Docker (CMS Diseminasi KKN)

Project ini telah dikonfigurasi dengan kontainer Docker lengkap (Frontend, Backend, Database MySQL) tanpa mengubah kode atau logika aplikasi yang sudah ada.

---

## 1. Arsitektur Kontainer

| Service | Container Name | Base Image / Build | Port Host:Container | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| **frontend** | `cmsubn-frontend` | `node:22-alpine` (builder) + `nginx:alpine` | `3000:80` | Aplikasi React + Vite SPA, dilengkapi reverse proxy Nginx untuk `/api/` dan `/storage/` ke backend |
| **backend** | `cmsubn-backend` | `php:8.4-apache` | `8001:80` | Laravel 13 REST API + ekstensi lengkap (`pdo_mysql`, `gd`, `zip`, `poppler-utils` untuk ekstraksi PDF/DOCX) |
| **db** | `cmsubn-db` | `mysql:8.0` | `3306:3306` | Database MySQL untuk menyimpan seluruh data relasional |

---

## 2. Cara Menjalankan

### Langkah Cepat

Pastikan Docker & Docker Compose telah terpasang dan service Docker berjalan di sistem Anda:

```bash
# 1. Masuk ke direktori root project
cd /home/nor/Downloads/cmsubn

# 2. Build dan jalankan seluruh container di background
docker compose up -d --build
```

### Memeriksa Status Container

```bash
docker compose ps
```

### Melihat Log Realtime

```bash
# Semua service
docker compose logs -f

# Hanya backend
docker compose logs -f backend

# Hanya frontend
docker compose logs -f frontend
```

### Menghentikan Container

```bash
# Menghentikan container tanpa menghapus volume data
docker compose down

# Menghentikan dan membersihkan volume data (PERHATIAN: menghapus database lokal)
docker compose down -v
```

---

## 3. Akses Aplikasi & Akun Bawaan

- **Frontend (Web & CMS Admin):** [http://localhost:3000](http://localhost:3000)
- **Backend API Direct:** [http://localhost:8000](http://localhost:8000)
- **MySQL Direct:** `localhost:3306` (Database: `cmsubn`, User: `cmsubn`, Password: `cmsubn_pass`)

### Akun Default (Dihasilkan Otomatis oleh Database Seeder)

| Role | Email | Password | Keterangan |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@kkn.local` | `SuperAdmin2026!` | Akses penuh seluruh kampus, kelola kampus & user |
| **Admin Kampus** | `admin@kkn.local` | `AdminKKN2026!` | Akses admin Kampus UBN |
| **Editor** | `editor@kkn.local` | `EditorKKN2026!` | Editor konten KKN Kampus UBN |
| **Dosen** | `dosen.ubn@kkn.local` | `DosenUBN2026!` | Akses dosen pembimbing & verifikasi tugas |
| **Mahasiswa** | `mahasiswa.ubn@kkn.local` | `MahasiswaUBN2026!` | Akses mahasiswa KKN untuk pelaporan tugas |

---

## 4. Fitur Otomatisasi Startup Backend

Saat container `cmsubn-backend` dijalankan pertama kali via `entrypoint.sh`:
1. Memastikan file `.env` dan `APP_KEY` tersedia.
2. Menunggu service database MySQL siap menerima koneksi (auto retry).
3. Menjalankan migrasi database (`php artisan migrate --force`).
4. Menjalankan seeder awal (`php artisan db:seed --force`) jika database masih kosong.
5. Menghubungkan penyimpanan publik (`php artisan storage:link`).
6. Mengatur izin folder `storage` dan `bootstrap/cache` untuk Apache (`www-data`).

---

## 5. Perintah Pemeliharaan (Maintenance)

### Menjalankan Perintah Artisan di Dalam Kontainer

```bash
# Menjalankan migrasi manual
docker compose exec backend php artisan migrate

# Menjalankan seeder ulang
docker compose exec backend php artisan db:seed

# Membersihkan cache aplikasi
docker compose exec backend php artisan optimize:clear
```

### Akses Shell ke Dalam Kontainer

```bash
# Masuk ke container backend
docker compose exec -it backend bash

# Masuk ke container frontend
docker compose exec -it frontend sh

# Masuk ke CLI MySQL
docker compose exec -it db mysql -u cmsubn -pcmsubn_pass cmsubn
```
