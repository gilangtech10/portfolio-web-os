// Indonesian for profile.ts: only what is said differently. Same facts, translated, nothing added.
import type { DeepPartial } from "@/lib/i18n";
import type { Profile } from "../profile";

export const profileId: DeepPartial<Profile> = {
  headline: "Saya mengembangkan aplikasi web dan sistem bisnis untuk commerce, logistik, dan operasional perusahaan.",
  shortBio:
    "Full-stack developer di Jakarta dengan pengalaman lebih dari enam tahun di bidang IT. Saya mengembangkan platform e-commerce dan sistem ERP, serta mengelola server Linux yang menjalankannya.",
  bio: [
    "Saya adalah full-stack developer yang berdomisili di Jakarta. Di PT Inovasi Teknologi Cemerlang (iTECH), saya mengembangkan platform commerce perusahaan yang saat ini berada di tahap staging. Sebagai freelancer, saya membangun ERP operasional untuk PT Julindo, perusahaan transportasi dan logistik.",
    "Saya bekerja di bidang IT sejak 2020, berawal sebagai teknisi komputer hingga menjabat Kepala Divisi IT yang memimpin sekitar enam orang. Pengalaman menangani klaim garansi, retur produk, dan infrastruktur kantor memberi saya pemahaman praktis tentang operasional bisnis sehari-hari, yang saya terapkan saat merancang software.",
  ],
  /** Printed from /resume/id. */
  resumePdf: "/CV-Gilang-Ramadhan.pdf",
  availability: "Terbuka untuk kerja & freelance",
  availabilityDetail: "Saat ini bekerja penuh waktu di iTECH, terbuka untuk posisi baru dan proyek freelance",
  stats: [{ label: "Tahun di bidang IT" }, { label: "Anggota tim yang dipimpin sebagai Kepala IT" }, { label: "Publikasi ilmiah" }, { value: "3,83", label: "IPK dari 4,00, S.Kom." }],
  path: [
    { role: "Teknisi Komputer", body: "Mendiagnosis dan memperbaiki desktop dan laptop." },
    { body: "Menangani diagnosis produk, klaim garansi, dan retur." },
    { role: "Kepala Divisi IT", body: "Memimpin sekitar enam orang di layanan teknis, layanan pelanggan, dan administrasi marketplace." },
    { period: "2026 – sekarang", body: "Mengembangkan platform commerce perusahaan: empat aplikasi web dengan satu backend." },
  ],
  principles: [
    {
      title: "Memahami alur kerja terlebih dahulu",
      body: "Sebelum merancang sistem, saya mempelajari cara kerja penggunanya saat ini, mulai dari bagian garansi hingga dispatcher dan driver.",
    },
    {
      title: "Melaporkan progres secara akurat",
      body: "Saya menyampaikan dengan jelas apakah sistem masih prototipe, di staging, atau sudah di production, dan hanya mencantumkan angka yang telah diukur.",
    },
    {
      title: "Bertanggung jawab hingga pemeliharaan",
      body: "Saya menangani database, API, antarmuka, deployment server, hingga perbaikan setelahnya, sehingga klien cukup berkomunikasi dengan satu orang.",
    },
  ],
  now: [
    { label: "Pekerjaan utama", value: "Platform commerce B2B2C iTECH, tahap staging" },
    { label: "Freelance", value: "ERP operasional untuk PT Julindo (staging) dan demo aplikasi pemesanan untuk Relax Travel" },
    { label: "Desain", value: "Desain UI/UX untuk aplikasi pemesanan restoran" },
    { label: "Berdomisili", value: "Jakarta, Indonesia (GMT+7)" },
  ],
};
