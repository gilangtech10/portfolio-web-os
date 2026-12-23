export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "code"; lang: string; code: string; caption?: string }
  | { type: "quote"; text: string; cite?: string }
  | { type: "callout"; title: string; text: string };

export type CoverKind = "invoice" | "chart" | "map" | "shop" | "kanban" | "calendar";

/** Where a project really is. Never call something live that isn't. */
export type ProjectStatus = "Staging" | "In development" | "Demo" | "Published" | "Personal tool";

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
  status: ProjectStatus;
  stack: string[];
  /** `liveLabel` names what the live link is (e.g. "Staging site", "Demo"). */
  links: { live?: string; liveLabel?: string; repo?: string; paper?: string };
  /** Shown when the source can't be shared, e.g. company or client code. */
  confidential?: string;
  theme: { bg: string; ink: string; accent: string; soft: string };
  cover: CoverKind;
  /** The case study itself, for someone who hires: plain words, short. The fields below are the technical depth behind it. */
  brief: { overview: string; did: string[]; result: string };
  /** Documented scope facts (counts, sizes), not invented impact numbers. */
  metrics: { value: string; label: string }[];
  architecture: { layer: string; items: string[] }[];
  sections: { heading: string; body: string }[];
  challenges: { title: string; body: string }[];
  /** Only for code Gilang owns and may publish. */
  snippet?: { lang: string; file: string; code: string };
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string; // ISO
  readTime: string;
  tags: string[];
  /** The screen it is about: a project, and one of its shots in gallery.ts. */
  cover: { project: string; shot: string };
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

export interface MailMessage {
  /** Said differently on a phone, where there is no desktop. */
  onPhone?: { subject: string; body: string[] };
  id: string;
  from: string;
  fromEmail: string;
  subject: string;
  preview: string;
  date: string;
  label: "Today" | "Pinned" | "Yesterday" | string;
  body: string[];
  cta?: { label: string; action: "compose" | "projects" | "resume" };
}
