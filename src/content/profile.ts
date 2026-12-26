// Real profile data. Every claim here comes from the private resume master
// (docs/, not committed): keep numbers documented and statuses honest.
// Indonesian: id/profile.ts.

import { localized, merge } from "@/lib/i18n";
import { profileId } from "./id/profile";

const profileEn = {
  name: "Gilang Ramadhan",
  firstName: "Gilang",
  initials: "GR",
  /** Name of the site as shown on the lock screen, in Settings, the Terminal and the installed app. */
  osName: "Gilang Portfolio",
  /** For tight spots: under the installed app icon and in the lock screen status bar. */
  osShortName: "Portfolio",
  /** Short lowercase handle used for the Terminal prompt. */
  handle: "gilang",
  role: "Full-Stack Developer",
  /** Path to a portrait in /public, shown in colour. Null = placeholder. */
  photo: "/gilang.jpg" as string | null,
  headline: "I develop web applications and business systems for commerce, logistics and internal operations.",
  shortBio:
    "Full-stack developer in Jakarta with more than six years of experience in IT. I develop e-commerce platforms and ERP systems, and manage the Linux servers they run on.",
  bio: [
    "I am a full-stack developer based in Jakarta. At PT Inovasi Teknologi Cemerlang (iTECH) I develop the company's commerce platform, which is currently in staging. As a freelancer I am building an operations ERP for PT Julindo, a transport and logistics company.",
    "I have worked in IT since 2020, first as a computer technician and later as Head of IT, leading a division of about six people. Handling warranty claims, product returns and office infrastructure gave me a practical understanding of daily business operations, which I apply when designing software.",
  ],
  location: "Jakarta, Indonesia",
  timezone: "Asia/Jakarta",
  timezoneLabel: "GMT+7",
  coords: { lat: -6.2088, lon: 106.8456, city: "Jakarta" },
  email: "gilangrmdn.tech@gmail.com",
  /** Two-page resume PDF in /public, printed from /resume. Regenerate it when the resume changes. */
  resumePdf: "/Gilang-Ramadhan-Resume.pdf",
  availability: "Open to work & freelance",
  availabilityDetail: "Currently full-time at iTECH, open to new roles and freelance projects",
  socials: [
    { label: "GitHub", handle: "@gilangtech10", url: "https://github.com/gilangtech10" },
    { label: "LinkedIn", handle: "in/gilang-rmdnz", url: "https://www.linkedin.com/in/gilang-rmdnz" },
  ],
  stats: [
    { value: "6+", label: "Years in IT" },
    { value: "~6", label: "Team members led as Head of IT" },
    { value: "2", label: "Published papers" },
    { value: "3.83", label: "GPA out of 4.00, Bachelor of IT" },
  ],
  /** How the career went, oldest first. The full record is in resume.ts. */
  path: [
    { period: "2020", role: "Computer Technician", place: "Cahaya Computer", body: "Diagnosed and repaired desktops and laptops." },
    { period: "2020 – 2021", role: "Technical Product & IT Staff", place: "iTECH", body: "Handled product diagnostics, warranty claims and returns." },
    { period: "2021 – 2026", role: "Head of IT Division", place: "iTECH", body: "Led about six people in technical service, customer support and marketplace administration." },
    { period: "2026 – now", role: "Full-Stack Developer", place: "iTECH", body: "Developing the company's commerce platform: four web apps on one backend." },
  ],
  principles: [
    {
      title: "Understand the workflow first",
      body: "Before designing the system, I study how its users work today, from the warranty desk to dispatchers and drivers.",
    },
    {
      title: "Report progress accurately",
      body: "I state clearly whether a system is a prototype, in staging or in production, and only quote figures that have been measured.",
    },
    {
      title: "End-to-end responsibility",
      body: "I handle the database, API, interface, server deployment and later fixes, so clients have one point of contact.",
    },
  ],
  now: [
    { label: "Full-time", value: "iTECH B2B2C commerce platform, in staging" },
    { label: "Freelance", value: "Operations ERP for PT Julindo (staging) and a booking app demo for Relax Travel" },
    { label: "Design", value: "UI/UX design for a restaurant ordering app" },
    { label: "Based in", value: "Jakarta, Indonesia (GMT+7)" },
  ],
};

export type Profile = typeof profileEn;

export const profile: Profile = localized(profileEn, merge(profileEn, profileId));
