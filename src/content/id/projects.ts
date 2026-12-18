// Indonesian for projects.ts, by slug: only what is said differently. Lists follow the English order
// item by item. Same facts, same rules: honest status, no invented numbers. `status` stays in English
// as data (see statusLabel in projects.ts).
import type { DeepPartial } from "@/lib/i18n";
import type { Project } from "../types";

export const projectsId: Record<string, DeepPartial<Project>> = {
  "itech-commerce": {
    tagline: "Platform headless commerce B2B2C dengan empat app untuk pelanggan, admin, sales, dan pengiriman",
    summary:
      "iTECH menjual aksesori komputer ke pembeli eceran dan ke reseller dengan ketentuan berbeda. Saya membangun kanal commerce milik perusahaan sendiri di atas MedusaJS dan Next.js: storefront, dashboard admin, app sales, dan app pengiriman, yang terhubung ke ERP yang sudah dipakai perusahaan. Awalnya skripsi saya, kini berjalan di staging.",
    client: "PT Inovasi Teknologi Cemerlang (tempat saya bekerja)",
    duration: "Berjalan",
    team: "Developer tunggal",
    links: { liveLabel: "Storefront staging" },
    confidential: "Source code bersifat privat: ini sistem perusahaan.",
    brief: {
      overview: "iTECH berjualan lewat marketplace dan menangani pesanan reseller secara manual, sehingga harga, pesanan, dan data pelanggan tersebar di berbagai alat. Platform ini memberi perusahaan kanal penjualan sendiri, tempat pembeli eceran dan dealer melihat harga masing-masing.",
      did: [
        "Membangun empat app web di atas satu backend: toko pelanggan, dashboard admin, app sales, dan app pengiriman.",
        "Menyusun harga untuk tiga jenis pelanggan, termasuk harga negosiasi, cashback, dan promosi.",
        "Mengganti input garansi satu per satu dengan scan nomor seri lewat kamera ponsel, beberapa produk sekaligus.",
        "Menghubungkan platform ke ERP yang sudah dipakai perusahaan, pembayaran (Midtrans), dan pengiriman (Biteship).",
        "Menyiapkan server Linux tempatnya berjalan, dengan pemeriksaan kode otomatis.",
      ],
      result: "Berjalan di staging dengan data produk asli, belum di production. Versi skripsinya lulus semua 28 skenario uji dan mendapat skor 86,3% dalam user acceptance testing dengan 50 responden internal.",
    },
    metrics: [
      { label: "Progressive web app" },
      { label: "Segmen pelanggan dengan harga masing-masing" },
      { label: "Commit, Agu sampai Des 2026" },
      { label: "Skenario black-box lulus (versi skripsi)" },
    ],
    architecture: [
      { layer: "App", items: ["Storefront pelanggan", "Dashboard admin", "App sales", "App pengiriman"] },
      { layer: "Commerce core", items: ["Modul MedusaJS", "REST API", "Role-based access"] },
      { layer: "Data", items: ["PostgreSQL", "Redis", "Realtime Centrifugo", "Berkas Cloudflare R2"] },
      { layer: "Integrasi", items: ["ERP desktop Java", "Data produk Ginee", "Midtrans, Biteship", "Resend, login Google"] },
    ],
    sections: [
      {
        heading: "Masalahnya",
        body: "Pelanggan eceran membeli lewat marketplace, sementara reseller memesan dan menawar harga secara manual. Perusahaan bergantung pada kanal pihak ketiga, dan harga, pelacakan pesanan, serta data pelanggan tersebar di berbagai alat. Tujuannya satu kanal commerce milik perusahaan, yang memperlakukan pembeli biasa dan dealer lama secara berbeda tanpa dua sistem terpisah.",
      },
      {
        heading: "Satu katalog, tiga jenis pelanggan",
        body: "Pelanggan terdiri dari pembeli B2C, Dealer, dan Master Dealer. Harga bergantung pada siapa yang bertanya: harga per peran, harga negosiasi per pelanggan, level dealer, dan cashback Master Dealer, di atas promosi, flash sale, bundle, hadiah gratis, dan pre-order. Semuanya ada di inti commerce, jadi setiap app menampilkan harga yang sama untuk pelanggan yang sama.",
      },
      {
        heading: "Garansi tanpa mengetik",
        body: "Halaman garansi lama butuh satu input manual per produk. Alur baru memindai nomor seri dengan kamera ponsel dan mendaftarkan beberapa produk sekaligus. Alur ini juga memeriksa apakah nomor seri pernah didaftarkan. Keluhan kini juga ditangani di dalam platform, termasuk penukaran produk setelah gudang memeriksa barang yang dikembalikan.",
      },
      {
        heading: "Sales dan pengiriman di lapangan",
        body: "App sales mencakup target, komisi, KPI, kunjungan toko dengan foto, pengajuan toko, kode referral, dan rekomendasi produk langsung ke keranjang pelanggan. App pengiriman mencatat foto sebelum pengiriman dan saat serah terima, bukti pengiriman, chat dengan pelanggan, dan lokasi, dengan ongkos kirim berbasis area untuk pesanan B2C.",
      },
      {
        heading: "Posisinya sekarang",
        body: "Platform berjalan di VPS Linux dengan Nginx, PM2, dan Cloudflare R2, di-deploy manual dengan pemeriksaan CI GitHub. Statusnya staging dengan data produk asli, pelanggan dummy, serta pembayaran dan pengiriman sandbox. Belum di production, jadi belum ada angka penjualan atau penggunaan untuk dilaporkan.",
      },
    ],
    challenges: [
      {
        title: "Dua sistem pencatatan",
        body: "ERP desktop Java milik perusahaan sudah menjalankan pesanan dan garansi untuk kanal marketplace. Alih-alih menggantinya, saya membangun API garansi dan pesanan di antara keduanya, sehingga ERP tetap jadi sumber data utama sementara kanal web berkembang.",
      },
      {
        title: "Harga yang bergantung pada siapa yang bertanya",
        body: "Harga segmen, harga negosiasi, cashback, dan promosi bisa berlaku bersamaan. Menyimpan logika itu di satu tempat di backend, bukan di setiap app, yang membuat keempat app tetap konsisten.",
      },
      {
        title: "API pihak ketiga bisa berubah tiba-tiba",
        body: "Pada Desember 2026 Biteship mulai menolak pencarian draft order yang dipakai alur pengiriman dengan API key. Saya mengubah cara pengiriman dibuat dan membersihkan draft yang gagal, supaya percobaan ulang tidak terhalang reference ID yang sudah terpakai.",
      },
    ],
  },
  "julindo-erp": {
    tagline: "ERP operasional untuk perusahaan transportasi dan logistik: pesanan, dispatch, driver, dan GPS",
    summary:
      "PT Julindo mengangkut muatan cair, padat, dan ISO Tank untuk pelanggan bisnis. Timnya mengetik setiap pesanan tiga kali dan menyusun laporan harian secara manual di Excel. Saya membangun ERP di mana pesanan cukup diinput sekali dan menggerakkan semua langkah setelahnya: dispatch, perjalanan driver, pemeriksaan keselamatan, uang jalan, dan laporan.",
    category: "Sistem bisnis",
    client: "PT Julindo (transportasi & logistik, Serang, Banten)",
    duration: "Sejak Juni, berjalan",
    team: "Developer tunggal",
    confidential: "Source code dan environment staging bersifat privat: ini sistem klien.",
    brief: {
      overview: "PT Julindo mengangkut muatan cair, padat, dan ISO Tank untuk pelanggan bisnis. Setiap order diketik di tiga tempat dan laporan harian disusun manual. Di ERP ini order cukup dimasukkan sekali dan dipakai di setiap langkah berikutnya.",
      did: [
        "Memetakan cara kerja perusahaan ke dalam rencana produk tertulis (PRD), lalu membangun ulang sistemnya secara bertahap.",
        "Membangun alur dari order pelanggan ke dispatch, perjalanan driver, dan bukti serah terima.",
        "Membangun halaman driver untuk ponsel: penugasan, pemeriksaan kendaraan, deklarasi kesehatan, dan langkah perjalanan.",
        "Merancang pemeriksaan keselamatan yang menahan keberangkatan sampai inspeksi, dokumen, dan uang jalan beres.",
        "Merancang hak akses untuk delapan role, termasuk siapa yang boleh menyetujui apa.",
      ],
      result: "Operasional inti berjalan di staging dengan data contoh. Modul lainnya dibangun secara bertahap.",
    },
    metrics: [
      { label: "Role di atas satu permission matrix" },
      { label: "Laporan yang dihasilkan dari data perjalanan" },
      { label: "Fase pengiriman dalam rencana" },
      { label: "Commit di dua versi" },
    ],
    architecture: [
      { layer: "Pengguna", items: ["Meja operasional", "Driver lewat web ponsel", "Portal pelanggan", "Keuangan & HSE"] },
      { layer: "App", items: ["Next.js 16, React 19", "Better Auth", "Permission matrix"] },
      { layer: "Data", items: ["PostgreSQL + Prisma", "Foto di Cloudflare R2", "Ekspor Excel"] },
      { layer: "Live", items: ["API armada SeeGPS", "Notifikasi realtime", "Chat"] },
    ],
    sections: [
      {
        heading: "Masalahnya",
        body: "Bagian marketing mengetik satu pesanan ke tiga tempat: sistem transportasi, laporan pengiriman Excel, dan software akuntansi. Laporan monitoring harian dan rute disusun manual dari data yang sebenarnya sudah ada. Uang jalan dan kas kecil ada di spreadsheet terpisah, dan HR mencocokkan semuanya secara manual sebelum penggajian.",
      },
      {
        heading: "Input sekali saja",
        body: "Pelanggan atau operator membuat pesanan. Operator menugaskan truk, driver, dan uang jalan. Driver menjalankan perjalanan dari ponsel: menerima tugas, inspeksi kendaraan sebelum jalan (P2H), pernyataan kesehatan, odometer, muat barang, bukti pengiriman. Pelanggan mengikuti linimasa, foto, peta langsung, dan chat. Laporan menjadi hasil sampingan dari langkah-langkah itu.",
      },
      {
        heading: "Gerbang keselamatan sebelum berangkat",
        body: "PRD menetapkan gerbang wajib: tombol Berangkat baru aktif jika driver sudah menerima tugas, inspeksi hari ini lulus tanpa temuan terbuka, pernyataan kesehatan sudah masuk, uang jalan sudah dibayarkan, serta dokumen kendaraan dan driver masih berlaku. Beberapa gerbang bisa dikecualikan secara tertulis oleh orang yang punya hak approval; gerbang uang jalan tidak bisa.",
      },
      {
        heading: "Uang dengan jejak yang jelas",
        body: "Uang jalan dihitung dari tarif rute, disetujui bagian Keuangan, dan diserahkan dengan kode enam digit dari ponsel driver. Penyelesaiannya dengan struk tol dan BBM setelah perjalanan adalah fase berikutnya. Software akuntansi tetap dipakai; ERP dirancang untuk mengekspor ke sana, bukan menggantikannya.",
      },
      {
        heading: "Posisinya sekarang",
        body: "Versi pertama (Juni sampai September 2026) membuktikan alurnya. Setelah itu saya membangun ulang secara bertahap dari PRD tertulis dan catatan keputusan, dengan versi lama hanya sebagai acuan. Operasional inti berjalan di staging; modul keuangan, penagihan, penggajian, dan bengkel menyusul.",
      },
    ],
    challenges: [
      {
        title: "Delapan role, satu perusahaan kecil",
        body: "Satu orang sering memegang beberapa tugas, jadi role adalah template permission per modul (view, create, edit, delete, approve) dan satu user bisa memegang beberapa role. Manajer dan staf dibedakan lewat hak approval, bukan role baru.",
      },
      {
        title: "Keunikan GPS vendor",
        body: "Vendor GPS armada mengembalikan posisi per IMEI perangkat dan mencatat waktu dalam UTC. Mencocokkan perangkat dengan truk dan membaca waktu dari vendor dengan benar perlu dibereskan sebelum peta langsung dan jejak perjalanan bisa dipercaya.",
      },
      {
        title: "Bangun ulang atau tambal",
        body: "Versi 2 berfungsi, tetapi tumbuh di atas tebakan awal. Menulis PRD dulu dan membangun ulang fase demi fase membuat setiap fase bisa dipakai sendiri sebelum fase berikutnya dimulai.",
      },
    ],
  },
  "relax-travel": {
    tagline: "UI/UX dan demo PWA frontend untuk agen tur dan perjalanan",
    summary:
      "Untuk klien agen perjalanan, saya mendesain brand dan antarmukanya, lalu membangun demo frontend yang terasa seperti app native di ponsel dan menjadi website lengkap di desktop. Semua datanya dummy: tidak ada pemesanan atau pembayaran sungguhan.",
    client: "Relax Travel (agen perjalanan)",
    links: { liveLabel: "Demo" },
    role: "Desainer UI/UX & frontend developer",
    duration: "Desember",
    team: "Sendiri",
    brief: {
      overview: "Desain dan demo yang bisa diklik untuk agen perjalanan: satu produk yang terasa seperti app di ponsel dan menjadi website lengkap di desktop.",
      did: [
        "Mendesain logo, ikon, dan antarmuka untuk ponsel dan desktop, serta membuat ilustrasi destinasinya.",
        "Membangun demo sebagai app web yang bisa di-install, dengan paket, destinasi, penerbangan, hotel, dan layanan.",
        "Membangun alur pemesanan: tanggal dan peserta, checkout dengan kode promo, hitung mundur pembayaran, dan e-voucher.",
        "Mengecilkan gambar dari sekitar 100 MB menjadi 8,7 MB supaya halamannya tetap ringan.",
      ],
      result: "Online sebagai demo yang bisa dicoba siapa saja. Semua datanya rekaan: tidak ada pemesanan atau pembayaran sungguhan.",
    },
    metrics: [
      { label: "Ilustrasi destinasi" },
      { label: "Tata letak: app ponsel dan situs desktop" },
      { label: "Gambar setelah kompresi WebP" },
      { label: "Backend: semua data dummy" },
    ],
    architecture: [
      { layer: "Layar", items: ["Onboarding, login", "Paket tur", "Penerbangan, hotel, layanan"] },
      { layer: "Alur pemesanan", items: ["Jadwal & tamu", "Checkout & kode promo", "E-voucher dengan QR"] },
      { layer: "State", items: ["Zustand + persist", "Favorit, pesanan"] },
      { layer: "Delivery", items: ["vite-plugin-pwa", "Gambar WebP", "Lazy-loaded routes"] },
    ],
    sections: [
      {
        heading: "Desain dulu",
        body: "Saya mendesain logo dan varian lanskapnya, app ponsel dan landing page desktop, ikon kategori tur dan navigasi, serta seri ilustrasi untuk destinasi dalam dan luar negeri.",
      },
      {
        heading: "Demo yang bisa digenggam",
        body: "Di ponsel, app dibuka dengan splash dan onboarding, lalu layar utama dengan navigasi bawah. Di desktop, rute yang sama menjadi website dengan navigasi atas. Alur pemesanan berjalan dari paket ke jadwal dan tamu, checkout dengan kode promo, hitung mundur pembayaran, dan e-voucher dengan kode QR.",
      },
      {
        heading: "Yang bukan termasuk",
        body: "Tidak ada backend, ketersediaan sungguhan, atau penyedia pembayaran. Ini demo pengalaman yang bisa diklik, tidak lebih.",
      },
    ],
    challenges: [
      {
        title: "Gambar yang berat",
        body: "Gambar destinasi aslinya sekitar 2,8 MB per gambar. Dua ukuran WebP ditambah placeholder buram mengecilkan totalnya dari kira-kira 100 MB menjadi 8,7 MB.",
      },
      {
        title: "App di ponsel, situs di desktop",
        body: "Satu set rute dan komponen melayani keduanya: navigasi bawah dan sheet di layar kecil, navigasi atas dan tata letak lebih lebar di layar besar.",
      },
      {
        title: "Meyakinkan tanpa server",
        body: "Status login, favorit, dan pesanan disimpan di local storage, jadi demo berperilaku seperti app sungguhan saat dimuat ulang, sambil tetap jelas memakai data dummy.",
      },
    ],
  },
  "price-monitor": {
    tagline: "Alat pribadi yang melacak harga, diskon, dan stok marketplace dari waktu ke waktu",
    summary:
      "Saya ingin tahu apakah diskon di marketplace itu sungguhan atau harganya dinaikkan dulu. Alat pribadi ini merekam katalog toko yang saya pilih, menyimpan setiap perubahan di PostgreSQL, dan menampilkannya di dashboard: harga turun dan naik, diskon mulai dan berakhir, barang habis dan tersedia lagi.",
    category: "Data & otomasi",
    client: "Proyek pribadi",
    duration: "September sampai Oktober",
    team: "Sendiri",
    brief: {
      overview: "Harga coret tidak menjelaskan apakah diskonnya sungguhan. Alat ini menyimpan riwayat harga toko yang saya ikuti, sehingga harga yang benar-benar turun bisa dibedakan dari harga yang dinaikkan dulu.",
      did: [
        "Membangun layanan Python yang membaca seluruh katalog toko dan mencatat setiap perubahan harga, diskon, dan stok.",
        "Membangun dashboard dengan filter, riwayat harga, dan ekspor CSV.",
        "Membangun ekstensi Chrome yang menampilkan tren harga setiap produk saat saya menjelajah.",
      ],
      result: "Dipakai pribadi di komputer saya. Data hanya dikumpulkan saat saya menjalankannya.",
    },
    metrics: [
      { label: "Jenis perubahan yang dicatat" },
      { label: "Marketplace yang dicakup" },
      { label: "Server lokal per alat" },
      { value: "Sesuai permintaan", label: "Sync hanya berjalan saat saya menekannya" },
    ],
    architecture: [
      { layer: "Kumpulkan", items: ["Sync katalog per toko", "Ekstensi browser (pasif)"] },
      { layer: "Deteksi", items: ["Bandingkan dengan sync terakhir", "Catat peristiwa perubahan"] },
      { layer: "Simpan", items: ["PostgreSQL", "Riwayat harga", "Terendah / tertinggi yang pernah ada"] },
      { layer: "Tampilkan", items: ["Dashboard React", "Filter, ekspor CSV"] },
    ],
    sections: [
      {
        heading: "Alasannya",
        body: "Harga coret saja tidak banyak bercerita. Riwayatnya yang bercerita: jika harga naik seminggu sebelum diskon, diskonnya tidak sungguhan. Saya membangun alat ini untuk riset pribadi dan untuk berlatih pengumpulan data, deteksi perubahan, dan dashboard.",
      },
      {
        heading: "Pemantau katalog toko",
        body: "Server Python lokal menyinkronkan seluruh katalog toko yang saya tambahkan. Toko besar dibagi menjadi segmen rentang harga supaya setiap request tetap kecil. Setiap sync membandingkan tiap produk dengan sync sebelumnya dan mencatat peristiwa jika ada yang berubah, ditambah satu baris riwayat untuk grafik.",
      },
      {
        heading: "Ekstensi browser",
        body: "Ekstensi Chrome membaca data produk dari respons yang sudah dimuat halaman saat saya menjelajah, tanpa membuat request tambahan, mengirimnya ke server lokal, dan memberi skor tren setiap produk tepat di bawah kartunya.",
      },
    ],
    challenges: [
      {
        title: "Turun sungguhan atau diskon palsu",
        body: "Menyimpan harga terendah dan tertinggi yang pernah terlihat per produk memudahkan menandai 'diskon' yang ternyata masih di atas harga biasanya.",
      },
      {
        title: "Katalog besar",
        body: "Hasil pencarian dibatasi per query, jadi sync membagi toko ke rentang harga dengan langkah geometris dan terus membagi rentang sampai semua produk muat.",
      },
      {
        title: "Menjadi klien yang sopan",
        body: "Sync hanya berjalan saat saya memulainya, tidak ada jadwal, dan ekstensi tidak pernah mengirim request sendiri. Datanya tetap di komputer saya untuk keperluan pribadi.",
      },
    ],
    snippet: { file: "server/db.py (dipersingkat)" },
  },
  "cryptography-app": {
    name: "Kriptografi Client-side",
    tagline: "App browser yang mengenkripsi teks dengan Caesar, Vigenère, dan AES, dengan tutor AI",
    summary:
      "Proyek akademik yang saya pimpin bersama tiga teman kuliah dan terbit dengan saya sebagai penulis pertama. App ini mengenkripsi dan mendekripsi teks sepenuhnya di browser dengan dua cipher klasik dan AES-256, menunjukkan cara kerja setiap langkah, dan menyertakan asisten AI yang menjelaskan konsep kriptografi.",
    category: "Riset",
    role: "Ketua tim & web developer",
    duration: "Mei sampai Juli",
    team: "4 mahasiswa",
    brief: {
      overview: "App web yang membantu mahasiswa memahami enkripsi: ketik pesan, pilih metode dan kunci, lalu ikuti setiap langkahnya. Pesan dienkripsi di browser, bukan di server.",
      did: [
        "Memimpin tim empat mahasiswa, dari konsep dan analisis sistem sampai pengujian dan deployment.",
        "Membangun antarmuka, cipher Caesar dan Vigenère, serta integrasi AES-256.",
        "Menambahkan asisten AI yang menjelaskan konsepnya, diuji dengan lebih dari dua puluh pertanyaan.",
        "Memimpin penulisan makalahnya.",
      ],
      result: "Terbit di jurnal Kohesi, 9(3), 2025, dengan saya sebagai penulis pertama.",
    },
    metrics: [
      { label: "Algoritma: Caesar, Vigenère, AES-256" },
      { label: "Anggota tim, dipimpin oleh saya" },
      { label: "Pertanyaan untuk menguji tutor AI" },
      { label: "Makalah terbit, penulis pertama" },
    ],
    architecture: [
      { layer: "Antarmuka", items: ["Tab per algoritma", "Visualisasi langkah", "Salin & unduh"] },
      { layer: "Kripto", items: ["Caesar, Vigenère (buatan sendiri)", "AES-256-CBC (CryptoJS)"] },
      { layer: "Tutor", items: ["Gemini Flash tertanam", "Pintasan pertanyaan"] },
      { layer: "Hosting", items: ["Situs statis", "Shared hosting"] },
    ],
    sections: [
      {
        heading: "Tujuan",
        body: "Membuat enkripsi terasa nyata bagi mahasiswa: ketik pesan, pilih algoritma dan kunci, lalu lihat hasilnya, semuanya tanpa mengirim teks ke server.",
      },
      {
        heading: "Yang saya kerjakan",
        body: "Saya memimpin kelompok dan memegang konsep, analisis sistem, frontend dan UI, implementasi Caesar dan Vigenère, integrasi AES, asisten AI, pengujian, dan deployment, serta memimpin penulisan makalah.",
      },
      {
        heading: "Pengujian",
        body: "Kami memakai black-box testing manual: Caesar dengan sepuluh contoh teks, asisten AI dengan lebih dari dua puluh pertanyaan umum, di Chrome, Firefox, dan Edge.",
      },
    ],
    challenges: [
      {
        title: "Lokal sejak awal",
        body: "Enkripsi dan dekripsi berjalan di browser. Asisten AI adalah layanan pihak ketiga yang terpisah, jadi app ini tidak pernah mengklaim sepenuhnya offline.",
      },
      {
        title: "Cipher klasik untuk belajar",
        body: "Caesar dan Vigenère ada untuk mengajarkan konsepnya, bukan untuk melindungi data sungguhan. Untuk itu pilihannya AES-256.",
      },
      {
        title: "Cakupan kecil, dinyatakan dengan jujur",
        body: "Hanya teks, tiga algoritma, tanpa akun atau riwayat, dan tanpa audit keamanan formal.",
      },
    ],
  },
};
