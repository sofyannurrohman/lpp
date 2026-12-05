# lpp

Website Pemilihan Ketua **Karang Taruna / LPP Kuncup Melati Jengglong (Periode 2027–2029)** — *"Garda Terdepan Dalam Kebaikan"*.

## Fitur Utama

- **Portal Profil & Voting (Frontend-Only DB)**: Menggunakan `localStorage` untuk menyimpan suara (1 browser = 1 suara), lengkap dengan bukti partisipasi (`KM27-XXXXXX`) dan penguncian voting ganda.
- **Aset Resmi dari `banner.pdf`**: Logo LPP Kuncup Melati Jengglong (kiri), logo Pemilihan Ketua 2027–2029 (kanan), dan foto 6 kandidat resmi.
- **Dasbor Hasil Suara**: Grafik rekapitulasi perolehan suara lokal secara real-time.
- **Panel Panitia**: Dilindungi PIN lokal (default `2027`) untuk mengedit Visi, Misi, Tagline, dan Program Unggulan kandidat, mengatur visibilitas hasil publik, ekspor rekap CSV/JSON, serta reset simulasi.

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
