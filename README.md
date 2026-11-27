# AgentBoard — Konsol Orkestrasi & Manajemen Tim AI Agent

> Portofolio proyek oleh **Mahdi Muhamad** — dibangun untuk posisi **AI Development Lead**.
> Kontak: Mahdimuhamad001@gmail.com • linkedin.com/in/mahdi-muhamad
> Repositori: https://github.com/mahdimuhamad/agentboard

AgentBoard adalah platform untuk mendefinisikan, mendelegasikan, dan memonitor tim AI Agent — lengkap dengan **jejak eksekusi per langkah (execution trace)**, **pemakaian token per agen**, **statistik misi**, dan **laporan evaluasi otomatis**, layaknya konsol sprint untuk tim AI.

## Fitur Utama

| Fitur | Deskripsi |
|---|---|
| **Landing Page Publik** | Halaman pertama yang profesional: hero ber-background (tipografi serif + palet ink/paper editorial), ringkasan fitur, cara kerja pipeline agen, dan contoh misi — bukan form login kosong. |
| **Autentikasi Google OAuth** | Gerbang masuk konsol via tombol "Masuk dengan Google" di landing — sesi JWT NextAuth; tombol aktif otomatis setelah kredensial OAuth diisi, plus akses demo agar aplikasi dapat dijelajahi tanpa kredensial. |
| **Dashboard Operasional** | Ringkasan total misi, tingkat keberhasilan, token terpakai, agen aktif, grafik token per agen, dan tren aktivitas 14 hari. |
| **Manajemen Tim Agen (CRUD)** | Definisikan agen (nama, peran, model LLM, status) dan pasangkan tool yang dapat dipakai tiap agen. |
| **Registry Tools (CRUD)** | Kelola katalog tool (Web Search, Calculator, File Reader, dll.) beserta kategori dan deskripsinya. |
| **Delegasi Misi** | Buat misi (tujuan, prioritas) dan delegasikan ke rangkaian agen — urutan eksekusi mengikuti urutan pemilihan. |
| **Mesin Eksekusi Misi** | Menjalankan misi lintas agen: rencana → pemanggilan tool → analisis → serah-terima → luaran akhir. Token dan durasi dihitung per langkah. |
| **Trace Inspector** | Timeline eksekusi per langkah: agen pelaksana, jenis aksi, tool, input/output, token, durasi, dan titik kegagalan. |
| **Laporan Evaluasi** | Kinerja per agen (misi, langkah, token, rata-rata durasi), tren 14 hari, ringkasan evaluasi otomatis dari data, dan tombol cetak/simpan PDF. |
| **Mode LLM Hibrida** | Tanpa API key: mesin **simulasi** menjalankan seluruh aplikasi penuh. Dengan `OPENAI_API_KEY`: **luaran akhir misi dihasilkan LLM** (fallback otomatis ke simulasi bila gagal). |
| **Bootstrap Basis Data Otomatis** | Tabel dibuat dan data demo di-seed otomatis saat aplikasi pertama kali berjalan — baik lokal maupun di serverless (Vercel) — tanpa membawa berkas basis data di dalam repositori. |

## Tech Stack

- **Next.js 14** (App Router) + React 18 + TypeScript
- **Tailwind CSS** — antarmuka konsol operasional yang bersih dan profesional
- **NextAuth v4** — Google OAuth (sesi JWT, tanpa adapter tabel auth)
- **Prisma ORM + SQLite**
- **Recharts** — visualisasi token dan tren

## Struktur Direktori

```
agentboard/
├── prisma/
│   ├── schema.prisma        # Skema: Agent, Tool, Mission, MissionStep, dst.
│   └── seed.ts              # Seed CLI (opsional) — logika seed ada di bootstrap.ts
├── src/
│   ├── app/
│   │   ├── page.tsx             # LANDING PAGE publik (hero, fitur, demo) + gate sesi
│   │   ├── (console)/           # Area terproteksi
│   │   │   ├── dashboard/   # Ringkasan operasional + grafik
│   │   │   ├── missions/    # Daftar misi + detail (trace eksekusi)
│   │   │   ├── agents/      # Manajemen tim agen
│   │   │   ├── tools/       # Registry tool
│   │   │   ├── reports/     # Laporan evaluasi + cetak
│   │   │   └── profile/     # Profil & info proyek
│   │   └── api/             # REST endpoint (agents, tools, missions, run)
│   ├── components/          # UI: landing, sidebar, topbar, tabel, modal, grafik, timeline
│   ├── lib/
│   │   ├── auth.ts          # Konfigurasi NextAuth (JWT + akses demo)
│   │   ├── prisma.ts        # Klien Prisma + guard bootstrap otomatis
│   │   ├── bootstrap.ts     # DDL + seed data demo (lokal & serverless)
│   │   └── engine.ts        # Mesin eksekusi misi (simulasi + live LLM)
│   └── middleware.ts        # Gerbang auth rute konsol
└── .env.example             # Template environment variables
```

