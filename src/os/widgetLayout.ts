import { t } from "@/lib/i18n";

/** The desktop's widgets, in the order they are placed. */
export const widgetList = [
  { id: "profile", get name() { return t("Profile", "Profil"); }, size: "medium", get hint() { return t("Who I am, and when I'm free", "Profil singkat dan ketersediaan saya"); } },
  { id: "clock", get name() { return t("World Clock", "Jam Dunia"); }, size: "small", get hint() { return t("Jakarta's time next to yours", "Waktu Jakarta di samping waktu Anda"); } },
  { id: "weather", get name() { return t("Weather", "Cuaca"); }, size: "small", get hint() { return t("Right now in Jakarta", "Saat ini di Jakarta"); } },
  { id: "opensource", get name() { return t("Open Source", "Open Source"); }, size: "medium", get hint() { return t("My public projects on GitHub", "Proyek publik saya di GitHub"); } },
  { id: "contributions", get name() { return t("Contributions", "Kontribusi"); }, size: "medium", get hint() { return t("The past year on GitHub", "Setahun terakhir di GitHub"); } },
  { id: "calendar", get name() { return t("Calendar", "Kalender"); }, size: "small", get hint() { return t("Today, and what comes next", "Hari ini, dan berikutnya"); } },
  { id: "music", get name() { return t("Now Playing", "Sedang Diputar"); }, size: "small", get hint() { return t("What's on while I code", "Lagu yang saya putar saat coding"); } },
  { id: "featured", get name() { return t("Featured Work", "Proyek Unggulan"); }, size: "medium", get hint() { return t("One project at a time", "Proyek unggulan, bergantian"); } },
] as const;

export type WidgetId = (typeof widgetList)[number]["id"];

/** Narrower than this and the widgets would cover the desktop icons. */
export const WIDGETS_MIN_W = 1180;

/** Rows are 164px with 12px between them, below a 46px top offset. Two rows always stay. */
const rowsThatFit = (vh: number) => Math.max(2, Math.floor((vh - 50) / 176));

const isSmall = (id: WidgetId) => widgetList.find((w) => w.id === id)!.size === "small";

/** A small widget takes half a row. If one is left over, it goes to the end, so there is no hole in the middle. */
export function tidy(ids: WidgetId[]) {
  const small = ids.filter(isSmall);
  const single = small.length % 2 ? small[small.length - 1] : null;
  return single ? [...ids.filter((id) => id !== single), single] : ids;
}

/** The widgets to show, and the ones there is no room for. */
export function placeWidgets(hidden: WidgetId[], vh = Infinity) {
  const rows = rowsThatFit(vh);
  const shown: WidgetId[] = [];
  const noRoom: WidgetId[] = [];
  let used = 0;
  for (const id of tidy(widgetList.map((w) => w.id).filter((id) => !hidden.includes(id)))) {
    used += isSmall(id) ? 0.5 : 1;
    (Math.ceil(used) <= rows ? shown : noRoom).push(id);
  }
  return { shown, noRoom };
}
