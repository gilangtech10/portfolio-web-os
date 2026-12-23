import { github } from "./activity";
import type { LogoId } from "./logos";
import { profile } from "./profile";
import { research } from "./research";
import { t } from "@/lib/i18n";

export interface Bookmark {
  readonly label: string;
  url: string;
  /** The site's own logo, or a page icon where there is none. */
  logo?: LogoId;
}

const social = (label: string) => profile.socials.find((s) => s.label === label)?.url ?? "";

/** Start page of the Browser app: Gilang's own pages. */
export const favorites: Bookmark[] = [
  { label: "GitHub", url: github.url, logo: "github" },
  { label: "LinkedIn", url: social("LinkedIn"), logo: "linkedin" },
  { get label() { return t("Projects", "Proyek"); }, url: "/work" },
  { get label() { return t("Journal", "Jurnal"); }, url: "/journal" },
  { get label() { return t("Resume", "CV"); }, url: "/resume" },
  ...research.slice(0, 1).map((r) => ({ get label() { return t("Thesis paper", "Artikel skripsi"); }, url: r.url })),
];

/** Sites that work well inside the window (they allow framing). */
export const explore: Bookmark[] = [
  { label: "Wikipedia", url: "https://en.wikipedia.org/", logo: "wikipedia" },
  { label: "React", url: "https://react.dev/", logo: "react" },
  { label: "Medusa", url: "https://docs.medusajs.com/", logo: "medusa" },
  { label: "TypeScript", url: "https://www.typescriptlang.org/", logo: "typescript" },
  { label: "Tailwind CSS", url: "https://tailwindcss.com/", logo: "tailwindcss" },
  { label: "Drizzle", url: "https://orm.drizzle.team/", logo: "drizzle" },
];
