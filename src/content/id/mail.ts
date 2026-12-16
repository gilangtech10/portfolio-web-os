// Indonesian for mail.ts, in the same order. `label` stays English: Mail groups by it.
import type { DeepPartial } from "@/lib/i18n";
import type { MailMessage } from "../types";

const name = "Gilang";

export const inboxId: DeepPartial<MailMessage>[] = [
  {
    subject: "Selamat datang di desktop saya 👋",
    preview: "Terima kasih sudah mampir. Begini cara berkeliling…",
    date: "Hari ini",
    body: [
      "Halo,",
      "Terima kasih sudah mampir! Portofolio ini bekerja seperti komputer kecil: klik dua kali ikon di desktop, buka app dari Dock, seret jendela, dan tekan ⌘K (atau Ctrl K) untuk mencari apa saja.",
      "Kalau waktu Anda terbatas, mulai dari Proyek untuk studi kasus atau CV. Kalau lebih suka command line, buka Terminal dan ketik `help`.",
      "Saat Anda siap berbincang, klik Tulis: formulirnya langsung terkirim ke inbox saya.",
      name,
    ],
    onPhone: {
      subject: "Selamat datang di ponsel saya 👋",
      body: [
        "Halo,",
        "Terima kasih sudah mampir! Portofolio ini bekerja seperti ponsel: usap ke atas dari bawah untuk ke layar utama, geser antarhalaman, tekan lama ikon untuk pintasan, dan tarik ke bawah untuk mencari apa saja.",
        "Kalau waktu Anda terbatas, mulai dari Proyek untuk studi kasus atau CV. Di komputer, tampilannya berubah menjadi desktop dengan jendela yang bisa diseret.",
        "Saat Anda siap berbincang, ketuk tombol di bawah.",
        name,
      ],
    },
    cta: { label: "Tulis pesan" },
  },
  {
    subject: "Yang sedang saya kerjakan",
    preview: "Platform commerce B2B2C di iTECH dan ERP untuk perusahaan logistik.",
    date: "Disematkan",
    body: [
      "Di iTECH saya membangun platform commerce B2B2C: storefront pelanggan, dashboard admin, app sales, dan app pengiriman, semuanya progressive web app di atas MedusaJS dan Next.js. Saat ini berjalan di staging.",
      "Sebagai freelancer saya membangun ERP operasional untuk PT Julindo, perusahaan transportasi dan logistik: pesanan, dispatch, app driver dengan inspeksi sebelum jalan dan bukti pengiriman, serta pelacakan armada GPS. Sudah ada environment staging dan modul baru masih dikerjakan.",
      "Keduanya sistem perusahaan, jadi source code-nya tetap privat. Studi kasusnya menjelaskan apa yang saya bangun dan bagaimana.",
    ],
    cta: { label: "Lihat proyek" },
  },
  {
    subject: "CV",
    preview: "CV lengkap tinggal satu klik dan rapi saat dicetak ke PDF.",
    date: "Disematkan",
    body: [
      "Mencari versi resminya? CV saya memuat pengalaman, keahlian, pendidikan, dan publikasi, dan rapi saat dicetak ke PDF.",
      "Referensi tersedia atas permintaan.",
    ],
    cta: { label: "Buka CV" },
  },
];
