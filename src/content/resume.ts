import type { Experience } from "./types";
import { localized, merge } from "@/lib/i18n";
import { awardsId, certificationsId, educationId, experienceId, languagesId, publicationsId, resumeIntroId, skillGroupsId } from "./id/resume";

// The career as in the Full-Stack Developer CV of December 2026 (docs/resumecv/, not committed): same roles,
// dates and facts. Two things differ on purpose: the phone number stays off the site, and the LKIR first
// place is left out because its certificate is lost. Never add unverified items.

/** What the role line and the opening paragraph of the resume say. */
const resumeIntroEn = {
  focus: "E-Commerce, ERP & System Integration",
  summary:
    "Full-Stack Developer with 6+ years of combined IT experience spanning software development, infrastructure, operations, and technical leadership. Experienced in building B2B2C e-commerce platforms and custom ERP systems using Next.js, TypeScript, Node.js, MedusaJS, PostgreSQL, and Redis. Developed four interconnected Progressive Web Apps and independently built core logistics ERP workflows covering fleet management, dispatch, GPS tracking, and operational reporting. Previously served as Head of IT Division.",
};

const experienceEn: Experience[] = [
  {
    start: "Aug 2026",
    end: "Present",
    role: "Full-Stack Developer",
    company: "PT Inovasi Teknologi Cemerlang (iTECH)",
    location: "Jakarta",
    type: "Full-time",
    summary: "",
    highlights: [
      "Develop an integrated B2B2C headless commerce platform using Next.js, Node.js, and MedusaJS v2, comprising four Progressive Web Apps (PWAs) for customers, administrators, sales representatives, and delivery personnel.",
      "Implement business logic for customer segmentation, dynamic pricing, negotiated pricing, dealer management, cashback, and promotional campaigns.",
      "Build RESTful APIs for order and warranty integration with a Java-based desktop ERP and integrate Ginee for omnichannel product data retrieval.",
      "Integrate Midtrans, Biteship, Google OAuth, Resend, and Centrifugo for payment processing, logistics, authentication, and real-time messaging.",
      "Developed a digital warranty registration system with camera-based serial number scanning and multi-product registration, replacing manual single-product entry.",
      "Manage staging infrastructure and application deployment using PostgreSQL, Redis, Linux VPS, Nginx, PM2, Cloudflare R2, and GitHub CI.",
    ],
    stack: [],
  },
  {
    start: "Jun 2026",
    end: "Present",
    role: "Freelance Full-Stack Developer",
    company: "PT Julindo",
    location: "Serang, Banten",
    type: "Freelance",
    summary: "",
    highlights: [
      "Independently develop a custom ERP system for transportation and logistics, now in staging, using Next.js, React, TypeScript, PostgreSQL, and Prisma.",
      "Build integrated workflows covering order management, fleet dispatch, driver assignments, vehicle inspections, and proof of delivery.",
      "Implement role-based access control (RBAC) across eight user roles, driver safety checks, and travel allowance approval workflows.",
      "Integrate SeeGPS API, WebSockets, and Cloudflare R2 for vehicle tracking, real-time communication, document storage, and automated operational reporting.",
    ],
    stack: [],
  },
  {
    start: "Nov 2021",
    end: "Aug 2026",
    role: "Head of IT Division",
    company: "PT Inovasi Teknologi Cemerlang (iTECH)",
    location: "Jakarta",
    type: "Full-time",
    summary: "",
    highlights: [
      "Led a team of approximately six employees across technical services, customer support, and marketplace administration.",
      "Co-developed standard operating procedures (SOPs) for warranty claims, RMA, product returns, repairs, and spare parts management.",
      "Established Notion-based operational records and produced Excel reports to identify recurring product defects and firmware issues.",
      "Managed office IT infrastructure, staff onboarding, technical training, and cross-functional coordination.",
    ],
    stack: [],
  },
  {
    start: "Nov 2020",
    end: "Nov 2021",
    role: "Technical Product & IT Staff",
    company: "PT Inovasi Teknologi Cemerlang (iTECH)",
    location: "Jakarta",
    type: "Full-time",
    summary: "",
    highlights: [
      "Diagnosed technical product issues, handled warranty claims and product returns, and coordinated repair services.",
      "Provided technical product support to internal departments and assisted with IT infrastructure maintenance.",
    ],
    stack: [],
  },
  {
    start: "Jun 2020",
    end: "Nov 2020",
    role: "Computer Technician",
    company: "Cahaya Computer",
    location: "Jakarta",
    type: "Full-time",
    summary: "",
    highlights: ["Diagnosed and repaired desktops and laptops; troubleshot hardware, software, operating system and basic network problems."],
    stack: [],
  },
];

