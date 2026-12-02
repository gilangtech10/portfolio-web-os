import type { Experience } from "./types";

// Illustrative career history — replace with your own records.
export const experience: Experience[] = [
  {
    start: "2024",
    end: "Present",
    role: "Independent Full Stack Consultant",
    company: "Wiratama Studio",
    location: "Jakarta · Remote",
    type: "Self-employed",
    summary: "Helping seed and Series A teams ship their first reliable version — architecture, hands-on build and hiring support.",
    highlights: [
      "Led Ledgerly from empty repo to 3,000 paying workspaces.",
      "Ran architecture reviews for 6 startups; two avoided costly rewrites.",
      "Maintain Taskflow, an open-source local-first kanban (6.4k stars).",
    ],
    stack: ["Next.js", "tRPC", "PostgreSQL", "AWS"],
  },
  {
    start: "2022",
    end: "2024",
    role: "Senior Full Stack Engineer",
    company: "Nusapay",
    location: "Jakarta",
    type: "Full-time",
    summary: "Payments platform for 40,000 Indonesian merchants. Owned the merchant dashboard and parts of the payment orchestration service.",
    highlights: [
      "Rebuilt the merchant dashboard in Next.js; p95 load from 4.2s to 0.9s.",
      "Designed idempotent payment APIs — duplicate charges dropped to zero.",
      "Mentored 5 engineers; introduced RFCs and on-call runbooks.",
    ],
    stack: ["React", "Go", "PostgreSQL", "Kafka"],
  },
  {
    start: "2020",
    end: "2022",
    role: "Full Stack Engineer",
    company: "Pulse Analytics",
    location: "Singapore · Remote",
    type: "Full-time",
    summary: "Real-time observability start-up. Built the ingestion pipeline and live dashboards.",
    highlights: [
      "Migrated storage to ClickHouse: 11× cheaper, queries 100× faster.",
      "Built a WebSocket fan-out rendering 60fps live charts.",
      "Introduced per-tenant rate limits that ended noisy-neighbour incidents.",
    ],
    stack: ["Go", "ClickHouse", "React", "Kubernetes"],
  },
  {
    start: "2018",
    end: "2020",
    role: "Backend Engineer",
    company: "Kirim Logistics",
    location: "Jakarta",
    type: "Full-time",
    summary: "Same-day delivery platform. Built routing, tracking and the offline-first driver app.",
    highlights: [
      "Routing service cut average route distance by 23%.",
      "Offline-first driver app with 99.2% proof-of-delivery sync.",
      "Handled 2M GPS events per day on a modest PostGIS cluster.",
    ],
    stack: ["NestJS", "PostGIS", "React Native", "Redis"],
  },
  {
    start: "2017",
    end: "2018",
    role: "Frontend Developer",
    company: "Studio Rana",
    location: "Bandung",
    type: "Full-time",
    summary: "Digital agency building websites and web apps for local brands.",
    highlights: [
      "Shipped 14 client sites and 3 internal tools.",
      "Built the studio's first component library and design tokens.",
    ],
    stack: ["JavaScript", "React", "Sass", "Laravel"],
  },
  {
    start: "2016",
    end: "2017",
    role: "Software Engineering Intern",
    company: "Tani Digital",
    location: "Bandung",
    type: "Internship",
    summary: "Agri-tech start-up connecting farmers with buyers.",
    highlights: ["Built an SMS price-alert service used by 2,000 farmers.", "Wrote the team's first automated test suite."],
    stack: ["PHP", "MySQL", "jQuery"],
  },
];

export const skillGroups = [
  { name: "Frontend", items: ["TypeScript", "React", "Next.js", "Tailwind CSS", "Motion", "React Native", "Accessibility"] },
  { name: "Backend", items: ["Node.js", "NestJS", "Go", "tRPC", "GraphQL", "REST", "WebSockets"] },
  { name: "Data", items: ["PostgreSQL", "Redis", "ClickHouse", "Prisma", "Drizzle", "Kafka", "Meilisearch"] },
  { name: "Cloud & DevOps", items: ["AWS", "GCP", "Docker", "Kubernetes", "Terraform", "GitHub Actions", "Vercel"] },
  { name: "Practice", items: ["System design", "Testing (Vitest, Playwright)", "Observability", "Code review", "Mentoring"] },
];

export const education = [
  {
    degree: "B.Sc. Computer Science",
    school: "Universitas Teknologi Nusantara",
    period: "2012 — 2016",
    detail: "GPA 3.78 / 4.00 · Thesis: Offline synchronisation for low-connectivity mobile apps",
  },
];

export const certifications = [
  { name: "AWS Certified Solutions Architect – Associate", year: "2025" },
  { name: "Certified Kubernetes Application Developer (CKAD)", year: "2023" },
  { name: "Google Cloud Professional Developer", year: "2022" },
];

export const languages = [
  { name: "Bahasa Indonesia", level: "Native" },
  { name: "English", level: "Professional (C1)" },
  { name: "Japanese", level: "Conversational (N4)" },
];

export const awards = [
  { name: "Hackathon Jakarta — 1st place (fintech track)", year: "2023" },
  { name: "Speaker, JSConf Asia — 'Local-first in practice'", year: "2025" },
];
