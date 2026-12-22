// Indonesian for profile.ts: only what is said differently. Same facts, translated, nothing added.
import type { DeepPartial } from "@/lib/i18n";
import type { Profile } from "../profile";

export const profileId: DeepPartial<Profile> = {
  headline: "Saya membangun aplikasi web dan sistem bisnis yang menyelesaikan masalah operasional nyata.",
  shortBio:
    "Full-stack developer di Jakarta. Saya membangun platform commerce, alur kerja ERP, dan infrastruktur tempat semuanya berjalan, dari skema database sampai deployment di Linux.",
  bio: [
    "Saya full-stack developer di Jakarta. Saya membangun platform commerce PT Inovasi Teknologi Cemerlang (iTECH) yang kini di staging, dan sebagai freelancer membangun ERP operasional untuk PT Julindo, perusahaan transportasi dan logistik.",
    "Sebelumnya saya enam tahun di bidang IT, dari memperbaiki komputer sampai memimpin divisi berisi sekitar enam orang. Meja garansi dan jaringan kantor mengajari saya untuk mulai dari cara orang benar-benar bekerja, dan sampai sekarang begitulah saya memulai sebuah proyek.",
  ],
  /** Printed from /resume/id. */
  resumePdf: "/CV-Gilang-Ramadhan.pdf",
  availability: "Terbuka untuk kerja & freelance",
  availabilityDetail: "Saat ini full-time di iTECH, terbuka untuk peran baru dan proyek freelance",
  stats: [{ label: "Tahun di bidang IT" }, { label: "Orang dipimpin sebagai Kepala IT" }, { label: "Makalah terbit" }, { value: "3,83", label: "IPK, S.Kom." }],
  path: [
    { role: "Teknisi Komputer", body: "Memperbaiki desktop dan laptop di toko servis." },
    { body: "Menangani klaim garansi, retur, dan layanan teknis." },
    { role: "Kepala Divisi IT", body: "Memimpin sekitar enam orang di marketplace, layanan pelanggan, dan layanan teknis." },
    { period: "2026 – sekarang", body: "Membangun platform commerce perusahaan, empat app web di atas satu backend." },
  ],
  principles: [
    {
      title: "Mulai dari alur kerja nyata",
      body: "Meja garansi, dispatcher, dan driver sudah punya cara kerja sendiri. Saya memetakannya dulu sebelum merancang satu tabel pun.",
    },
    {
      title: "Jujur soal statusnya",
      body: "Prototipe, staging, dan production itu berbeda. Saya memberi label dengan jujur dan tidak mengklaim angka yang belum saya ukur.",
    },
    {
      title: "Pegang seluruh jalurnya",
      body: "Skema, API, antarmuka, server Linux tempatnya berjalan, dan perbaikan setelahnya. Lebih sedikit serah terima, lebih sedikit kejutan.",
    },
  ],
  now: [
    { label: "Pekerjaan utama", value: "Platform commerce B2B2C iTECH, di staging" },
    { label: "Freelance", value: "ERP untuk PT Julindo (staging) dan demo app perjalanan untuk Relax Travel" },
    { label: "Mendesain", value: "UI/UX untuk app pemesanan restoran" },
    { label: "Berdomisili", value: "Jakarta, Indonesia (GMT+7)" },
  ],
};
