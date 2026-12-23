import { t } from "@/lib/i18n";

/*
 * Screenshots of the real projects, by project slug. The files live in public/shots/<slug>/ as AVIF in two
 * sizes: <id>.avif (1920 wide on desktop, the phone's own width on mobile) and <id>-sm.avif for thumbnails.
 * Left out on purpose: real personal data (Gilang's own e-mail address is blurred or the screen skipped) and the
 * phone's status bar. Julindo's staging runs on made-up data, so its HR and payroll screens can be shown.
 * Captions are [English, Indonesian]; read them with `caption()`.
 */

type Words = readonly [en: string, id: string];

export interface Shot {
  id: string;
  w: number;
  h: number;
  caption: Words;
}

export interface ShotGroup {
  id: string;
  label: Words;
  device: "desktop" | "phone";
  /** Said under the group, e.g. that the numbers on screen come from staging. */
  note?: Words;
  shots: Shot[];
}

export const caption = (w: Words) => t(w[0], w[1]);

export const shotSrc = (slug: string, id: string, small = false) => `/shots/${slug}/${id}${small ? "-sm" : ""}.avif`;

const desk = (id: string, en: string, idn: string): Shot => ({ id, w: 1920, h: 1080, caption: [en, idn] });
const phone = (id: string, en: string, idn: string, w = 720, h = 1538): Shot => ({ id, w, h, caption: [en, idn] });

const STAGING: Words = [
  "Staging environment with real products, test customers and sandbox orders. The figures shown are not actual sales.",
  "Environment staging dengan produk asli, pelanggan uji coba, dan pesanan sandbox. Angka yang ditampilkan bukan penjualan sebenarnya.",
];

const DEMO: Words = [
  "Frontend demo with sample data, including packages, prices, ratings, bookings and payments.",
  "Demo frontend dengan data contoh, termasuk paket, harga, rating, pesanan, dan pembayaran.",
];

