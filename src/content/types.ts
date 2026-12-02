export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "code"; lang: string; code: string; caption?: string }
  | { type: "quote"; text: string; cite?: string }
  | { type: "callout"; title: string; text: string };

export type CoverKind = "invoice" | "chart" | "map" | "shop" | "kanban" | "calendar";

export interface Project {
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  category: string;
  year: number;
  client: string;
  role: string;
  duration: string;
  team: string;
  status: "Live" | "Open source" | "Acquired" | "Internal";
  stack: string[];
  links: { live?: string; repo?: string };
  theme: { bg: string; ink: string; accent: string; soft: string };
  cover: CoverKind;
  metrics: { value: string; label: string }[];
  architecture: { layer: string; items: string[] }[];
  sections: { heading: string; body: string }[];
  challenges: { title: string; body: string }[];
  snippet: { lang: string; file: string; code: string };
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string; // ISO
  readTime: string;
  tags: string[];
  blocks: Block[];
}

export interface Experience {
  start: string;
  end: string;
  role: string;
  company: string;
  location: string;
  type: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface Service {
  id: string;
  index: string;
  name: string;
  kicker: string;
  headline: string;
  description: string;
  price: string;
  timeline: string;
  deliverables: { title: string; detail: string }[];
  idealFor: string[];
}

export interface MailMessage {
  id: string;
  from: string;
  fromEmail: string;
  subject: string;
  preview: string;
  date: string;
  label: "Today" | "Pinned" | "Yesterday" | string;
  body: string[];
  cta?: { label: string; action: "compose" | "projects" | "resume" | "services" };
}
