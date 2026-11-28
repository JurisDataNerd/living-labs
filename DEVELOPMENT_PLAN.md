# DEVELOPMENT_PLAN.md
# CMS Diseminasi KKN & AI Diseminasi Studio

Dokumen ini disusun berdasarkan hasil audit kondisi aktual direktori project `/home/masann/Projects/web/cmsubn` dan mengacu penuh pada aturan serta fase pengembangan di `AGENTS.md`.

---

## 1. Hasil Audit Kondisi Project Saat Ini

### 1.1. Struktur Folder
Direktori `/home/masann/Projects/web/cmsubn` saat ini hanya berisi:
- `1.md` — instruksi audit dan penyusunan rencana pengembangan.
- `AGENTS.md` — spesifikasi lengkap arsitektur, database, fitur, keamanan, dan fase pengembangan.

Belum terdapat folder atau file aplikasi (`backend/`, `frontend/`, `app/`, `src/`, `package.json`, `composer.json`, `.env`, maupun file migrasi database).

### 1.2. Stack Frontend & Backend
- **Kondisi aktual:** Belum ada kode frontend maupun backend yang terpasang.
- **Lingkungan runtime yang tersedia di sistem:**
  - PHP `8.5.4` (`/usr/bin/php`)
  - Composer (`/home/masann/.local/bin/composer`)
  - Node.js `v22.22.1` (`/usr/bin/node`) & npm `9.2.0` (`/usr/bin/npm`)
  - MySQL / MariaDB client (`/usr/bin/mysql`, `/usr/bin/mariadb`)
- **Stack target (sesuai `AGENTS.md` Bagian 3 untuk project baru):**
  - **Backend:** Laravel (REST API, Laravel Validation, Authentication, Queues), MySQL, local storage (metadata di database, file fisik di storage), configurable AI provider.
  - **Frontend:** React + Vite (JavaScript atau TypeScript), React Router, CSS Modules / arsitektur CSS konsisten (tanpa Tailwind CSS), Framer Motion.
  - **Presentasi:** PptxGenJS (ekspor PPTX), Reveal.js atau React-based renderer (web presentation), dan PDF export engine.

### 1.3. Database & Migration
- **Kondisi aktual:** Belum ada file migration maupun skema database yang dibuat.
- **Target tabel (sesuai `AGENTS.md` Bagian 5):** `users`, `villages`, `kkn_groups`, `categories`, `reports` (+ relasi kategori), `programs`, `media`, `presentations`.

### 1.4. Fitur yang Sudah Selesai
- Belum ada (0% — project masih berada pada kondisi awal / greenfield).

### 1.5. Fitur yang Belum Selesai
- Seluruh fase pada `AGENTS.md` (Phase 1 sampai Phase 8) belum diimplementasikan.

### 1.6. Identifikasi Masalah / Potensi Konflik Arsitektur
1. **Belum ada inisialisasi repo & struktur monorepo:** Perlu diputuskan penempatan `backend/` (Laravel) dan `frontend/` (React + Vite) dalam satu root project agar terpisah rapi namun mudah dijalankan.
2. **Kompatibilitas PHP 8.5:** Sistem menggunakan PHP 8.5.4; versi Laravel dan package pihak ketiga (seperti parser PDF/DOCX) perlu dipastikan kompatibel dengan PHP 8.5 saat instalasi Composer.
3. **Pengaturan CSS:** `AGENTS.md` melarang penggunaan Tailwind CSS kecuali diminta eksplisit, sehingga styling harus menggunakan CSS Modules / CSS tokens yang terstruktur.
4. **Integrasi AI & Keamanan:** API key AI tidak boleh berada di frontend; seluruh pemanggilan AI, ekstraksi teks, dan validasi JSON harus berjalan di backend dengan rate limiting dan fallback/warning jika data laporan tidak lengkap.
5. **Sinkronisasi PPTX vs Web Presentation:** Sesuai `AGENTS.md`, animasi web (Framer Motion / Reveal.js) tidak perlu dipaksakan menjadi animasi native PowerPoint; generator PPTX berfokus pada layout, tipografi, dan penempatan gambar yang rapi dan editable.

---

## 2. Rencana Implementasi Bertahap (Berdasarkan `AGENTS.md`)

### Phase 1: CMS Foundation
**Tujuan:** Membangun pondasi backend Laravel, skema database MySQL, autentikasi admin/editor, dan CRUD inti CMS.
- Inisialisasi project `backend/` (Laravel) dan `frontend/` (React + Vite + React Router + Framer Motion).
- Konfigurasi `.env`, koneksi MySQL, dan autentikasi API (Laravel Sanctum / token/session) dengan role `admin` dan `editor` + Authorization Policies.
- Membuat database migrations, models, dan relasi sesuai `AGENTS.md`:
  - `users`, `villages`, `kkn_groups`, `categories`, `reports`, `programs`, `media`, `presentations`.
