import type { Candidate } from '../types/election';

export const ORGANIZATION_INFO = {
  name: 'Karang Taruna Kuncup Melati',
  shortName: 'LPP Kuncup Melati Jengglong',
  period: '2027–2029',
  tagline: 'Garda Terdepan Dalam Kebaikan',
  location: 'Dusun Jengglong',
  instagramHandle: 'lppkuncupmelatijgl',
  instagramUrl: 'https://www.instagram.com/lppkuncupmelatijgl/',
  tiktokHandle: 'lpp.kuncup.melati',
  tiktokUrl: 'https://www.tiktok.com/@lpp.kuncup.melati',
  leftLogoUrl: '/assets/logo-kuncup-melati.png',
  rightLogoUrl: '/assets/logo-pemilihan.png',
} as const;

export const SEED_CANDIDATES: Candidate[] = [
  {
    id: 1,
    orderNumber: '01',
    name: 'Bp. Suranta',
    photoUrl: '/assets/candidates/kandidat-1.png',
    tagline: 'Sinergi Pemuda Tangguh, Guyub Rukun Membangun Jengglong',
    vision:
      'Mewujudkan Karang Taruna Kuncup Melati sebagai wadah pemersatu generasi muda yang solid, berkarakter sosial tinggi, dan aktif mendorong kemajuan lingkungan Jengglong.',
    missions: [
      'Memperkuat kekompakan antar pemuda lintas RT melalui forum silaturahmi dan gotong royong rutin.',
      'Mengembangkan kegiatan sosial kemasyarakatan yang responsif terhadap kebutuhan warga.',
      'Membangun tata kelola organisasi yang transparan, tertib administrasi, dan akuntabel.',
    ],
    programs: [
      'Jumat Bersih & Bakti Sosial Pemuda Jengglong',
      'Koperasi & Dana Kas Sosial Tanggap Warga',
      'Pelatihan Kepemimpinan & Organisasi Pemuda',
    ],
    votes: 0,
  },
  {
    id: 2,
    orderNumber: '02',
    name: 'Bp. Tri Yulianto',
    photoUrl: '/assets/candidates/kandidat-2.png',
    tagline: 'Kreatif, Produktif, dan Berdaya Saing Bersama Pemuda',
    vision:
      'Menjadikan LPP Kuncup Melati sebagai motor penggerak kemandirian ekonomi kreatif, olahraga, dan kepemudaan yang berdampak nyata bagi masyarakat.',
    missions: [
      'Mendorong pelatihan keterampilan dan kewirausahaan bagi pemuda usia produktif.',
      'Menghidupkan kembali kegiatan olahraga dan turnamen persahabatan antar wilayah.',
      'Memaksimalkan media digital sebagai sarana promosi potensi pemuda dan UMKM lokal.',
    ],
    programs: [
      'Kuncup Melati Creative Hub & Workshop UMKM',
      'Turnamen Olahraga Pemuda Cup Tahunan',
      'Digitalisasi Informasi & Dokumentasi Kegiatan LPP',
    ],
    votes: 0,
  },
  {
    id: 3,
    orderNumber: '03',
    name: 'Bp. Sugiyanto',
    photoUrl: '/assets/candidates/kandidat-3.png',
    tagline: 'Mengabdi dengan Hati, Menjaga Tradisi, Menatap Masa Depan',
    vision:
      'Membangun Karang Taruna yang harmonis antara nilai kearifan lokal, kepedulian sosial, dan peran aktif pemuda dalam setiap agenda pembangunan dusun.',
    missions: [
      'Menjaga keberlanjutan tradisi gotong royong serta sinergi erat dengan tokoh masyarakat dan pengurus RT/RW.',
      'Menyediakan ruang aspirasi terbuka bagi seluruh anggota Karang Taruna Kuncup Melati.',
      'Mengoptimalkan peran pemuda dalam menjaga keamanan, ketertiban, dan kebersihan lingkungan.',
    ],
    programs: [
      'Musyawarah Muda & Serap Aspirasi Triwulanan',
      'Pelestarian Seni Budaya & Peringatan Hari Besar Nasional',
      'Satgas Pemuda Peduli Lingkungan & Ronda Terpadu',
    ],
    votes: 0,
  },
  {
    id: 4,
    orderNumber: '04',
    name: 'Bp. Waluyo',
    photoUrl: '/assets/candidates/kandidat-4.png',
    tagline: 'Energi Muda Inovatif untuk Kebaikan Bersama',
    vision:
      'Menciptakan organisasi kepemudaan yang adaptif, inklusif, dan menjadi garda terdepan dalam aksi sosial, pendidikan non-formal, serta pemberdayaan generasi Z.',
    missions: [
      'Mengajak partisipasi aktif pelajar dan pemuda pemula dalam kegiatan positif lingkungan.',
      'Menghadirkan program pendampingan literasi digital dan pengembangan minat bakat.',
      'Menjalin kolaborasi terbuka dengan komunitas dan karang taruna desa sekitar.',
    ],
    programs: [
      'Kelas Desain, Konten Positif & Literasi Digital Pemuda',
      'Pojok Baca & Bimbingan Belajar Anak Jengglong',
      'Festival Pemuda & Pentas Kreativitas Kuncup Melati',
    ],
    votes: 0,
  },
  {
    id: 5,
    orderNumber: '05',
    name: 'Bp. Riyan Sabekti',
    photoUrl: '/assets/candidates/kandidat-5.png',
    tagline: 'Bergerak Cepat, Peduli Nyata, Amanah untuk Semua',
    vision:
      'Mewujudkan Karang Taruna Kuncup Melati yang sigap dalam aksi kemanusiaan, kuat dalam solidaritas internal, dan transparan dalam setiap langkah organisasi.',
    missions: [
      'Membentuk tim kerja pemuda yang tanggap terhadap kegiatan sosial, hajatan warga, dan kebencanaan.',
      'Menjaga transparansi keuangan organisasi yang dapat diakses seluruh anggota secara berkala.',
      'Mengembangkan unit usaha mandiri organisasi untuk menopang operasional kegiatan pemuda.',
    ],
    programs: [
      'LPP Quick Response & Aksi Kemanusiaan Sosial',
      'Laporan Kas Terbuka & Kalender Kegiatan Digital',
      'Unit Usaha Mandiri Pemuda (Sewa Perlengkapan & Event)',
    ],
    votes: 0,
  },
  {
    id: 6,
    orderNumber: '06',
    name: 'Bp. Tri Wiyatno',
    photoUrl: '/assets/candidates/kandidat-6.png',
    tagline: 'Bersatu dalam Karya, Nyata dalam Kebaikan',
    vision:
      'Menjadikan Karang Taruna Kuncup Melati sebagai rumah besar kolaborasi pemuda yang berakhlak baik, berprestasi, dan berkontribusi berkelanjutan bagi Jengglong.',
    missions: [
      'Meningkatkan kualitas kaderisasi kepemimpinan agar estafet organisasi berjalan berkesinambungan.',
      'Menggalakkan kegiatan keagamaan, sosial, dan lingkungan secara seimbang dan terjadwal.',
      'Memperkuat jejaring kemitraan strategis guna mendukung program kerja periode 2027–2029.',
    ],
    programs: [
      'Program Kaderisasi & Mentoring Pengurus Baru',
      'Gerakan Tanam Hijau & Pengelolaan Sampah Pemuda',
      'Kolaborasi Event Sosial & Bazaar Ekonomi Warga',
    ],
    votes: 0,
  },
];
