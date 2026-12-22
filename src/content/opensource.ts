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
  { repo: "budget-management", name: "Dompetku", mark: "Rp", colors: ["#1f9d55", "#34c759"], get text() { return t("Personal finance for the phone", "Keuangan pribadi di ponsel"); } },
  { repo: "job-search-scraping", name: "LokerDesk", mark: "LD", colors: ["#e8590c", "#ff9f0a"], get text() { return t("Seven job portals in one table", "Tujuh portal lowongan dalam satu tabel"); } },
  { repo: "cv-builder", name: "CV Builder", mark: "CV", colors: ["#8e44ec", "#bf5af2"], get text() { return t("ATS-friendly CVs, tailored per job", "CV ramah ATS, disesuaikan per lowongan"); } },
  { repo: "portfolio-web-os", name: "GilangOS", mark: "OS", colors: ["#0a84ff", "#5e5ce6"], get text() { return t("The portfolio you are looking at", "Portofolio yang sedang Anda buka"); } },
];
