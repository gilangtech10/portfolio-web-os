import type { Experience } from "./types";
import { localized, merge } from "@/lib/i18n";
import { awardsId, certificationsId, educationId, experienceId, languagesId, publicationsId, skillGroupsId } from "./id/resume";

// Career record taken from the private resume master (docs/, not committed).
// Keep dates approximate where the master says so, and never add unverified items.
// The 2018 internship and the 2018 LKIR award were confirmed from the original documents.
const experienceEn: Experience[] = [
  {
    start: "Aug 2026",
    end: "Present",
    role: "Full-Stack Developer",
    company: "PT Inovasi Teknologi Cemerlang (iTECH)",
    location: "Jakarta",
    type: "Full-time",
    summary:
      "Building iTECH's B2B2C headless commerce platform, which grew out of my undergraduate research. It runs in staging with real product data and sandbox services.",
    highlights: [
      "Built four progressive web apps on one commerce core: customer storefront, admin dashboard, sales app and delivery app.",
      "Implemented B2C, Dealer and Master Dealer pricing, customer-specific negotiated prices, cashback, flash sales, bundles and pre-orders.",
      "Developed warranty and order APIs for the company's existing Java desktop ERP; integrated Ginee product data, Midtrans payments and Biteship shipping.",
      "Replaced one-by-one warranty entry with camera-based serial-number scanning and multi-product registration.",
      "Set up PostgreSQL, Redis, Centrifugo, Nginx, PM2 and Cloudflare R2 on a Linux VPS, with GitHub CI.",
    ],
    stack: ["MedusaJS", "Next.js", "TypeScript", "PostgreSQL", "Redis", "Centrifugo", "Nginx", "Cloudflare R2"],
  },
  {
    start: "Jun 2026",
    end: "Present",
    role: "Freelance Full-Stack Developer",
    company: "Independent",
    location: "Jakarta",
    type: "Freelance",
    summary: "Business systems for clients, from requirements and UI/UX to deployment. All projects are still in development.",
    highlights: [
      "ERP for PT Julindo, a transport and logistics company: orders, dispatch, a driver app with pre-trip inspection and proof of delivery, and GPS fleet tracking (staging).",
      "Designed role-based access with eight roles over a module-level permission matrix that includes approval rights.",
      "LuDo-Chi ordering platform: customer PWA, owner dashboard and tablet cashier POS from one Next.js codebase, with QR table ordering.",
      "UI/UX design and a frontend PWA demo for a travel agency, plus UI/UX for a restaurant ordering app.",
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Drizzle", "Better Auth", "Cloudflare R2"],
  },
  {
    start: "Jun 2021",
    end: "Jul 2026",
    role: "Head of IT Division",
    company: "PT Inovasi Teknologi Cemerlang (iTECH)",
    location: "Jakarta",
    type: "Full-time",
    summary: "Led the team behind after-sales service, marketplace administration and office IT.",
    highlights: [
      "Led about six people across marketplace administration, customer service and technical service.",
      "Coordinated warranty claims, RMA, returns, repairs and spare parts; developed operational SOPs with the team.",
      "Built Notion records for spare parts and repairs; analysed recurring defects and firmware issues in Excel reports.",
      "Took part in interviews and hiring decisions, trained new staff and gave product training across departments.",
      "Maintained office IT: computers, printers, CCTV, IP phones, switches, LAN, Wi-Fi and DHCP.",
    ],
    stack: [],
  },
  {
    start: "2022",
    end: "Present",
    role: "Independent IT Technician",
    company: "Independent",
    location: "Jakarta",
    type: "Freelance",
    summary: "Hardware and network services for individuals and small offices.",
    highlights: [
      "Computer and laptop diagnostics, repair and upgrades.",
      "Network installation and troubleshooting; CCTV/NVR installation.",
    ],
    stack: [],
  },
  {
    start: "Nov 2020",
    end: "May 2021",
    role: "Technical Product & IT Staff",
    company: "PT Inovasi Teknologi Cemerlang (iTECH)",
    location: "Jakarta",
    type: "Full-time",
    summary: "Technical product knowledge and after-sales support across iTECH's departments.",
    highlights: [
      "Handled RMA, returns, warranty claims and technical service.",
      "Diagnosed product issues and backed up customer service with technical answers.",
    ],
    stack: [],
  },
  {
    start: "Jul 2020",
    end: "Oct 2020",
    role: "Computer Technician",
    company: "Cahaya Komputer",
    location: "Harco Mangga Dua, Jakarta",
    type: "Full-time",
    summary: "Repaired desktops and laptops in a retail service shop.",
    highlights: ["Hardware and software troubleshooting, operating system support and basic network fixes."],
    stack: [],
  },
  {
    start: "Aug 2018",
    end: "Nov 2018",
    role: "IT Intern (vocational internship)",
    company: "Badan Litbang SDM, Ministry of Communication and Informatics",
    location: "Jakarta",
    type: "Internship",
    summary: "Four-month internship (PKL) while studying Computer and Network Engineering at SMK Negeri 54 Jakarta.",
    highlights: [],
    stack: [],
  },
];

const skillGroupsEn = [
  { name: "Frontend", items: ["TypeScript", "React", "Next.js", "Tailwind CSS", "shadcn/ui", "PWA", "Zustand"] },
  { name: "Backend", items: ["Node.js", "MedusaJS", "REST APIs", "WebSockets", "Better Auth", "Python"] },
  { name: "Data", items: ["PostgreSQL", "Redis", "Prisma", "Drizzle ORM", "MySQL", "Meilisearch"] },
  { name: "Infrastructure", items: ["Linux VPS", "Nginx", "PM2", "Cloudflare R2", "GitHub Actions", "Networking", "CCTV/NVR"] },
  { name: "Integrations", items: ["Midtrans", "Biteship", "Ginee", "SeeGPS", "Resend", "Google OAuth"] },
  { name: "Practice", items: ["Requirements analysis", "UML & ERD", "Black-box testing & UAT", "SOPs & documentation", "Team leadership"] },
];

const educationEn = [
  {
    degree: "Bachelor of Information Technology (S.Kom.)",
    school: "Universitas Bina Sarana Informatika",
    period: "2022 – 2026",
    detail: "GPA 3.83 / 4.00, completed while working full-time. Thesis (grade A): headless e-commerce architecture with MedusaJS for B2B2C transactions.",
  },
  {
    degree: "Computer and Network Engineering (TKJ)",
    school: "SMK Negeri 54 Jakarta",
    period: "2017 – 2020",
    detail: "Vocational high school: computer hardware, networking and operating systems.",
  },
];

/** One professional certification (BNSP), then tests and course completions. */
const certificationsEn = [
  { name: "BNSP Certificate of Competence: Intermediate Network Administrator · LSP UBSI", year: "2025" },
  { name: "TOEFL Prediction Test, 640 · UBSI Language Institute", year: "2026" },
  { name: "Code Generation and Optimization Using IBM Granite · IBM SkillsBuild", year: "2025" },
  { name: "Belajar Penggunaan Generative AI · Dicoding", year: "2025" },
  { name: "Exploring Networking with Cisco Packet Tracer · Cisco Networking Academy", year: "2025" },
  { name: "Introduction to Cybersecurity · Cisco Networking Academy", year: "2024" },
  { name: "Programming Essentials in Python (course) · Cisco Networking Academy", year: "2023" },
];

const awardsEn = [{ name: "2nd place, Appropriate Technology (individual), Youth Scientific Paper Competition DKI Jakarta", year: "2018" }];

const languagesEn = [
  { name: "Bahasa Indonesia", level: "Native" },
  { name: "English", level: "TOEFL Prediction 640 (Mar 2026); daily technical reading and writing" },
];

const publicationsEn = [
  {
    title: "Implementasi Arsitektur Headless E-Commerce Menggunakan MedusaJS untuk Mendukung Transaksi B2B2C pada PT Inovasi Teknologi Cemerlang, Jakarta Utara",
    english: "Headless e-commerce architecture with MedusaJS for B2B2C transactions",
    venue: "Integrative Perspectives of Social and Science Journal (IPSSJ), 3(10)",
    year: "2026",
    authors: "Sole author",
    url: "https://ipssj.com/index.php/ojs/article/view/2173",
  },
  {
    title: "Aplikasi Kriptografi Client-Side Berbasis Web Menggunakan Caesar Cipher, Vigenere Cipher, dan AES dengan Dukungan Asisten AI",
    english: "A client-side web cryptography app with Caesar, Vigenère and AES, assisted by AI",
    venue: "Kohesi, 9(3)",
    year: "2025",
    authors: "First author, team of four",
    url: "https://cibangsa.com/index.php/kohesi/article/view/4400",
  },
];

export const experience = localized(experienceEn, merge(experienceEn, experienceId));
export const skillGroups = localized(skillGroupsEn, merge(skillGroupsEn, skillGroupsId));
export const education = localized(educationEn, merge(educationEn, educationId));
export const certifications = localized(certificationsEn, merge(certificationsEn, certificationsId));
export const awards = localized(awardsEn, merge(awardsEn, awardsId));
export const languages = localized(languagesEn, merge(languagesEn, languagesId));
export const publications = localized(publicationsEn, merge(publicationsEn, publicationsId));
