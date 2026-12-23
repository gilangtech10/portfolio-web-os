import { github } from "./activity";
import { profile } from "./profile";
import { research } from "./research";
import { t } from "@/lib/i18n";

export interface Bookmark {
  readonly label: string;
  url: string;
  /** Letters on the tile, and its colour. */
  mark: string;
  color: string;
}

const social = (label: string) => profile.socials.find((s) => s.label === label)?.url ?? "";

/** Start page of the Browser app: Gilang's own pages. */
export const favorites: Bookmark[] = [
  { label: "GitHub", url: github.url, mark: "GH", color: "#24292f" },
  { label: "LinkedIn", url: social("LinkedIn"), mark: "in", color: "#0a66c2" },
  { get label() { return t("Projects", "Proyek"); }, url: "/work", mark: "PR", color: "#1f6feb" },
  { get label() { return t("Journal", "Jurnal"); }, url: "/journal", mark: "JR", color: "#b88700" },
  { get label() { return t("Resume", "CV"); }, url: "/resume", mark: "CV", color: "#d63f28" },
  ...research.slice(0, 1).map((r) => ({ get label() { return t("Thesis paper", "Artikel skripsi"); }, url: r.url, mark: "PA", color: "#4b3fd6" })),
];

/** Sites that work well inside the window (they allow framing). */
export const explore: Bookmark[] = [
  { label: "Wikipedia", url: "https://en.wikipedia.org/", mark: "W", color: "#54595d" },
  { label: "React", url: "https://react.dev/", mark: "Re", color: "#087ea4" },
  { label: "Medusa", url: "https://docs.medusajs.com/", mark: "Me", color: "#18181b" },
  { label: "TypeScript", url: "https://www.typescriptlang.org/", mark: "TS", color: "#3178c6" },
  { label: "Tailwind CSS", url: "https://tailwindcss.com/", mark: "tw", color: "#0284c7" },
  { label: "Drizzle", url: "https://orm.drizzle.team/", mark: "Dz", color: "#3f6212" },
];
