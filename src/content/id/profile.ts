// Indonesian for profile.ts: only what is said differently. Same facts, translated, nothing added.
import type { DeepPartial } from "@/lib/i18n";
import type { Profile } from "../profile";

export const profileId: DeepPartial<Profile> = {
  headline: "Saya membangun aplikasi web dan sistem bisnis yang menyelesaikan masalah operasional nyata.",
  shortBio:
    "Full-stack developer di Jakarta. Saya membangun platform commerce, alur kerja ERP, dan infrastruktur tempat semuanya berjalan, dari skema database sampai deployment di Linux.",
  bio: [
    "Saya Gilang, full-stack developer yang tinggal di Jakarta. Saya mulai pada 2020 sebagai teknisi komputer, lalu pindah ke technical product dan IT di PT Inovasi Teknologi Cemerlang (iTECH), dan kemudian memimpin divisi IT-nya, tim sekitar enam orang di administrasi marketplace, layanan pelanggan, dan layanan teknis, sebelum beralih ke full-stack development pada 2026.",
    "Saat ini saya membangun platform commerce B2B2C milik iTECH: empat progressive web app untuk pelanggan, admin, sales, dan pengiriman di atas MedusaJS dan Next.js, dengan harga dealer, registrasi garansi digital, serta integrasi dengan Midtrans, Biteship, dan ERP yang sudah dipakai perusahaan. Saat ini platform tersebut berjalan di staging. Di samping itu saya membangun sistem bisnis untuk klien, termasuk ERP operasional untuk PT Julindo, perusahaan transportasi dan logistik.",
    "Bertahun-tahun di meja garansi dan jaringan kantor mengajari saya untuk mulai dari cara orang benar-benar bekerja. Saya bergelar Sarjana Teknologi Informasi dari Universitas Bina Sarana Informatika dan telah menerbitkan dua makalah, tentang headless commerce dan kriptografi client-side.",
  ],
  availability: "Terbuka untuk peluang baru",
  availabilityDetail: "Saat ini full-time di iTECH, terbuka untuk diskusi soal peran baru",
  stats: [{ label: "Tahun di bidang IT" }, { label: "PWA di platform iTECH" }, { label: "Makalah terbit" }, { value: "3,83", label: "IPK, S.Kom." }],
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
  funFacts: [
    { label: "Commit di platform iTECH sejak Agu 2026" },
    { label: "Orang yang dipimpin sebagai Kepala IT" },
    { label: "Skenario black-box test lulus (skripsi)" },
    { value: "86,3%", label: "Skor UAT dari 50 responden (skripsi)" },
  ],
};
