// All personal data below is fictional placeholder content.
// Replace it with your own details before publishing.

export const profile = {
  name: "Arka Wiratama",
  firstName: "Arka",
  initials: "AW",
  role: "Full Stack Developer",
  /** Path to a portrait in /public (e.g. "/me.jpg"). Shown in black & white. Null = placeholder. */
  photo: null as string | null,
  headline: "I build calm, fast software — from the database schema to the last pixel.",
  shortBio:
    "Full stack developer based in Jakarta. I design and ship web products end to end: APIs, data models, interfaces, and the infrastructure that keeps them running.",
  bio: [
    "I'm Arka, a full stack developer with eight years of experience turning messy problems into dependable software. I've worked across fintech, logistics, and SaaS — usually on small teams where the same person writes the migration, the API, and the button that calls it.",
    "My sweet spot is the seam between product and infrastructure: designing a data model that makes the UI obvious, or reshaping an interface so the backend can stay simple. I care about latency budgets, accessible components, boring deployments, and documentation someone will actually read.",
    "Outside of client work I maintain a few open-source libraries, write field notes about the trade-offs I run into, and spend too much time tuning my terminal.",
  ],
  location: "Jakarta, Indonesia",
  timezone: "Asia/Jakarta",
  timezoneLabel: "GMT+7",
  coords: { lat: -6.2088, lon: 106.8456, city: "Jakarta" },
  email: "hello@arkawiratama.dev",
  phone: "+62 812 0000 2026",
  availability: "Available for projects",
  availabilityDetail: "Booking new work from February 2027",
  socials: [
    { label: "GitHub", handle: "@arkawiratama", url: "https://github.com/" },
    { label: "LinkedIn", handle: "in/arkawiratama", url: "https://www.linkedin.com/" },
    { label: "X", handle: "@arkabuilds", url: "https://x.com/" },
    { label: "Read.cv", handle: "arka", url: "https://read.cv/" },
  ],
  stats: [
    { value: "8+", label: "Years shipping" },
    { value: "42", label: "Products launched" },
    { value: "1.2k", label: "Commits this year" },
    { value: "99.95%", label: "Avg. uptime kept" },
  ],
  principles: [
    {
      title: "Model the data first",
      body: "A clear schema makes the interface obvious and the API boring — in the best way.",
    },
    {
      title: "Ship small, ship often",
      body: "Feature flags, tiny pull requests and fast rollbacks beat big-bang releases every time.",
    },
    {
      title: "Measure what users feel",
      body: "p95 latency, error budgets and accessibility audits matter more than lighthouse vanity.",
    },
  ],
  now: [
    { label: "Building", value: "Pulse v2 — moving ingestion to ClickHouse" },
    { label: "Reading", value: "Designing Data-Intensive Applications (again)" },
    { label: "Learning", value: "Rust for CLI tooling" },
    { label: "Listening", value: "Lo-fi beats & Nujabes" },
  ],
  funFacts: [
    { value: "3,140", label: "Cups of coffee logged" },
    { value: "212", label: "PRs merged in 2026" },
    { value: "9", label: "Cities worked remotely" },
    { value: "0", label: "Friday deploys regretted" },
  ],
};

export type Profile = typeof profile;