> Catatan: tidak ada berkas basis data di dalam repo — `src/lib/bootstrap.ts` membuat tabel dan mengisi data demo secara otomatis pada menjalanan pertama.

---

## Menjalankan Secara Lokal

### Prasyarat

- **Node.js 18 atau lebih baru** — cek dengan `node -v`
- **Git** — cek dengan `git --version`
- Akun Google (untuk membuat kredensial OAuth)

### Langkah 1 — Install dependensi

```bash
npm install
```

### Langkah 2 — Siapkan file `.env`

Salin template lalu buka file `.env`:

```bash
cp .env.example .env
```

Isi variabel berikut (cara memperoleh nilai Google ada di Langkah 3):

```env
DATABASE_URL="file:./dev.db"
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
NEXTAUTH_SECRET=...
NEXTAUTH_URL=http://localhost:3000
```

Buat `NEXTAUTH_SECRET` dengan salah satu perintah berikut:

```bash
openssl rand -base64 32
```

(PowerShell: `[Convert]::ToBase64String((1..32 | ForEach-Object {Get-Random -Maximum 256}) -as [byte[]])`)

### Langkah 3 — Buat kredensial Google OAuth

1. Buka **https://console.cloud.google.com/** dan login dengan akun Google.
2. Buat proyek baru (nama bebas, mis. `agentboard`) → pilih proyek tersebut.
3. Menu **APIs & Services → OAuth consent screen**:
   - User Type: **External** → isi nama aplikasi (mis. `AgentBoard`) → simpan.
   - Tambahkan email kamu sebagai **test user**, lalu kembali ke dashboard.
4. Menu **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**
   - **Authorized redirect URIs** tambahkan:
     ```
     http://localhost:3000/api/auth/callback/google
     ```
5. Klik **Create** → salin **Client ID** dan **Client Secret** ke `.env`.

### Langkah 4 — Jalankan

```bash
npm run dev
```

Buka **http://localhost:3000** — landing page akan tampil. Klik **Masuk dengan Google** (atau **Masuk mode demo** untuk eksplorasi tanpa kredensial) untuk masuk ke konsol.

> Basis data tidak perlu disiapkan manual: saat aplikasi pertama kali berjalan, `src/lib/bootstrap.ts` otomatis membuat tabel SQLite (`prisma/dev.db`) dan mengisi data demo (3 agen, 5 tool, 4 misi). `npm run db:setup` tetap tersedia bila ingin reset data dari nol.

---

## Mode LLM (Simulasi vs Live)

- **Mode Simulasi (default):** seluruh aplikasi berjalan penuh tanpa API key apa pun — jejak eksekusi, token, durasi, kegagalan, dan laporan dihasilkan mesin simulasi deterministik. Demo selalu hidup saat ditunjukkan ke recruiter.
- **Mode Live (opsional):** isi `OPENAI_API_KEY` di `.env` — luaran akhir setiap misi akan dihasilkan LLM (`gpt-4o-mini`). Jika panggilan gagal (kuota, jaringan), sistem otomatis jatuh kembali ke simulasi tanpa menggagalkan misi.

---

## Repositori GitHub

Kode sumber resmi proyek ini dipublikasikan di: **https://github.com/mahdimuhamad/agentboard**

Untuk mulai mengembangkan dari komputer lokal:

```bash
git clone https://github.com/mahdimuhamad/agentboard.git
cd agentboard
npm install
cp .env.example .env   # lalu isi kredensial kamu (lihat bagian "Menjalankan Secara Lokal")
```

Untuk mengunggah perubahan dari repositori lokal yang sudah ada:

```bash
git add .
git commit -m "pesan perubahan"
git push origin main
```

