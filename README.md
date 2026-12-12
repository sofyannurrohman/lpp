# lpp

Website Pemilihan Ketua **Karang Taruna / LPP Kuncup Melati Jengglong (Periode 2027–2029)** — *"Garda Terdepan Dalam Kebaikan"*.

## Fitur Utama

- **Portal Profil & Voting**: Menyimpan suara bersama di Neon melalui Vercel Functions, lengkap dengan bukti partisipasi (`KM27-XXXXXX`) dan pencegahan suara ganda berdasarkan email serta token perangkat.
- **Aset Resmi dari `banner.pdf`**: Logo LPP Kuncup Melati Jengglong (kiri), logo Pemilihan Ketua 2027–2029 (kanan), dan foto 6 kandidat resmi.
- **Dasbor Hasil Suara**: Grafik rekapitulasi bersama yang diperbarui berkala.
- **Panel Panitia**: PIN diverifikasi server (default awal `2027`), dengan log pemilih bersama, ekspor rekap CSV/JSON, serta reset suara.

## Konfigurasi Neon di Vercel

Pastikan integrasi Neon menyediakan `DATABASE_URL` (atau `NEON_DATABASE_URL` / `POSTGRES_URL`) pada environment Production Vercel. Opsional, atur `ADMIN_PIN` untuk PIN awal panitia. Tabel database dibuat otomatis saat API pertama kali dipanggil.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Pengujian & Build Produksi

```bash
npm test
npm run build
```

## Deploy ke Vercel

1. Hubungkan repositori ini ke dashboard Vercel.
2. Framework preset: **Vite** (`npm run build`, output directory `dist`).
3. Konfigurasi routing SPA sudah tersedia di `vercel.json`.
