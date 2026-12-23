// Indonesian for projects.ts, by slug: only what is said differently. Lists follow the English order
// item by item. Same facts, same rules: honest status, no invented numbers. `status` stays in English
// as data (see statusLabel in projects.ts).
import type { DeepPartial } from "@/lib/i18n";
import type { Project } from "../types";

export const projectsId: Record<string, DeepPartial<Project>> = {
  "itech-commerce": {
    tagline: "Platform commerce B2B2C dengan empat aplikasi web terintegrasi",
    summary:
      "Platform commerce untuk PT Inovasi Teknologi Cemerlang (iTECH), perusahaan aksesori komputer yang melayani pelanggan ritel dan reseller. Platform ini terdiri dari storefront, dashboard admin, aplikasi sales, dan aplikasi pengiriman yang terhubung dengan ERP perusahaan. Proyek ini berawal dari skripsi saya dan kini berjalan di staging.",
    client: "PT Inovasi Teknologi Cemerlang (tempat bekerja saat ini)",
    duration: "Masih berjalan",
    team: "Developer tunggal",
    links: { liveLabel: "Storefront staging" },
    confidential: "Source code merupakan milik perusahaan dan tidak dipublikasikan.",
    brief: {
      overview: "Sebelumnya iTECH melayani pelanggan ritel melalui marketplace dan memproses pesanan reseller secara manual, sehingga data harga, pesanan, dan pelanggan tersebar di beberapa alat. Platform ini menjadi kanal penjualan milik perusahaan, dengan harga yang disesuaikan untuk pelanggan ritel dan setiap dealer.",
      did: [
        "Mengembangkan empat aplikasi web dengan satu backend: storefront pelanggan, dashboard admin, aplikasi sales, dan aplikasi pengiriman.",
        "Menerapkan sistem harga untuk tiga segmen pelanggan, termasuk harga negosiasi, cashback, dan promosi.",
        "Mengembangkan registrasi garansi dengan pemindaian nomor seri melalui kamera ponsel untuk beberapa produk sekaligus, menggantikan input manual per produk.",
        "Mengintegrasikan platform dengan ERP perusahaan, Midtrans untuk pembayaran, dan Biteship untuk pengiriman.",
        "Mengonfigurasi server Linux untuk environment staging dan pemeriksaan kode otomatis di GitHub CI.",
      ],
      result: "Platform berjalan di staging dengan data produk asli dan belum diluncurkan. Versi skripsinya lulus seluruh 28 skenario pengujian dan memperoleh skor 86,3% pada user acceptance testing dengan 50 responden internal.",
    },
    metrics: [
      { label: "Aplikasi web dengan satu backend" },
      { label: "Segmen pelanggan dengan harga berbeda" },
      { value: "86,3%", label: "Skor user acceptance (versi skripsi)" },
      { label: "Skenario pengujian lulus (versi skripsi)" },
    ],
    architecture: [
      { layer: "Aplikasi", items: ["Storefront pelanggan", "Dashboard admin", "Aplikasi sales", "Aplikasi pengiriman"] },
      { layer: "Commerce core", items: ["Modul MedusaJS", "REST API", "Akses berbasis role"] },
      { layer: "Data", items: ["PostgreSQL", "Redis", "Centrifugo (real-time)", "Cloudflare R2 (file)"] },
      { layer: "Integrasi", items: ["ERP desktop Java", "Data produk Ginee", "Midtrans, Biteship", "Resend, login Google"] },
    ],
    sections: [
      {
        heading: "Latar belakang",
        body: "Pelanggan ritel membeli melalui marketplace, sedangkan reseller memesan dan menegosiasikan harga secara manual. Perusahaan bergantung pada kanal pihak ketiga, sementara data harga, pelacakan pesanan, dan pelanggan disimpan di alat yang berbeda. Proyek ini bertujuan menyediakan satu kanal commerce milik perusahaan untuk pelanggan ritel dan dealer.",
      },
      {
        heading: "Harga per segmen pelanggan",
        body: "Pelanggan dibagi menjadi B2C, Dealer, dan Master Dealer. Platform mendukung harga per segmen, harga negosiasi untuk pelanggan tertentu, level dealer, dan cashback Master Dealer, serta promosi, flash sale, bundling, hadiah gratis, dan pre-order. Semua aturan diproses di backend sehingga setiap aplikasi menampilkan harga yang sama untuk pelanggan yang sama.",
      },
      {
        heading: "Registrasi garansi digital",
        body: "Halaman garansi sebelumnya memerlukan satu input manual untuk setiap produk. Alur yang baru memindai nomor seri dengan kamera ponsel, mendaftarkan beberapa produk dalam satu pengajuan, dan memeriksa apakah nomor seri sudah terdaftar. Keluhan juga ditangani di dalam platform, termasuk penukaran produk setelah gudang memeriksa barang yang dikembalikan.",
      },
      {
        heading: "Aplikasi sales dan pengiriman",
        body: "Aplikasi sales mencakup target, komisi, KPI, kunjungan toko dengan foto, pengajuan toko, kode referral, dan rekomendasi produk yang dikirim ke keranjang pelanggan. Aplikasi pengiriman mencatat foto sebelum pengiriman dan saat serah terima, bukti pengiriman, chat pelanggan, dan lokasi. Ongkos kirim pesanan B2C dihitung berdasarkan area.",
      },
      {
        heading: "Status saat ini",
        body: "Platform berjalan di staging pada VPS Linux dengan Nginx, PM2, dan Cloudflare R2. Platform menggunakan data produk asli, akun pelanggan uji coba, serta layanan pembayaran dan pengiriman sandbox. Data penjualan dan penggunaan akan tersedia setelah peluncuran.",
      },
    ],
    challenges: [
      {
        title: "Integrasi dengan ERP perusahaan",
        body: "ERP desktop berbasis Java milik perusahaan sudah mengelola pesanan dan garansi dari kanal marketplace. Saya mengembangkan API garansi dan pesanan di antara kedua sistem, sehingga ERP tetap menjadi sumber data utama selama kanal web diperkenalkan.",
      },
      {
        title: "Konsistensi harga di empat aplikasi",
        body: "Harga segmen, harga negosiasi, cashback, dan promosi dapat berlaku pada pesanan yang sama. Perhitungannya saya tempatkan di backend, tidak diulang di setiap aplikasi, agar keempat aplikasi tidak menampilkan harga yang berbeda.",
      },
      {
        title: "Perubahan API pihak ketiga",
        body: "Pada Desember 2026 Biteship tidak lagi menerima API key untuk pencarian draft order yang digunakan dalam alur pengiriman. Saya mengubah proses pembuatan pengiriman dan menambahkan penghapusan otomatis untuk draft yang gagal, sehingga percobaan berikutnya tidak ditolak karena reference ID yang sama.",
      },
    ],
  },
  "julindo-erp": {
    tagline: "ERP logistik untuk pesanan, dispatch, perjalanan driver, dan pelacakan GPS",
    summary:
      "ERP operasional untuk PT Julindo, perusahaan yang mengangkut muatan cair, padat, dan ISO Tank bagi pelanggan bisnis. Sebelumnya setiap pesanan harus diinput di tiga tempat dan laporan harian disusun manual di Excel. Dalam sistem ini, pesanan diinput satu kali dan datanya digunakan untuk dispatch, perjalanan driver, pemeriksaan keselamatan, uang jalan, dan laporan.",
    category: "Sistem bisnis",
    client: "PT Julindo (transportasi dan logistik, Serang, Banten)",
    duration: "Juni hingga sekarang",
    team: "Developer tunggal",
    confidential: "Source code dan environment staging merupakan milik klien dan tidak dipublikasikan.",
    brief: {
      overview: "PT Julindo mengangkut muatan cair, padat, dan ISO Tank untuk pelanggan bisnis. Sebelumnya staf menginput setiap pesanan di tiga tempat dan menyusun laporan harian secara manual. ERP ini mencatat pesanan satu kali dan menggunakan data yang sama mulai dari dispatch hingga pelaporan.",
      did: [
        "Mendokumentasikan alur kerja perusahaan dalam product requirements document (PRD) dan mengembangkan sistem secara bertahap berdasarkan dokumen tersebut.",
        "Mengembangkan proses dari pesanan pelanggan hingga dispatch, perjalanan driver, dan bukti pengiriman.",
        "Mengembangkan halaman mobile untuk driver: penugasan, inspeksi kendaraan, deklarasi kesehatan, dan progres perjalanan.",
        "Merancang pemeriksaan keselamatan yang menahan keberangkatan sampai inspeksi, dokumen, dan uang jalan lengkap.",
        "Merancang hak akses dan kewenangan persetujuan untuk delapan role pengguna.",
      ],
      result: "Modul operasional inti berjalan di staging dengan data contoh. Modul keuangan, penagihan, penggajian, dan bengkel dikembangkan secara bertahap.",
    },
    metrics: [
      { label: "Role pengguna dengan hak akses terpisah" },
      { label: "Laporan yang dihasilkan dari data perjalanan" },
      { label: "Tahap pengembangan dalam rencana" },
      { label: "Syarat yang diperiksa sebelum berangkat" },
    ],
    architecture: [
      { layer: "Pengguna", items: ["Staf operasional", "Driver (web mobile)", "Portal pelanggan", "Keuangan dan HSE"] },
      { layer: "Aplikasi", items: ["Next.js 16, React 19", "Better Auth", "Permission matrix"] },
      { layer: "Data", items: ["PostgreSQL + Prisma", "Cloudflare R2 (foto)", "Ekspor Excel"] },
      { layer: "Real-time", items: ["API armada SeeGPS", "Notifikasi", "Chat"] },
    ],
    sections: [
      {
        heading: "Latar belakang",
        body: "Staf marketing menginput setiap pesanan di sistem transportasi, laporan pengiriman Excel, dan software akuntansi. Laporan monitoring harian dan rute disusun manual dari data yang sama. Uang jalan dan kas kecil dicatat di spreadsheet terpisah, dan HR memeriksa catatan tersebut secara manual sebelum penggajian.",
      },
      {
        heading: "Proses dari pesanan hingga pengiriman",
        body: "Pelanggan atau operator membuat pesanan, lalu operator menentukan truk, driver, dan uang jalan. Driver menjalankan seluruh tahapan melalui ponsel: menerima tugas, inspeksi kendaraan sebelum berangkat (P2H), deklarasi kesehatan, pencatatan odometer, pemuatan barang, dan bukti pengiriman. Pelanggan dapat memantau linimasa perjalanan, foto, peta, dan chat. Laporan dihasilkan dari data yang tercatat di setiap tahap.",
      },
      {
        heading: "Pemeriksaan keselamatan sebelum berangkat",
        body: "Perjalanan hanya dapat dimulai setelah driver menerima tugas, kendaraan lulus inspeksi pada hari tersebut, deklarasi kesehatan terisi, uang jalan dibayarkan, serta dokumen kendaraan dan driver masih berlaku. Pihak yang berwenang dapat memberikan pengecualian tertulis untuk sebagian syarat, kecuali uang jalan.",
      },
      {
        heading: "Pengendalian uang jalan",
        body: "Uang jalan dihitung dari tarif rute, disetujui oleh bagian Keuangan, dan diserahkan menggunakan kode enam digit dari ponsel driver. Pertanggungjawaban dengan struk tol dan BBM direncanakan pada tahap berikutnya. Perusahaan tetap menggunakan software akuntansinya, dan ERP dirancang untuk mengekspor data ke sana.",
      },
      {
        heading: "Status saat ini",
        body: "Versi pertama, yang dikembangkan pada Juni hingga September 2026, digunakan untuk memvalidasi alur kerja. Sistem kini dibangun ulang secara bertahap berdasarkan PRD tertulis. Operasional inti berjalan di staging, dilanjutkan dengan modul keuangan, penagihan, penggajian, dan bengkel.",
      },
    ],
    challenges: [
      {
        title: "Hak akses untuk delapan role",
        body: "Sebagian karyawan menangani lebih dari satu fungsi. Karena itu setiap role berisi hak akses per modul (view, create, edit, delete, approve), dan satu pengguna dapat memiliki beberapa role. Manajer dan staf dibedakan melalui kewenangan persetujuan sehingga jumlah role tetap sedikit.",
      },
      {
        title: "Data GPS kendaraan",
        body: "Penyedia GPS mengidentifikasi posisi berdasarkan IMEI perangkat dan mencatat waktu dalam UTC. Saya memasangkan setiap perangkat dengan truknya dan mengonversi waktunya sebelum data digunakan untuk peta dan riwayat perjalanan.",
      },
      {
        title: "Pembangunan ulang versi pertama",
        body: "Versi pertama berfungsi, tetapi sebagian dibuat berdasarkan asumsi awal tentang alur kerja. Saya menulis dokumen kebutuhan terlebih dahulu, lalu membangun ulang sistem secara bertahap agar setiap tahap dapat digunakan sebelum tahap berikutnya dimulai.",
      },
    ],
  },
  "relax-travel": {
    tagline: "Desain UI/UX dan demo frontend aplikasi pemesanan untuk agen perjalanan",
    summary:
      "Desain brand, desain antarmuka, dan demo frontend untuk agen perjalanan. Aplikasi yang sama tampil sebagai aplikasi mobile di ponsel dan sebagai website lengkap di desktop. Demo ini menggunakan data contoh dan tidak memproses pemesanan atau pembayaran sungguhan.",
    client: "Relax Travel (agen perjalanan)",
    links: { liveLabel: "Demo" },
    role: "Desainer UI/UX & frontend developer",
    duration: "Desember",
    team: "Desainer dan developer tunggal",
    brief: {
      overview: "Identitas brand, desain antarmuka, dan demo untuk agen perjalanan. Demo ini mencakup proses pemesanan di ponsel dan desktop, mulai dari memilih paket wisata hingga menerima e-voucher.",
      did: [
        "Merancang logo, ikon, dan antarmuka untuk ponsel dan desktop, serta membuat ilustrasi destinasi.",
        "Mengembangkan aplikasi web yang dapat di-install, dengan paket wisata, destinasi, penerbangan, hotel, dan layanan.",
        "Mengembangkan alur pemesanan: tanggal dan peserta, checkout dengan kode promo, hitung mundur pembayaran, dan e-voucher.",
        "Mengurangi total ukuran gambar dari sekitar 100 MB menjadi 8,7 MB untuk mempercepat waktu muat.",
      ],
      result: "Demo dapat diakses secara online. Demo menggunakan data contoh dan tidak memproses pemesanan atau pembayaran sungguhan.",
    },
    metrics: [
      { label: "Ilustrasi destinasi" },
      { label: "Tata letak: aplikasi mobile dan website desktop" },
      { value: "~100 → 8,7 MB", label: "Total ukuran gambar setelah optimasi" },
      { label: "Dapat di-install di ponsel dan desktop" },
    ],
    architecture: [
      { layer: "Halaman", items: ["Onboarding, login", "Paket wisata", "Penerbangan, hotel, layanan"] },
      { layer: "Alur pemesanan", items: ["Jadwal dan peserta", "Checkout dan kode promo", "E-voucher dengan kode QR"] },
      { layer: "State", items: ["Zustand + persist", "Favorit, pesanan"] },
      { layer: "Delivery", items: ["vite-plugin-pwa", "Gambar WebP", "Lazy-loaded routes"] },
    ],
    sections: [
      {
        heading: "Desain brand dan antarmuka",
        body: "Saya merancang logo beserta versi lanskapnya, aplikasi mobile, landing page desktop, ikon kategori dan navigasi, serta seri ilustrasi untuk destinasi di Indonesia dan mancanegara.",
      },
      {
        heading: "Alur pemesanan",
        body: "Pengguna memilih paket wisata, menentukan tanggal dan jumlah peserta, memasukkan kode promo saat checkout, dan menerima e-voucher dengan kode QR setelah pembayaran. Tampilan ponsel menggunakan navigasi bawah, sedangkan halaman yang sama di desktop menggunakan navigasi atas dan tata letak yang lebih lebar.",
      },
      {
        heading: "Ruang lingkup",
        body: "Proyek ini mencakup desain dan pengembangan frontend. Backend, ketersediaan aktual, dan pemrosesan pembayaran berada di luar ruang lingkup demo ini.",
      },
    ],
    challenges: [
      {
        title: "Ukuran gambar",
        body: "Gambar destinasi asli berukuran sekitar 2,8 MB per file. Dua ukuran WebP dan placeholder buram mengurangi totalnya dari sekitar 100 MB menjadi 8,7 MB.",
      },
      {
        title: "Satu codebase untuk ponsel dan desktop",
        body: "Route dan komponen yang sama melayani kedua tampilan, dengan navigasi bawah dan sheet di layar kecil, serta navigasi atas dan halaman yang lebih lebar di layar besar.",
      },
      {
        title: "Penyimpanan data tanpa backend",
        body: "Status login, favorit, dan pesanan disimpan di local storage browser, sehingga demo dapat dimuat ulang tanpa kehilangan progres.",
      },
    ],
  },
  "price-monitor": {
    tagline: "Riwayat harga, diskon, dan stok dari toko marketplace pilihan",
    summary:
      "Serangkaian alat pribadi yang mencatat katalog produk toko marketplace pilihan dan menyimpan setiap perubahan di PostgreSQL. Dashboard menampilkan kenaikan dan penurunan harga, awal dan akhir diskon, serta perubahan stok, sehingga dapat diperiksa apakah harga diskon memang lebih rendah dari harga biasanya.",
    category: "Data & otomasi",
    client: "Proyek pribadi",
    duration: "September hingga Oktober",
    team: "Developer tunggal",
    brief: {
      overview: "Diskon di marketplace tidak menunjukkan apakah harganya dinaikkan terlebih dahulu. Alat ini mencatat riwayat harga dari toko pilihan, sehingga harga diskon dapat dibandingkan dengan harga biasanya.",
      did: [
        "Mengembangkan layanan Python yang membaca seluruh katalog toko dan mencatat perubahan harga, diskon, dan stok.",
        "Mengembangkan dashboard dengan filter, riwayat harga, dan ekspor CSV.",
        "Mengembangkan ekstensi Chrome yang menampilkan tren harga setiap produk di halaman marketplace.",
      ],
      result: "Alat ini berjalan secara lokal untuk penggunaan pribadi. Data hanya dikumpulkan saat sinkronisasi dijalankan secara manual.",
    },
    metrics: [
      { label: "Jenis perubahan yang dicatat" },
      { label: "Marketplace yang dicakup" },
      { label: "Komponen: layanan, dashboard, ekstensi" },
      { label: "Pengumpulan data, tanpa jadwal otomatis" },
    ],
    architecture: [
      { layer: "Pengumpulan", items: ["Sinkronisasi katalog per toko", "Ekstensi browser (pasif)"] },
      { layer: "Deteksi", items: ["Perbandingan dengan sinkronisasi sebelumnya", "Catatan perubahan"] },
      { layer: "Penyimpanan", items: ["PostgreSQL", "Riwayat harga", "Harga terendah dan tertinggi"] },
      { layer: "Dashboard", items: ["React", "Filter, ekspor CSV"] },
    ],
    sections: [
      {
        heading: "Latar belakang",
        body: "Harga coret tidak menunjukkan harga produk pada minggu-minggu sebelumnya. Riwayat harga dapat menunjukkannya, termasuk ketika harga naik sesaat sebelum diskon. Saya mengembangkan alat ini untuk riset pribadi serta untuk melatih pengumpulan data, deteksi perubahan, dan perancangan dashboard.",
      },
      {
        heading: "Pemantauan katalog",
        body: "Server Python lokal membaca seluruh katalog dari setiap toko yang dipilih. Toko besar dibagi berdasarkan rentang harga agar setiap request tetap kecil. Setiap sinkronisasi membandingkan produk dengan hasil sebelumnya, mencatat perubahan, dan menambahkan data ke riwayat harga.",
      },
      {
        heading: "Ekstensi browser",
        body: "Ekstensi Chrome membaca data produk yang sudah dimuat oleh halaman, tanpa mengirim request tambahan ke marketplace. Data diteruskan ke server lokal, lalu skor tren ditampilkan di bawah setiap produk.",
      },
    ],
    challenges: [
      {
        title: "Mengenali diskon yang menyesatkan",
        body: "Sistem menyimpan harga terendah dan tertinggi yang pernah tercatat untuk setiap produk, sehingga harga diskon yang masih di atas harga biasanya dapat ditandai.",
      },
      {
        title: "Katalog berukuran besar",
        body: "Hasil pencarian dibatasi per query. Sinkronisasi membagi toko ke dalam rentang harga dan terus memecah setiap rentang sampai semua produk tercakup.",
      },
      {
        title: "Pengumpulan data yang bertanggung jawab",
        body: "Sinkronisasi dijalankan secara manual dan tidak terjadwal. Ekstensi tidak mengirim request sendiri ke marketplace, dan data hanya disimpan di komputer saya.",
      },
    ],
    snippet: { file: "server/db.py (dipersingkat)" },
  },
  "cryptography-app": {
    name: "Kriptografi Client-side",
    tagline: "Aplikasi web edukasi enkripsi Caesar, Vigenère, dan AES dengan asisten AI",
    summary:
      "Proyek akademik oleh tim empat mahasiswa yang saya pimpin dan publikasikan sebagai penulis pertama. Aplikasi ini mengenkripsi dan mendekripsi teks di browser dengan dua sandi klasik dan AES-256, menampilkan setiap langkah prosesnya, dan menyediakan asisten AI yang menjelaskan konsep kriptografi.",
    category: "Riset",
    role: "Ketua tim & web developer",
    duration: "Mei hingga Juli",
    team: "4 mahasiswa",
    brief: {
      overview: "Aplikasi web yang membantu mahasiswa mempelajari cara kerja enkripsi. Pengguna memasukkan pesan, memilih metode dan kunci, lalu mengikuti setiap langkah prosesnya. Pesan dienkripsi di browser dan tidak dikirim ke server.",
      did: [
        "Memimpin tim empat mahasiswa, dari konsep dan analisis sistem hingga pengujian dan deployment.",
        "Mengembangkan antarmuka, sandi Caesar dan Vigenère, serta integrasi AES-256.",
        "Mengintegrasikan asisten AI yang menjelaskan konsep kriptografi dan mengujinya dengan lebih dari dua puluh pertanyaan.",
        "Memimpin penulisan artikel ilmiah.",
      ],
      result: "Terbit di jurnal Kohesi, 9(3), 2025, dengan saya sebagai penulis pertama.",
    },
    metrics: [
      { label: "Algoritma: Caesar, Vigenère, AES-256" },
      { label: "Anggota tim, termasuk saya sebagai ketua" },
      { label: "Pertanyaan untuk menguji asisten AI" },
      { label: "Artikel ilmiah sebagai penulis pertama" },
    ],
    architecture: [
      { layer: "Antarmuka", items: ["Tab per algoritma", "Visualisasi langkah", "Salin dan unduh"] },
      { layer: "Kriptografi", items: ["Caesar, Vigenère (implementasi sendiri)", "AES-256-CBC (CryptoJS)"] },
      { layer: "Asisten AI", items: ["Gemini Flash", "Pintasan pertanyaan"] },
      { layer: "Hosting", items: ["Situs statis", "Shared hosting"] },
    ],
    sections: [
      {
        heading: "Tujuan",
        body: "Membantu mahasiswa memahami enkripsi melalui praktik. Mereka memasukkan pesan, memilih algoritma dan kunci, lalu melihat hasil setiap langkah tanpa mengirim teks ke server.",
      },
      {
        heading: "Tanggung jawab saya",
        body: "Sebagai ketua tim, saya bertanggung jawab atas konsep, analisis sistem, antarmuka, implementasi Caesar dan Vigenère, integrasi AES, asisten AI, pengujian, dan deployment. Saya juga memimpin penulisan artikel ilmiahnya.",
      },
      {
        heading: "Pengujian",
        body: "Tim melakukan black-box testing manual di Chrome, Firefox, dan Edge. Caesar diuji dengan sepuluh contoh teks dan asisten AI dengan lebih dari dua puluh pertanyaan umum.",
      },
    ],
    challenges: [
      {
        title: "Pemrosesan di browser",
        body: "Enkripsi dan dekripsi berjalan sepenuhnya di browser. Asisten AI merupakan layanan pihak ketiga yang terpisah dan memerlukan koneksi internet.",
      },
      {
        title: "Metode klasik dan modern",
        body: "Caesar dan Vigenère disertakan untuk mengajarkan prinsip dasar dan tidak cocok untuk melindungi data. AES-256 mewakili standar yang digunakan saat ini.",
      },
      {
        title: "Batasan penelitian",
        body: "Aplikasi mendukung teks dan tiga algoritma, tanpa akun pengguna atau riwayat. Audit keamanan formal tidak termasuk dalam penelitian.",
      },
    ],
  },
};