Catatan: file `.env` **tidak ikut di-push** (sudah dikecualikan oleh `.gitignore`), dan berkas basis data lokal (`prisma/dev.db`) juga tidak dibawa — tabel + data demo dibuat ulang otomatis oleh bootstrap saat pertama kali dijalankan.

---

## Deployment ke Vercel

### Langkah 1 — Impor proyek

1. Buka **https://vercel.com** → login dengan GitHub.
2. **Add New → Project** → pilih repositori `agentboard` → **Import**.
3. Framework preset terdeteksi otomatis: **Next.js**. Biarkan build command default (`npm run build` — sudah mencakup `prisma generate`).

### Langkah 2 — Environment Variables

Sebelum menekan Deploy, buka **Environment Variables** dan tambahkan:

| Nama | Nilai |
|---|---|
| `DATABASE_URL` | `file:/tmp/agentboard.db` |
| `GOOGLE_CLIENT_ID` | Client ID dari Google Cloud (sama dengan lokal) |
| `GOOGLE_CLIENT_SECRET` | Client Secret dari Google Cloud |
| `NEXTAUTH_SECRET` | string acak panjang (sama dengan lokal boleh) |
| `NEXTAUTH_URL` | `https://NAMA-DOMAIN-KAMU.vercel.app` (sesuaikan setelah deploy pertama diketahui domainnya) |
| `OPENAI_API_KEY` | *(opsional)* untuk Mode Live LLM |

> **PENTING — catat Project ID kamu.** Setelah project dibuat, buka **Settings → General** di dashboard Vercel dan **salin/catat "Project ID"**. ID ini dipakai untuk referensi CLI (`vercel --project <id>`), integrasi, dan pelacakan di kemudian hari.

### Langkah 3 — Deploy

Klik **Deploy** dan tunggu build selesai (~2–3 menit).

### Langkah 4 — Daftarkan URI produksi di Google

Kembali ke **Google Cloud Console → Credentials** → edit OAuth client kamu → tambah pada **Authorized redirect URIs**:

```
https://NAMA-DOMAIN-KAMU.vercel.app/api/auth/callback/google
```

Simpan. Tanpa langkah ini, tombol masuk akan menampilkan galat `redirect_uri_mismatch`.

### Catatan Basis Data di Serverless

Tidak ada berkas basis data di dalam repositori. Saat instance dingin Vercel pertama kali menerima permintaan, aplikasi otomatis membuat tabel dan mengisi data demo di `/tmp` (bootstrap di `src/lib/bootstrap.ts`), sehingga demo bisa langsung dibaca **dan** ditulis (login, jalankan misi). Perubahan bersifat per-instance dan tidak permanen antar deploy — ini mode demo. Untuk data persisten di produksi, ganti `DATABASE_URL` ke Postgres ter-host (mis. **Neon** atau **Supabase**, keduanya punya tier gratis): ubah `provider = "postgresql"` di `prisma/schema.prisma`, isi `DATABASE_URL` dengan connection string, lalu jalankan `npx prisma db push`.

---

## Troubleshooting

| Gejala | Penyebab & Solusi |
|---|---|
| `git: command not found` / tidak dikenali | Git belum masuk PATH. Buka aplikasi **Git Bash**, atau pasang ulang Git dan pilih opsi *"Git from the command line"* saat instalasi. |
| Halaman login menampilkan galat OAuth setelah deploy | `NEXTAUTH_URL` di Vercel tidak sama dengan domain aktual — perbaiki nilainya di Settings → Environment Variables lalu **Redeploy**. |
| Galat `redirect_uri_mismatch` | URI callback produksi belum ditambahkan di Google Cloud Console (Langkah 4 di atas). |
| Data demo tidak muncul di Vercel | Pastikan `DATABASE_URL` di Vercel bernilai `file:/tmp/agentboard.db` — bootstrap akan membuat tabel + seed data demo secara otomatis pada permintaan pertama. |
| Ingin ulang data lokal | Hapus `prisma/dev.db` lalu jalankan ulang `npm run dev` (bootstrap otomatis), atau `npm run db:setup`. |

---

## Lisensi

Proyek portofolio — dibangun oleh **Mahdi Muhamad** untuk melamar posisi AI Development Lead. Silakan dipelajari dan dijadikan referensi.
