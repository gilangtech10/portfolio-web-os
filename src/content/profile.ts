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
    "I'm a full-stack developer in Jakarta. I build the commerce platform of PT Inovasi Teknologi Cemerlang (iTECH), now in staging, and as a freelancer an operations ERP for PT Julindo, a transport and logistics company.",
    "Before that I spent six years in IT, from repairing computers to leading a division of about six people. The warranty desk and the office network taught me to start from how people actually work, and that is still how I begin a project.",
  ],
  location: "Jakarta, Indonesia",
  timezone: "Asia/Jakarta",
  timezoneLabel: "GMT+7",
  coords: { lat: -6.2088, lon: 106.8456, city: "Jakarta" },
  email: "gramadhan2511@gmail.com",
  /** Two-page resume PDF in /public, printed from /resume. Regenerate it when the resume changes. */
  resumePdf: "/Gilang-Ramadhan-Resume.pdf",
  availability: "Open to work & freelance",
  availabilityDetail: "Full-time at iTECH, open to new roles and freelance projects",
  socials: [
    { label: "GitHub", handle: "@gilangtech10", url: "https://github.com/gilangtech10" },
    { label: "LinkedIn", handle: "in/gilang-rmdnz", url: "https://www.linkedin.com/in/gilang-rmdnz" },
  ],
  stats: [
    { value: "6+", label: "Years in IT" },
    { value: "~6", label: "People led as Head of IT" },
    { value: "2", label: "Published papers" },
    { value: "3.83", label: "GPA, B.IT (S.Kom.)" },
  ],
  /** How the career went, oldest first. The full record is in resume.ts. */
  path: [
    { period: "2020", role: "Computer Technician", place: "Cahaya Computer", body: "Repaired desktops and laptops in a service shop." },
    { period: "2020 – 2021", role: "Technical Product & IT Staff", place: "iTECH", body: "Handled warranty claims, returns and technical service." },
    { period: "2021 – 2026", role: "Head of IT Division", place: "iTECH", body: "Led about six people in marketplace, customer and technical service." },
    { period: "2026 – now", role: "Full-Stack Developer", place: "iTECH", body: "Building the company's commerce platform, four web apps on one backend." },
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
};

export type Profile = typeof profileEn;

export const profile: Profile = localized(profileEn, merge(profileEn, profileId));