const skillGroupsEn = [
  { name: "Programming Languages", items: ["JavaScript", "TypeScript", "Python", "Java", "PHP", "SQL"] },
  { name: "Frontend", items: ["React.js", "Next.js", "Tailwind CSS", "Alpine.js", "HTML5", "CSS3", "SSR", "PWA"] },
  { name: "Backend", items: ["Node.js", "MedusaJS v2", "RESTful APIs", "Webhooks", "WebSockets", "Centrifugo"] },
  { name: "Databases & ORM", items: ["PostgreSQL", "Redis", "Prisma", "Meilisearch"] },
  { name: "Cloud & DevOps", items: ["Linux", "Nginx", "PM2", "Git", "GitHub CI", "Cloudflare R2", "Cloudflare Tunnel"] },
  { name: "API & Integrations", items: ["ERP Integration", "Midtrans", "Biteship", "Ginee", "SeeGPS API", "Google OAuth", "Resend"] },
  { name: "Testing & Security", items: ["Functional Testing", "UAT", "RBAC", "Better Auth", "OAuth 2.0", "Input Validation"] },
  { name: "Familiar With", items: ["Express.js", "Laravel", "Docker", "GitHub Actions", "Drizzle ORM", "Postman", "Playwright"] },
];

const educationEn = [
  {
    degree: "Bachelor of Information Technology (S.Kom.)",
    school: "Universitas Bina Sarana Informatika (UBSI)",
    period: "Sep 2022 – Sep 2026",
    detail: "GPA 3.83/4.00; thesis grade A. Thesis: Implementation of Headless E-Commerce Architecture Using MedusaJS to Support B2B2C Transactions at PT Inovasi Teknologi Cemerlang, North Jakarta.",
  },
  {
    degree: "Computer and Network Engineering (TKJ)",
    school: "SMK Negeri 54 Jakarta",
    period: "Jun 2017 – Jun 2020",
    detail: "",
  },
];

/** The ones on the CV. The Certificates app has them all. PCAP is the course, not the exam: keep saying so. */
const certificationsEn = [
  { name: "Network Administrator Madya · BNSP", year: "2025" },
  { name: "Code Generation and Optimization Using IBM Granite · IBM SkillsBuild", year: "2025" },
  { name: "Introduction to Cybersecurity · Cisco Networking Academy", year: "2024" },
  { name: "PCAP: Programming Essentials in Python (course) · Cisco Networking Academy & OpenEDG Python Institute", year: "2023" },
];

const awardsEn = [{ name: "2nd Place, Lomba Karya Ilmiah Remaja (LKIR), DKI Jakarta", year: "2018" }];

const languagesEn = [
  { name: "Indonesian", level: "Native" },
  { name: "English", level: "TOEFL Prediction Test: 640 (March 2026), Universitas Bina Sarana Informatika" },
];

const publicationsEn = [
  {
    title: "Implementasi Arsitektur Headless E-Commerce Menggunakan MedusaJS untuk Mendukung Transaksi B2B2C pada PT Inovasi Teknologi Cemerlang, Jakarta Utara",
    english: "Headless e-commerce architecture with MedusaJS for B2B2C transactions",
    venue: "Integrative Perspectives of Social and Science Journal (IPSSJ), 3(10), 972–983",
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

export const resumeIntro = localized(resumeIntroEn, merge(resumeIntroEn, resumeIntroId));
export const experience = localized(experienceEn, merge(experienceEn, experienceId));
export const skillGroups = localized(skillGroupsEn, merge(skillGroupsEn, skillGroupsId));
export const education = localized(educationEn, merge(educationEn, educationId));
export const certifications = localized(certificationsEn, merge(certificationsEn, certificationsId));
export const awards = localized(awardsEn, merge(awardsEn, awardsId));
export const languages = localized(languagesEn, merge(languagesEn, languagesId));
export const publications = localized(publicationsEn, merge(publicationsEn, publicationsId));
