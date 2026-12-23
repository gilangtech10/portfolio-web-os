// Indonesian for mail.ts, in the same order. `label` stays English: Mail groups by it.
import type { DeepPartial } from "@/lib/i18n";
import type { MailMessage } from "../types";

const name = "Gilang";

export const inboxId: DeepPartial<MailMessage>[] = [
  {
    subject: "Selamat datang di portofolio saya",
    preview: "Gambaran isi situs serta letak CV dan studi kasus.",
    date: "Hari ini",
    body: [
      "Halo,",
      "Terima kasih telah mengunjungi portofolio saya. CV dan studi kasus proyek tersedia di desktop dan di Dock. Untuk mencari di seluruh situs, tekan ⌘K atau Ctrl K.",
      "Proyek menjelaskan sistem yang saya kembangkan beserta peran saya di setiap proyek. CV memuat pengalaman kerja, keahlian, dan pendidikan, serta tersedia dalam versi PDF.",
      "Untuk membahas peluang kerja atau proyek, silakan gunakan tombol di bawah. Pesan akan dikirim ke email saya.",
      name,
    ],
    onPhone: {
      subject: "Selamat datang di portofolio saya",
      body: [
        "Halo,",
        "Terima kasih telah mengunjungi portofolio saya. CV dan studi kasus proyek tersedia di layar Home. Swipe ke atas dari bawah layar untuk kembali ke Home, atau tarik ke bawah untuk mencari di seluruh situs.",
        "Proyek menjelaskan sistem yang saya kembangkan beserta peran saya di setiap proyek. CV memuat pengalaman kerja, keahlian, dan pendidikan, serta tersedia dalam versi PDF.",
        "Untuk membahas peluang kerja atau proyek, silakan ketuk tombol di bawah. Pesan akan dikirim ke email saya.",
        name,
      ],
    },
    cta: { label: "Tulis pesan" },
  },
  {
    subject: "Proyek saat ini",
    preview: "Platform commerce B2B2C untuk iTECH dan ERP operasional untuk PT Julindo.",
    date: "Disematkan",
    body: [
      "Di iTECH saya mengembangkan platform commerce B2B2C dengan MedusaJS dan Next.js. Platform ini terdiri dari storefront pelanggan, dashboard admin, aplikasi sales, dan aplikasi pengiriman, dan saat ini berjalan di staging.",
      "Sebagai freelancer saya mengembangkan ERP operasional untuk PT Julindo, perusahaan transportasi dan logistik. Sistem ini mencakup pesanan, dispatch, perjalanan driver dengan inspeksi kendaraan dan bukti pengiriman, serta pelacakan armada dengan GPS. Modul inti berjalan di staging dan modul lainnya masih dikembangkan.",
      "Kedua sistem merupakan milik perusahaan sehingga source code tidak dipublikasikan. Studi kasus menjelaskan ruang lingkup, tanggung jawab saya, dan hasilnya.",
    ],
    cta: { label: "Lihat proyek" },
  },
  {
    subject: "CV",
    preview: "Pengalaman kerja, keahlian, pendidikan, dan publikasi, tersedia dalam PDF.",
    date: "Disematkan",
    body: [
      "CV saya memuat pengalaman kerja, keahlian, pendidikan, sertifikasi, dan publikasi. CV dapat dibaca di situs ini atau di-download dalam PDF dua halaman.",
      "Referensi dapat diberikan jika diperlukan.",
    ],
    cta: { label: "Buka CV" },
  },
];
