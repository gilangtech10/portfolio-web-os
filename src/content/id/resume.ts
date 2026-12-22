// Indonesian for resume.ts: only what is said differently. Items follow the English order one by one,
// so keep both lists in step. Same facts, same evidence rules: translate, never add.
import type { DeepPartial } from "@/lib/i18n";
import type { Experience } from "../types";

export const resumeIntroId = {
  focus: "E-Commerce, ERP & Integrasi Sistem",
  summary:
    "Full-Stack Developer dengan pengalaman gabungan 6+ tahun di bidang IT, mencakup pengembangan software, infrastruktur, operasional, dan kepemimpinan teknis. Berpengalaman membangun platform e-commerce B2B2C dan sistem ERP custom dengan Next.js, TypeScript, Node.js, MedusaJS, PostgreSQL, dan Redis. Mengembangkan empat Progressive Web App yang saling terhubung, dan membangun sendiri alur inti ERP logistik: manajemen armada, dispatch, pelacakan GPS, dan laporan operasional. Sebelumnya menjabat Kepala Divisi IT.",
};

export const experienceId: DeepPartial<Experience>[] = [
  {
    start: "Agu 2026",
    end: "Sekarang",
    highlights: [
      "Mengembangkan platform headless commerce B2B2C terintegrasi dengan Next.js, Node.js, dan MedusaJS v2, terdiri dari empat Progressive Web App (PWA) untuk pelanggan, admin, sales, dan kurir.",
      "Menerapkan logika bisnis untuk segmentasi pelanggan, harga dinamis, harga negosiasi, manajemen dealer, cashback, dan promosi.",
      "Membangun RESTful API untuk integrasi pesanan dan garansi dengan ERP desktop berbasis Java, serta mengintegrasikan Ginee untuk pengambilan data produk omnichannel.",
      "Mengintegrasikan Midtrans, Biteship, Google OAuth, Resend, dan Centrifugo untuk pembayaran, logistik, autentikasi, dan pesan real-time.",
      "Mengembangkan sistem registrasi garansi digital dengan scan nomor seri lewat kamera dan registrasi banyak produk sekaligus, menggantikan input manual satu per satu.",
      "Mengelola infrastruktur staging dan deployment aplikasi dengan PostgreSQL, Redis, VPS Linux, Nginx, PM2, Cloudflare R2, dan GitHub CI.",
    ],
  },
  {
    end: "Sekarang",
    highlights: [
      "Mengembangkan sendiri sistem ERP custom untuk transportasi dan logistik, kini di staging, dengan Next.js, React, TypeScript, PostgreSQL, dan Prisma.",
      "Membangun alur kerja terintegrasi untuk manajemen pesanan, dispatch armada, penugasan driver, inspeksi kendaraan, dan bukti pengiriman.",
      "Menerapkan role-based access control (RBAC) untuk delapan role pengguna, pemeriksaan keselamatan driver, dan alur persetujuan uang jalan.",
      "Mengintegrasikan SeeGPS API, WebSockets, dan Cloudflare R2 untuk pelacakan kendaraan, komunikasi real-time, penyimpanan dokumen, dan laporan operasional otomatis.",
    ],
  },
  {
    end: "Agu 2026",
    role: "Kepala Divisi IT",
    highlights: [
      "Memimpin tim sekitar enam orang di layanan teknis, layanan pelanggan, dan administrasi marketplace.",
      "Ikut menyusun SOP untuk klaim garansi, RMA, retur produk, perbaikan, dan pengelolaan suku cadang.",
      "Membuat catatan operasional di Notion dan laporan Excel untuk menemukan kerusakan produk berulang dan masalah firmware.",
      "Mengelola infrastruktur IT kantor, onboarding staf, pelatihan teknis, dan koordinasi lintas fungsi.",
    ],
  },
  {
    role: "Staf Technical Product & IT",
    highlights: [
      "Mendiagnosis masalah teknis produk, menangani klaim garansi dan retur, serta mengoordinasikan layanan perbaikan.",
      "Memberikan dukungan teknis produk untuk departemen internal dan membantu perawatan infrastruktur IT.",
    ],
  },
  {
    role: "Teknisi Komputer",
    highlights: ["Mendiagnosis dan memperbaiki desktop dan laptop; menangani masalah hardware, software, sistem operasi, dan jaringan dasar."],
  },
];

export const skillGroupsId = [
  { name: "Bahasa Pemrograman" },
  {},
  {},
  { name: "Database & ORM" },
  {},
  { name: "API & Integrasi", items: ["Integrasi ERP"] },
  { name: "Testing & Keamanan" },
  { name: "Pernah Memakai" },
];

export const educationId = [
  {
    degree: "Sarjana Teknologi Informasi (S.Kom.)",
    detail: "IPK 3,83/4,00; skripsi nilai A. Skripsi: Implementasi Arsitektur Headless E-Commerce Menggunakan MedusaJS untuk Mendukung Transaksi B2B2C pada PT Inovasi Teknologi Cemerlang, Jakarta Utara.",
  },
  { degree: "Teknik Komputer dan Jaringan (TKJ)" },
];

export const certificationsId = [{}, {}, {}, { name: "PCAP: Programming Essentials in Python (kursus) · Cisco Networking Academy & OpenEDG Python Institute" }];

export const awardsId = [{ name: "Juara 2, Lomba Karya Ilmiah Remaja (LKIR), DKI Jakarta" }];

export const languagesId = [
  { name: "Bahasa Indonesia", level: "Bahasa ibu" },
  { name: "Bahasa Inggris", level: "TOEFL Prediction Test: 640 (Maret 2026), Universitas Bina Sarana Informatika" },
];

export const publicationsId = [
  // The titles are Indonesian already; ResumeContent shows them in place of `english`.
  { authors: "Penulis tunggal" },
  { authors: "Penulis pertama, tim empat orang" },
];
