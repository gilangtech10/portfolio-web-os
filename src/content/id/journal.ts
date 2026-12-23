// Indonesian for journal.ts, by slug: only what is said differently. Blocks and list items follow the English
// order one by one, so keep both in step. Same facts and numbers.
import type { DeepPartial } from "@/lib/i18n";
import type { Article } from "../types";

export const articlesId: Record<string, DeepPartial<Article>> = {
  "shipping-api-stopped-answering": {
    title: "Menangani perubahan pada API pengiriman pihak ketiga",
    excerpt: "Pada Desember 2026, pembuatan pengiriman Biteship dari dashboard admin iTECH gagal untuk setiap pesanan. Artikel ini menjelaskan penyebab dan solusinya.",
    category: "Integrasi",
    readTime: "3 menit baca",
    tags: ["Biteship", "MedusaJS", "API pihak ketiga"],
    blocks: [
      { text: "Di platform commerce iTECH, admin membuat pengiriman melalui Biteship. Pada Desember 2026 setiap percobaan mulai gagal dengan error yang sama: `Biteship 40301004: This endpoint is not available for API key authentication`. Tidak ada perubahan pada kode platform." },
      { text: "Penyebab" },
      { text: "Sebelum membuat draft order baru untuk sebuah fulfillment, backend mencari draft yang tersisa dengan `GET /v1/draft_orders?reference_id=…`. Dengan cara ini, draft dari percobaan sebelumnya yang belum selesai dapat digunakan kembali. Biteship tidak lagi mengizinkan pencarian tersebut dengan autentikasi API key. Saya menguji operasi lainnya di sandbox dan memastikan bahwa membuat, membaca, mengonfirmasi, dan menghapus draft masih didukung." },
      { text: "Solusi" },
      {
        items: [
          "**Menghapus pencarian.** Setiap fulfillment kini membuat draft sendiri.",
          "**Menghapus draft yang gagal.** Jika draft tidak dapat dikonfirmasi, misalnya karena tidak ada driver instan yang tersedia, draft langsung dihapus. Percobaan berikutnya tidak lagi ditolak dengan `Reference ID already taken`.",
          "**Menampilkan pesan error yang jelas.** Jika percobaan ulang tetap ditolak, pesan mengarahkan admin ke dashboard Biteship.",
        ],
      },
      { title: "Pelajaran", text: "Setiap pemanggilan API tambahan menciptakan ketergantungan pada penyedianya. Menghapus draft yang gagal secara langsung membutuhkan lebih sedikit pemanggilan daripada mencari draft lama sebelum setiap pengiriman." },
      { text: "Platform masih berada di staging, sehingga masalah ini diselesaikan sebelum berdampak pada pelanggan. Perubahannya dirilis pada versi 0.231.1." },
    ],
  },
  "safety-gates-trucking-erp": {
    title: "Merancang pemeriksaan keselamatan keberangkatan untuk ERP logistik",
    excerpt: "Cara ERP Julindo memeriksa kendaraan, driver, dokumen, dan uang jalan sebelum truk diizinkan berangkat.",
    category: "Sistem bisnis",
    readTime: "5 menit baca",
    tags: ["ERP", "Perancangan alur kerja", "RBAC"],
    blocks: [
      { text: "PT Julindo mengangkut muatan cair, padat, dan ISO Tank untuk pelanggan bisnis. Sebelum ada ERP, staf menginput setiap pesanan tiga kali: di sistem transportasi, laporan pengiriman Excel, dan software akuntansi. Laporan monitoring harian dan rute disusun manual dari data yang sama." },
      { text: "Prinsip perancangan" },
      {
        items: [
          "**Input data satu kali.** Data pesanan dan perjalanan dimasukkan sekali dan digunakan oleh semua divisi.",
          "**Laporan otomatis.** Laporan pengiriman dan rute dihasilkan dari langkah yang dicatat driver.",
          "**Pemeriksaan keselamatan.** Truk dan driver tidak dapat berangkat sebelum semua syarat terpenuhi.",
          "**Akses melalui ponsel.** Driver menggunakan website mobile yang tidak perlu di-install dan harus tetap berfungsi saat sinyal lemah.",
          "**Pengembangan bertahap.** Setiap tahap harus dapat digunakan sebelum tahap berikutnya dimulai.",
          "**Kompatibel dengan software yang ada.** Perusahaan tetap menggunakan software akuntansinya, dan ERP mengekspor data ke sana.",
        ],
      },
      { text: "Syarat sebelum berangkat" },
      { text: "Tombol Berangkat hanya aktif jika semua syarat berikut terpenuhi:" },
      {
        items: [
          "Driver telah menerima penugasan.",
          "Inspeksi kendaraan sebelum berangkat (P2H) hari ini untuk truk dan driver tersebut lulus, tanpa temuan terbuka yang menahan truk.",
          "Deklarasi kesehatan hari ini telah diisi.",
          "Uang jalan telah dibayarkan.",
          "Dokumen kendaraan dan driver masih berlaku.",
          "Odometer awal telah dicatat.",
        ],
      },
      { text: "Pihak yang berwenang dapat memberikan pengecualian tertulis untuk sebagian syarat, dan pengecualian untuk dokumen yang kedaluwarsa dicatat dalam audit trail. Tidak ada pengecualian untuk uang jalan." },
      { text: "Uang jalan" },
      { text: "Uang jalan dihitung dari tarif rute saat perjalanan dibuat. Bagian Keuangan menyetujuinya, dan nominal di atas batas tertentu memerlukan persetujuan manajer. Uang jalan diserahkan menggunakan kode enam digit di ponsel driver, yang menghubungkan pembayaran dengan perjalanan dan driver yang tepat. Pertanggungjawaban dengan struk tol dan BBM direncanakan pada tahap berikutnya." },
      { text: "Role pengguna" },
      { text: "Sebagian karyawan menangani lebih dari satu fungsi. Karena itu setiap role berisi hak akses per modul: view, create, edit, delete, dan approve. Satu orang dapat memiliki beberapa role, dan manajer dibedakan dari staf melalui kewenangan persetujuan." },
      { title: "Status saat ini", text: "Operasional inti berjalan di staging. Modul keuangan, penagihan, penggajian, dan bengkel direncanakan pada tahap berikutnya." },
    ],
  },
  "headless-commerce-thesis": {
    title: "Ringkasan skripsi: headless commerce untuk transaksi B2B2C",
    excerpt: "Ringkasan skripsi saya, yang mengembangkan platform commerce B2B2C untuk iTECH dengan MedusaJS dan mengujinya bersama 50 responden internal.",
    category: "Riset",
    readTime: "6 menit baca",
    tags: ["MedusaJS", "Riset", "Pengujian"],
    blocks: [
      { text: "iTECH melayani pelanggan ritel melalui marketplace, dan reseller melalui pesanan manual dengan harga negosiasi. Dalam skripsi ini saya merancang dan mengembangkan platform headless commerce yang melayani keduanya dalam satu sistem, lalu mempublikasikannya di *Integrative Perspectives of Social and Science Journal* (IPSSJ)." },
      { text: "Pengembangan sistem" },
      { text: "Versi penelitian menggunakan MedusaJS v2 sebagai commerce core dengan storefront Next.js, PostgreSQL, Redis, dan Meilisearch untuk pencarian, Midtrans Snap untuk pembayaran, RajaOngkir untuk tarif pengiriman, dan Cloudflare R2 untuk file. Sistem berjalan di VPS Ubuntu di balik Cloudflare Tunnel dengan PM2." },
      { text: "Saya menggunakan metode Waterfall dengan use case, activity, sequence, dan deployment diagram serta ERD. Analisis menghasilkan 23 kebutuhan fungsional: 9 untuk pelanggan B2C, 6 untuk reseller, 7 untuk administrator, dan 1 kebutuhan bersama." },
      { text: "Pengujian" },
      { text: "Black-box testing mencakup 28 skenario, mulai dari registrasi dan checkout hingga voucher, pemesanan B2B, dan tugas admin. Seluruh 28 skenario dinyatakan valid. Setelah itu, 50 responden internal menggunakan sistem sesuai peran yang ditentukan dan mengisi kuesioner:" },
      { items: ["**B2C**, 24 responden: 88,0%", "**Reseller (B2B)**, 13 responden: 86,7%", "**Administrator**, 13 responden: 84,2%", "**Keseluruhan**: 86,3%, rata-rata ketiga kelompok tanpa pembobotan"] },
      { text: "Batasan" },
      {
        items: [
          "Responden adalah staf perusahaan yang mensimulasikan setiap peran. Pelanggan sebenarnya belum dilibatkan.",
          "Penelitian mencakup satu perusahaan, satu katalog, dan satu deployment.",
          "Hasil pengujian berlaku untuk 28 skenario yang ditulis. Code coverage dan keamanan tidak diukur.",
          "Skor keseluruhan memberi bobot yang sama pada ketiga kelompok, meskipun jumlah respondennya berbeda.",
        ],
      },
      { text: "Pengembangan lanjutan" },
      { text: "Versi skripsi menjadi dasar platform commerce iTECH. Platform kini terdiri dari empat aplikasi (storefront, admin, sales, dan pengiriman), menggunakan Biteship untuk pengiriman, serta mencakup harga dealer, registrasi garansi digital, dan pembaruan real-time. Saat ini platform berjalan di staging." },
    ],
  },
};