- Membangun Service Layer (`ReportService`, `MediaService`, dsb.) dan API CRUD + validasi untuk:
  - Dashboard statistik riil dari database + recent activities.
  - Villages & KKN Groups.
  - Categories.
  - Reports (termasuk upload PDF/DOCX, status publikasi, preview dokumen).
  - Programs.
  - Media management (upload multi-gambar, upload video/URL video, validasi MIME & ukuran file di backend, generate thumbnail, assign ke program).
- Membangun halaman Admin Dashboard: Login, Dashboard, Reports, Groups, Programs, Media, Categories, Settings.

### Phase 2: Public Website
**Tujuan:** Menyediakan portal publik bagi pengunjung untuk mengakses dokumentasi KKN yang sudah dipublikasikan (`published`).
- API publik yang hanya mengekspos konten berstatus published (unpublished tidak dapat diakses).
- Halaman publik: Home, About, KKN Groups, Reports, Report Detail, Programs, Program Detail, Gallery, Videos, Presentations, Search Results.
- Desain responsif, loading/empty/error states, dan navigasi konsisten.

### Phase 3: Document Processing
**Tujuan:** Memproses file laporan PDF/DOCX menjadi teks terstruktur secara aman.
- Validasi file ketat (MIME type, ukuran, proteksi path/eksekusi).
- Ekstraksi teks dari PDF dan DOCX di backend (`DocumentProcessingService`).
- Ekstraksi metadata laporan dan pelacakan status pemrosesan (queue/job jika diperlukan).

### Phase 4: AI Presentation Generator (AI Dissemination Studio)
**Tujuan:** Menganalisis teks laporan menggunakan AI provider yang dapat dikonfigurasi dan menghasilkan struktur slide JSON tervalidasi.
- `AIService` dengan provider/model/API key berbasis konfigurasi environment (tidak hardcoded).
- Rate limiting pada endpoint AI.
- Analisis laporan (Title, Background, Problems, Objectives, Programs, Implementation, Results, Impact, Conclusion) dengan aturan ketat anti-halusinasi (mengembalikan warning jika informasi kurang).
- Validasi ketat JSON output AI (retry atau error jelas jika tidak valid; dilarang merender HTML/JS mentah dari AI).
- Rekomendasi foto relevan dari `media` berdasarkan konteks program, deskripsi, tanggal, dan metadata.
- Pemilihan template slide (Cover, Background, Objectives, Problem statement, Program overview, Timeline, Activity documentation, Results, Impact, Statistics, Conclusion, Closing) dan preview presentasi di halaman AI Studio.

### Phase 5: Presentation Editor
**Tujuan:** Memungkinkan admin mengedit hasil generasi presentasi sebelum dipublikasikan/diekspor.
- Navigasi antar-slide.
- Edit judul dan konten teks.
- Penggantian foto secara manual dari galeri media.
- Pengubahan layout/template slide.
- Reorder, tambah, dan hapus slide.
- Simpan perubahan ke `presentation_data` di database.

### Phase 6: Export
**Tujuan:** Menghasilkan file presentasi yang siap diunduh dan dibagikan.
- **PPTX Export:** Implementasi dengan PptxGenJS (dimensi slide tepat, tipografi konsisten, gambar valid, teks tidak overflow, elemen editable).
- **PDF Export:** Rendering presentasi ke format PDF.
- Manajemen download dan penyimpanan path `pptx_path` / `pdf_path` yang aman.

### Phase 7: Animated Presentation
**Tujuan:** Menyediakan mode presentasi web interaktif langsung di browser.
- Web slideshow (Reveal.js atau React-based renderer dengan Framer Motion).
- Fullscreen mode, kontrol next/prev, navigasi keyboard, indikator progres slide.
- Transisi halus, animasi teks, gambar, dan timeline yang menghormati `prefers-reduced-motion`.

### Phase 8: Optimization
**Tujuan:** Memastikan kualitas produksi, keamanan, performa, dan pengujian menyeluruh.
- Optimasi query & pencarian.
- Audit keamanan (akses file privat, proteksi CSRF/XSS, otorisasi endpoint, API key isolation).
- Audit aksesibilitas dan responsivitas.
- Pengujian end-to-end sesuai daftar uji `AGENTS.md` Bagian 14 (CMS, AI Studio, Export, Security) & persiapan deployment.

---

## 3. Langkah Berikutnya
Menunggu persetujuan pengguna sebelum memulai inisialisasi project dan implementasi **Phase 1: CMS Foundation**.