export const galleries: Record<string, ShotGroup[]> = {
  "itech-commerce": [
    {
      id: "storefront",
      label: ["Storefront", "Storefront"],
      device: "desktop",
      shots: [
        desk("store-home", "Home: banners, categories and service shortcuts", "Beranda: banner, kategori, dan pintasan layanan"),
        desk("store-deals", "Today's deals with a countdown, brands and pre-orders", "Penawaran hari ini dengan hitung mundur, brand, dan pre-order"),
        desk("store-catalog", "Catalog with category, brand, rating and price filters", "Katalog dengan filter kategori, brand, rating, dan harga"),
        desk("store-product", "Product page with variants, warranty and reviews", "Halaman produk dengan varian, garansi, dan ulasan"),
        desk("store-warranty", "Warranty and after-sales: check a serial, register, claim", "Garansi dan purnajual: cek serial, daftar, klaim"),
        desk("store-cart", "Cart with segment prices and free-shipping progress", "Keranjang dengan harga per segmen dan progres gratis ongkir"),
        desk("store-checkout", "Checkout: courier, voucher, coins and cashback", "Checkout: kurir, voucher, koin, dan cashback"),
        desk("store-reseller", "Reseller application in the customer's account", "Pendaftaran reseller dari akun pelanggan"),
      ],
    },
    {
      id: "mobile",
      label: ["Mobile app", "App mobile"],
      device: "phone",
      shots: [
        phone("app-home", "Home", "Beranda"),
        phone("app-category", "Categories", "Kategori"),
        phone("app-flash-sale", "Flash sale product", "Produk flash sale"),
        phone("app-variant", "Choosing a variant", "Memilih varian"),
        phone("app-cart", "Cart with bundles", "Keranjang dengan bundling"),
        phone("app-shipping", "Choosing a courier", "Memilih kurir"),
        phone("app-scan", "Scanning a serial number", "Scan nomor serial"),
        phone("app-warranty", "Warranty status", "Status garansi"),
        phone("app-orders", "Orders", "Pesanan"),
        phone("app-dealer", "Master Dealer account", "Akun Master Dealer"),
      ],
    },
    {
      id: "admin",
      label: ["Admin dashboard", "Dashboard admin"],
      device: "desktop",
      note: STAGING,
      shots: [
        desk("admin-dashboard", "Dashboard: pending tasks and revenue by segment", "Dashboard: tugas tertunda dan pendapatan per segmen"),
        desk("admin-preorder", "Pre-order with B2B payment terms and shipment stages", "Pre-order dengan termin pembayaran B2B dan tahap pengiriman"),
        desk("admin-products", "Bulk product editing", "Edit produk massal"),
        desk("admin-brand-discount", "Brand discounts for B2C, Dealer and Master Dealer", "Diskon brand untuk B2C, Dealer, dan Master Dealer"),
        desk("admin-flash-sale", "Flash sale prices and quotas per segment", "Harga dan kuota flash sale per segmen"),
        desk("admin-free-gift", "Free gift rules per role", "Aturan hadiah gratis per role"),
        desk("admin-serials", "Serial numbers and warranty status", "Nomor serial dan status garansi"),
        desk("admin-warranty-policy", "Warranty policies per brand", "Kebijakan garansi per brand"),
        desk("admin-sales", "Sales team revenue and targets", "Pendapatan dan target tim sales"),
      ],
    },
  ],
  "julindo-erp": [
    {
      id: "operations",
      label: ["Operations", "Operasional"],
      device: "desktop",
      note: [
        "Staging environment with sample data. The companies, names and figures shown are fictional.",
        "Environment staging dengan data contoh. Perusahaan, nama, dan angka yang ditampilkan bersifat fiktif.",
      ],
      shots: [
        desk("dashboard", "Dashboard: orders, fleet use, top routes and expiring documents", "Dashboard: order, utilisasi armada, rute teratas, dan dokumen kedaluwarsa"),
        desk("orders", "Orders by status", "Order per status"),
        desk("assign", "Assigning a truck, a driver and the travel allowance", "Menugaskan truk, driver, dan uang jalan"),
        desk("tracking", "Trips in progress", "Perjalanan yang sedang berlangsung"),
        desk("chat", "Chat per delivery order with the customer and driver", "Chat per DO dengan customer dan driver"),
        desk("inspection", "Pre-trip inspection (P2H) result", "Hasil pemeriksaan harian kendaraan (P2H)"),
        desk("inspection-print", "Printable P2H form", "Formulir P2H siap cetak"),
        desk("allowance", "Travel allowance waiting for payout", "Uang jalan menunggu pencairan"),
        desk("vehicle", "Vehicle history: odometer, inspections, documents", "Riwayat kendaraan: odometer, P2H, dokumen"),
        desk("permissions", "Permission matrix per role", "Matriks hak akses per role"),
        desk("fleet", "Fleet with STNK, tax and KIR expiry dates", "Armada dengan masa berlaku STNK, pajak, dan KIR"),
      ],
    },
    {
      id: "finance-hr",
      label: ["Finance & HR", "Keuangan & SDM"],
      device: "desktop",
      note: [
        "Staging environment with sample data. The employees, ID numbers and amounts shown are fictional.",
        "Environment staging dengan data contoh. Karyawan, nomor identitas, dan nominal yang ditampilkan bersifat fiktif.",
      ],
      shots: [
        desk("finance-dashboard", "Finance dashboard: approvals required before departure", "Dashboard keuangan: persetujuan sebelum keberangkatan"),
        desk("allowance-report", "Travel allowance report per delivery order", "Laporan uang jalan per DO"),
        desk("petty-cash", "Petty cash book", "Buku kas kecil"),
        desk("route-tariffs", "Route tariffs that set the travel allowance", "Tarif rute sebagai dasar uang jalan"),
        desk("employee", "Employee record: identity, employment, BPJS", "Data karyawan: identitas, kepegawaian, BPJS"),
        desk("attendance", "Monthly attendance with leave and permits", "Kehadiran bulanan dengan cuti dan izin"),
        desk("payroll", "Payroll for the month, before the period is locked", "Payroll bulanan sebelum periode dikunci"),
        desk("payslip", "Payslip ready to print", "Slip gaji siap cetak"),
      ],
    },
    {
      id: "driver",
      label: ["Driver app", "App driver"],
      device: "phone",
      shots: [
        phone("driver-task", "Today's task and the next step", "Tugas hari ini dan langkah berikutnya", 558, 1303),
        phone("driver-trip", "Trip steps and proof of delivery", "Langkah perjalanan dan bukti serah terima", 566, 1300),
        phone("driver-history", "History, allowance and P2H record", "Riwayat, uang jalan, dan kedisiplinan P2H", 605, 1302),
        phone("driver-messages", "Messages per delivery order", "Pesan per DO", 596, 1301),
      ],
    },
  ],
  "relax-travel": [
    {
      id: "app",
      label: ["Phone app", "App ponsel"],
      device: "phone",
      note: DEMO,
      shots: [
        phone("app-home", "Home: services, categories and promos", "Beranda: layanan, kategori, dan promo"),
        phone("app-services", "All services", "Semua layanan"),
        phone("app-packages", "Featured tour packages", "Paket wisata pilihan"),
        phone("app-explore", "Explore destinations", "Eksplor destinasi"),
        phone("app-destination", "Destination: Bali", "Destinasi: Bali"),
        phone("app-package", "Tour package", "Paket wisata"),
        phone("app-itinerary", "Day-by-day itinerary", "Itinerary per hari"),
        phone("app-schedule", "Choosing a date and guests", "Memilih tanggal dan peserta"),
        phone("app-checkout", "Booking details", "Data pemesan"),
        phone("app-payment", "Promo code and payment method", "Kode promo dan metode pembayaran"),
        phone("app-countdown", "Payment countdown", "Hitung mundur pembayaran"),
        phone("app-success", "Payment received", "Pembayaran berhasil"),
        phone("app-voucher", "E-voucher with a QR code", "E-voucher dengan kode QR"),
        phone("app-orders", "Orders and the next trip", "Pesanan dan perjalanan berikutnya"),
        phone("app-account", "Account and points", "Akun dan poin"),
        phone("app-vouchers", "Vouchers", "Voucher"),
      ],
    },
    {
      id: "website",
      label: ["Desktop site", "Situs desktop"],
      device: "desktop",
      note: DEMO,
      shots: [
        desk("web-home", "Home page on desktop", "Beranda versi desktop"),
        desk("web-packages", "Tour packages with filters", "Paket wisata dengan filter"),
        desk("web-package", "Tour package", "Paket wisata"),
        desk("web-itinerary", "Itinerary beside the departure dates", "Itinerary di samping tanggal keberangkatan"),
        desk("web-explore", "Destinations by category", "Destinasi per kategori"),
        desk("web-flights", "Flight search", "Pencarian tiket pesawat"),
        desk("web-checkout", "Checkout: booking details", "Checkout: data pemesan"),
        desk("web-payment", "Checkout: promo code and payment method", "Checkout: kode promo dan metode pembayaran"),
        desk("web-voucher", "E-voucher", "E-voucher"),
      ],
    },
  ],
};

export const galleryOf = (slug: string) => galleries[slug];

/** Behind the screens: the product's own brand colour, light to dark, so the screenshots sit on their own colours. */
const BACKDROPS: Record<string, readonly [string, string]> = {
  "itech-commerce": ["#0a6fe6", "#063d8c"], // iTECH blue
  "julindo-erp": ["#38309a", "#1a1650"], // the indigo of the PT Julindo logo
  "relax-travel": ["#0b5fcc", "#0b6b6b"], // the blue and lagoon green of the logo
};

/** The screens a project's cover is made of, wherever the cover shows (project lists, Finder, Store, Photos). */
const COVERS: Record<string, { desktop: string; phone: string }> = {
  "itech-commerce": { desktop: "store-home", phone: "app-flash-sale" },
  "julindo-erp": { desktop: "dashboard", phone: "driver-task" },
  "relax-travel": { desktop: "web-home", phone: "app-package" },
};

export const coverOf = (slug: string) => COVERS[slug];

export const backdropOf =(slug: string, fallback: string) => {
  const [from, to] = BACKDROPS[slug] ?? [fallback, `color-mix(in srgb, ${fallback} 70%, #000)`];
  return `linear-gradient(160deg, ${from}, ${to})`;
};
