import { t } from "@/lib/i18n";

export interface OpenSource {
  repo: string;
  name: string;
  /** The letters on its icon, and the icon's two colours. */
  mark: string;
  colors: readonly [string, string];
  readonly text: string;
}

/** The public repositories, as the Open Source widget shows them. The pictures are public/shots/open-source/<repo>.avif. */
export const openSource: OpenSource[] = [
  { repo: "budget-management", name: "Dompetku", mark: "Rp", colors: ["#1f9d55", "#34c759"], get text() { return t("Personal finance app for mobile", "Aplikasi keuangan pribadi di ponsel"); } },
  { repo: "job-search-scraping", name: "LokerDesk", mark: "LD", colors: ["#e8590c", "#ff9f0a"], get text() { return t("Job listings from seven portals", "Lowongan dari tujuh portal kerja"); } },
  { repo: "cv-builder", name: "CV Builder", mark: "CV", colors: ["#8e44ec", "#bf5af2"], get text() { return t("ATS-friendly CV builder", "Pembuat CV yang ramah ATS"); } },
  { repo: "portfolio-web-os", name: "GilangOS", mark: "OS", colors: ["#0a84ff", "#5e5ce6"], get text() { return t("Source code of this portfolio", "Source code portofolio ini"); } },
];
