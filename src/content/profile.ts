// Real profile data. Every claim here comes from the private resume master
// (docs/, not committed): keep numbers documented and statuses honest.
// Indonesian: id/profile.ts.

import { localized, merge } from "@/lib/i18n";
import { profileId } from "./id/profile";

const profileEn = {
  name: "Gilang Ramadhan",
  firstName: "Gilang",
  initials: "GR",
  /** Name of the desktop "operating system" shown in the boot screen, menu bar and Terminal. */
  osName: "GilangOS",
  /** Short lowercase handle used for the Terminal prompt. */
  handle: "gilang",
  role: "Full-Stack Developer",
  /** Path to a portrait in /public, shown in colour. Null = placeholder. */
  photo: "/gilang.jpg" as string | null,
  headline: "I build web applications and business systems that solve real operational problems.",
  shortBio:
    "Full-stack developer in Jakarta. I build commerce platforms, ERP workflows and the infrastructure they run on, from the database schema to deployment on Linux.",
  bio: [
    "I'm Gilang, a full-stack developer based in Jakarta. I started in 2020 as a computer technician, moved into technical product and IT work at PT Inovasi Teknologi Cemerlang (iTECH), and later led its IT division, a team of about six across marketplace administration, customer service and technical service, before moving into full-stack development in 2026.",
    "Today I build iTECH's B2B2C commerce platform: four progressive web apps for customers, admins, sales and delivery on MedusaJS and Next.js, with dealer pricing, digital warranty registration and integrations with Midtrans, Biteship and the company's existing ERP. It currently runs in staging. Alongside it I build business systems for clients, including an operations ERP for PT Julindo, a transport and logistics company.",
    "Years on the warranty desk and the office network taught me to start from how people actually work. I hold a Bachelor's degree in Information Technology from Universitas Bina Sarana Informatika and have published two papers, on headless commerce and on client-side cryptography.",
  ],
  location: "Jakarta, Indonesia",
  timezone: "Asia/Jakarta",
  timezoneLabel: "GMT+7",
  coords: { lat: -6.2088, lon: 106.8456, city: "Jakarta" },
  email: "gramadhan2511@gmail.com",
  /** Two-page résumé PDF in /public, printed from /resume. Regenerate it when the résumé changes. */
  resumePdf: "/Gilang-Ramadhan-Resume.pdf",
  availability: "Open to opportunities",
  availabilityDetail: "Full-time at iTECH, open to conversations about new roles",
  socials: [
    { label: "GitHub", handle: "@gilangtech10", url: "https://github.com/gilangtech10" },
    { label: "LinkedIn", handle: "in/gilang-rmdnz", url: "https://www.linkedin.com/in/gilang-rmdnz" },
  ],
  stats: [
    { value: "6+", label: "Years in IT" },
    { value: "4", label: "PWAs in the iTECH platform" },
    { value: "2", label: "Published papers" },
    { value: "3.83", label: "GPA, B.IT (S.Kom.)" },
  ],
  principles: [
    {
      title: "Start from the real workflow",
      body: "Warranty desks, dispatchers and drivers already have a way of working. I map it before drawing a single table.",
    },
    {
      title: "Say what state it's in",
      body: "Prototype, staging and production mean different things. I label them honestly and don't claim numbers I haven't measured.",
    },
    {
      title: "Own the whole path",
      body: "Schema, API, interface, the Linux server it runs on and the fixes afterwards. Fewer handoffs, fewer surprises.",
    },
  ],
  now: [
    { label: "At work", value: "iTECH B2B2C commerce platform, in staging" },
    { label: "Freelance", value: "ERP for PT Julindo (staging) and a travel app demo for Relax Travel" },
    { label: "Designing", value: "UI/UX for a restaurant ordering app" },
    { label: "Based in", value: "Jakarta, Indonesia (GMT+7)" },
  ],
  funFacts: [
    { value: "963", label: "Commits on the iTECH platform since Aug 2026" },
    { value: "~6", label: "People led as Head of IT" },
    { value: "28", label: "Black-box test scenarios passed (thesis)" },
    { value: "86.3%", label: "UAT score from 50 respondents (thesis)" },
  ],
};

export type Profile = typeof profileEn;

export const profile: Profile = localized(profileEn, merge(profileEn, profileId));
