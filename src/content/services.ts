import type { Service } from "./types";

export const services: Service[] = [
  {
    id: "mvp",
    index: "01",
    name: "MVP Build",
    kicker: "Fixed scope",
    headline: "From idea to a product people can pay for.",
    description:
      "A focused build for founders who need a production-ready first version: data model, API, interface, payments and deployment — without the rewrite six months later.",
    price: "From $12k",
    timeline: "6 – 10 weeks",
    deliverables: [
      { title: "Product & data model workshop", detail: "Map the core flows and the schema that supports them" },
      { title: "Full stack build", detail: "Next.js front end, typed API, PostgreSQL, auth and billing" },
      { title: "Launch & handover", detail: "CI/CD, monitoring, docs and a recorded walkthrough" },
    ],
    idealFor: ["Pre-seed & seed founders", "Internal tools with real users", "Validated ideas that need to ship"],
  },
  {
    id: "scale",
    index: "02",
    name: "Scale & Optimise",
    kicker: "Audit + fix",
    headline: "Make the product you have fast and dependable.",
    description:
      "For teams whose product works but strains: slow pages, flaky deploys, rising cloud bills. I audit, prioritise, and fix the issues that move the needle.",
    price: "From $6k",
    timeline: "3 – 5 weeks",
    deliverables: [
      { title: "Performance & architecture audit", detail: "Profiling, query analysis and a ranked list of fixes" },
      { title: "Hands-on improvements", detail: "Caching, indexing, bundle size, background jobs" },
      { title: "Guardrails", detail: "Dashboards, SLO alerts and regression budgets in CI" },
    ],
    idealFor: ["Series A teams", "Apps with growing traffic", "Teams without a platform engineer"],
  },
  {
    id: "partner",
    index: "03",
    name: "Ongoing Partner",
    kicker: "Monthly retainer",
    headline: "A senior engineer on your team, without the hiring cycle.",
    description:
      "A flexible monthly engagement for product teams that need senior hands on architecture, reviews and the tricky features nobody wants to start.",
    price: "From $5k / month",
    timeline: "3 month minimum",
    deliverables: [
      { title: "Architecture & code review", detail: "RFCs, reviews and pairing with your engineers" },
      { title: "Feature delivery", detail: "Own complex features end to end" },
      { title: "Team growth", detail: "Hiring loops, onboarding docs and mentoring" },
    ],
    idealFor: ["Small product teams", "Agencies needing senior backup", "CTOs stretched too thin"],
  },
];

export const process = [
  { step: "01", title: "Discover", detail: "A 45-minute call to understand goals, constraints and what success looks like." },
  { step: "02", title: "Plan", detail: "A written proposal with scope, milestones, risks and a fixed price or rate." },
  { step: "03", title: "Build", detail: "Weekly demos, a shared board and preview deployments for every change." },
  { step: "04", title: "Launch", detail: "Production rollout, monitoring, documentation and a clean handover." },
];

export const faqs = [
  {
    q: "Do you work with existing codebases?",
    a: "Yes — most of my work starts with an existing product. I begin with a short audit so we agree on what to keep, fix or replace.",
  },
  {
    q: "What does a typical week look like?",
    a: "Async updates on Monday and Thursday, a live demo on Friday, and a shared board you can check any time. I overlap with Asia and Europe working hours.",
  },
  {
    q: "Who owns the code?",
    a: "You do, from the first commit. Everything lives in your repositories and cloud accounts.",
  },
  {
    q: "Can you help us hire?",
    a: "Happily. I can write job specs, design a take-home task and sit in on technical interviews.",
  },
];
