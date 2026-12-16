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
  ludochi: {
    tagline: "Platform pemesanan untuk toko donat dan mochi: app pelanggan, dashboard pemilik, dan POS kasir",
    summary:
      "LuDo-Chi menjual donat, bomboloni, dan roti mochi. Saya merancang dan membangun platform pemesanannya: PWA pelanggan yang mengutamakan ponsel dengan pemesanan lewat QR di meja, dashboard pemilik, dan kasir di tablet, semuanya dari satu codebase Next.js. Masih dalam pengembangan dan belum live.",
    category: "Pemesanan F&B",
    client: "LuDo-Chi (toko roti)",
    role: "Freelance full-stack developer & desainer UI/UX",
    duration: "Berjalan",
    team: "Developer tunggal",
    confidential: "Source code bersifat privat: ini proyek klien.",
    metrics: [
      { label: "App dari satu codebase" },
      { label: "Commit, Nov sampai Des 2026" },
      { label: "Kode QR per meja" },
      { label: "Instalasi yang dibutuhkan (PWA)" },
    ],
    architecture: [
      { layer: "Pelanggan", items: ["PWA ponsel", "Landing desktop", "Pemesanan lewat QR meja"] },
      { layer: "Staf", items: ["Dashboard pemilik", "Kasir tablet (POS)", "Login dengan PIN"] },
      { layer: "Server", items: ["Next.js di VPS", "Routing subdomain", "Login dengan OTP"] },
      { layer: "Data", items: ["PostgreSQL", "Drizzle ORM", "Status pesanan"] },
    ],
    sections: [
      {
        heading: "Kebutuhannya",
        body: "Toko roti kecil ini ingin pelanggan bisa memesan dari ponsel, di rumah atau di meja, dan staf bisa melihat serta memproses pesanan tanpa kerepotan membalas chat. Pemilik juga ingin satu tempat untuk mengelola menu dan melihat apa yang laku.",
      },
      {
        heading: "App pelanggan",
        body: "Halaman menu dan produk, keranjang, checkout, dan pelacakan pesanan, alamat tersimpan, serta pemesanan sebagai tamu. Pelanggan login dengan nomor WhatsApp dan kode OTP. Memindai kode QR di meja mengaitkan pesanan dengan meja itu, dan app tahu kapan outlet tutup.",
      },
      {
        heading: "Kasir dan pemilik",
        body: "Kasir berjalan di tablet mode lanskap: staf login dengan PIN, memproses pesanan masuk, mengecek stok, dan melihat riwayat. Dashboard pemilik mengelola menu dan operasional.",
      },
      {
        heading: "Desain sebagai bagian dari pekerjaan",
        body: "Saya juga mendesain antarmuka dan aset visualnya: ikon kategori menu, gambar produk, dan maskot burung hantu LuDo-Chi dengan beberapa pose untuk onboarding.",
      },
    ],
    challenges: [
      {
        title: "Tiga app, satu proses",
        body: "App pelanggan, dashboard pemilik, dan kasir dilayani dari satu proses Next.js di subdomain masing-masing. Sesi dibatasi per subdomain, dan area internal mengirim noindex supaya tidak pernah muncul di mesin pencari.",
      },
      {
        title: "Tamu dan member",
        body: "Banyak pelanggan hanya ingin memesan sekali. Checkout sebagai tamu tetap jadi pilihan utama, dan login dengan nomor ponsel adalah opsi yang menambah riwayat dan alamat tersimpan, bukan syarat.",
      },
      {
        title: "Versi sebelumnya",
        body: "Iterasi pertama memakai backend MedusaJS dengan app admin dan kasir terpisah. Versi sekarang menyatukannya dalam satu app Next.js dengan Drizzle dan PostgreSQL, yang juga memungkinkan pengaturan subdomain di atas.",
      },
    ],
  },
  "relax-travel": {
    tagline: "UI/UX dan demo PWA frontend untuk agen tur dan perjalanan",
    summary:
      "Untuk klien agen perjalanan, saya mendesain brand dan antarmukanya, lalu membangun demo frontend yang terasa seperti app native di ponsel dan menjadi website lengkap di desktop. Semua datanya dummy: tidak ada pemesanan atau pembayaran sungguhan.",
    client: "Relax Travel (agen perjalanan)",
    role: "Desainer UI/UX & frontend developer",
    duration: "Desember",
    team: "Sendiri",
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
