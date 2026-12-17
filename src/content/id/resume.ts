// Indonesian for resume.ts: only what is said differently. Items follow the English order one by one,
// so keep both lists in step. Same facts, same evidence rules: translate, never add.
import type { DeepPartial } from "@/lib/i18n";
import type { Experience } from "../types";

export const experienceId: DeepPartial<Experience>[] = [
  {
    start: "Agu 2026",
    end: "Sekarang",
    type: "Full-time",
    summary:
      "Membangun platform headless commerce B2B2C milik iTECH, yang berawal dari riset skripsi saya. Platform ini berjalan di staging dengan data produk asli dan layanan sandbox.",
    highlights: [
      "Membangun empat progressive web app di atas satu inti commerce: storefront pelanggan, dashboard admin, app sales, dan app pengiriman.",
      "Menerapkan harga B2C, Dealer, dan Master Dealer, harga negosiasi per pelanggan, cashback, flash sale, bundle, dan pre-order.",
      "Mengembangkan API garansi dan pesanan untuk ERP desktop Java yang sudah dipakai perusahaan; mengintegrasikan data produk Ginee, pembayaran Midtrans, dan pengiriman Biteship.",
      "Mengganti input garansi satu per satu dengan scan nomor seri lewat kamera dan registrasi banyak produk sekaligus.",
      "Menyiapkan PostgreSQL, Redis, Centrifugo, Nginx, PM2, dan Cloudflare R2 di VPS Linux, dengan CI GitHub.",
    ],
  },
  {
    end: "Sekarang",
    role: "Freelance Full-Stack Developer",
    company: "Independen",
    summary: "Sistem bisnis untuk klien, dari kebutuhan dan UI/UX sampai deployment. Semua proyek masih dalam pengembangan.",
    highlights: [
      "ERP untuk PT Julindo, perusahaan transportasi dan logistik: pesanan, dispatch, app driver dengan inspeksi sebelum jalan dan bukti pengiriman, serta pelacakan armada GPS (staging).",
      "Merancang role-based access dengan delapan role di atas permission matrix per modul, termasuk hak approval.",
      "Platform pemesanan LuDo-Chi: PWA pelanggan, dashboard pemilik, dan POS kasir tablet dari satu codebase Next.js, dengan pemesanan lewat QR di meja.",
      "Desain UI/UX dan demo PWA frontend untuk agen perjalanan, serta UI/UX untuk app pemesanan restoran.",
    ],
  },
  {
    role: "Kepala Divisi IT",
    type: "Full-time",
    summary: "Memimpin tim yang menangani layanan purnajual, administrasi marketplace, dan IT kantor.",
    highlights: [
      "Memimpin sekitar enam orang di administrasi marketplace, layanan pelanggan, dan layanan teknis.",
      "Mengoordinasikan klaim garansi, RMA, retur, perbaikan, dan suku cadang; menyusun SOP operasional bersama tim.",
      "Membuat catatan suku cadang dan perbaikan di Notion; menganalisis kerusakan berulang dan masalah firmware dalam laporan Excel.",
      "Ikut mewawancarai dan memutuskan perekrutan, melatih staf baru, dan memberi pelatihan produk lintas departemen.",
      "Merawat IT kantor: komputer, printer, CCTV, telepon IP, switch, LAN, Wi-Fi, dan DHCP.",
    ],
  },
  {
    end: "Sekarang",
    role: "Teknisi IT Independen",
    company: "Independen",
    summary: "Layanan perangkat keras dan jaringan untuk perorangan dan kantor kecil.",
    highlights: ["Diagnosis, perbaikan, dan upgrade komputer dan laptop.", "Instalasi dan troubleshooting jaringan; instalasi CCTV/NVR."],
  },
  {
    end: "Mei 2021",
    role: "Staf Technical Product & IT",
    type: "Full-time",
    summary: "Pengetahuan teknis produk dan dukungan purnajual untuk berbagai departemen iTECH.",
    highlights: ["Menangani RMA, retur, klaim garansi, dan layanan teknis.", "Mendiagnosis masalah produk dan mendukung layanan pelanggan dengan jawaban teknis."],
  },
  {
    end: "Okt 2020",
    role: "Teknisi Komputer",
    type: "Full-time",
    summary: "Memperbaiki komputer desktop dan laptop di toko servis.",
    highlights: ["Troubleshooting perangkat keras dan lunak, dukungan sistem operasi, dan perbaikan jaringan dasar."],
  },
  {
    start: "Agu 2018",
    role: "Magang IT (Praktik Kerja Lapangan)",
    company: "Badan Litbang SDM, Kementerian Komunikasi dan Informatika",
    type: "Magang",
    summary: "Praktik Kerja Lapangan (PKL) selama empat bulan saat bersekolah di jurusan Teknik Komputer dan Jaringan, SMK Negeri 54 Jakarta.",
  },
];

export const skillGroupsId = [
  { name: "Frontend" },
  { name: "Backend" },
  { name: "Data" },
  { name: "Infrastruktur", items: ["VPS Linux", "Nginx", "PM2", "Cloudflare R2", "GitHub Actions", "Jaringan", "CCTV/NVR"] },
  { name: "Integrasi" },
  { name: "Praktik", items: ["Analisis kebutuhan", "UML & ERD", "Black-box testing & UAT", "SOP & dokumentasi", "Kepemimpinan tim"] },
];

export const educationId = [
  {
    degree: "Sarjana Teknologi Informasi (S.Kom.)",
    detail: "IPK 3,83 / 4,00, diselesaikan sambil bekerja full-time. Skripsi (nilai A): arsitektur headless e-commerce dengan MedusaJS untuk transaksi B2B2C.",
  },
  {
    degree: "Teknik Komputer dan Jaringan (TKJ)",
    detail: "Sekolah menengah kejuruan: perangkat keras komputer, jaringan, dan sistem operasi.",
  },
];

export const certificationsId = [
  { name: "Sertifikat Kompetensi BNSP: Intermediate Network Administrator · LSP UBSI" },
  { name: "TOEFL Prediction Test, 640 · UBSI Language Institute" },
  {},
  {},
  {},
  {},
  { name: "Programming Essentials in Python (kursus) · Cisco Networking Academy" },
];

export const awardsId = [{ name: "Juara 2, Teknologi Tepat Guna (perorangan), Lomba Karya Ilmiah Remaja DKI Jakarta" }];

export const languagesId = [
  { level: "Bahasa ibu" },
  { name: "Bahasa Inggris", level: "TOEFL Prediction 640 (Mar 2026); membaca dan menulis teknis setiap hari" },
];

export const publicationsId = [
  // The titles are Indonesian already; ResumeContent shows them in place of `english`.
  { authors: "Penulis tunggal" },
  { authors: "Penulis pertama, tim empat orang" },
];
