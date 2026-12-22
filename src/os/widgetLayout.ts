import { t } from "@/lib/i18n";

/** The desktop's widgets, in the order they are placed: what a recruiter or a client looks for comes first. */
export const widgetList = [
  { id: "profile", get name() { return t("Profile", "Profil"); }, size: "medium", get hint() { return t("Who I am, my resume and a way to reach me", "Siapa saya, CV, dan cara menghubungi saya"); } },
  { id: "featured", get name() { return t("Featured Work", "Proyek Unggulan"); }, size: "medium", get hint() { return t("One project at a time", "Proyek unggulan, bergantian"); } },
  { id: "experience", get name() { return t("Experience", "Pengalaman"); }, size: "small", get hint() { return t("My years in IT and latest roles", "Lama di bidang IT dan posisi terakhir"); } },
  { id: "calendar", get name() { return t("Availability", "Ketersediaan"); }, size: "small", get hint() { return t("Jakarta's time, and when I'm online", "Waktu Jakarta, dan kapan saya online"); } },
  { id: "contributions", get name() { return "GitHub"; }, size: "medium", get hint() { return t("The past year, and my public projects", "Setahun terakhir, dan proyek publik saya"); } },
  { id: "opensource", get name() { return t("Open Source", "Open Source"); }, size: "medium", get hint() { return t("My public projects, one at a time", "Proyek publik saya, bergantian"); } },
  { id: "clock", get name() { return t("World Clock", "Jam Dunia"); }, size: "small", get hint() { return t("Jakarta's time next to yours", "Waktu Jakarta di samping waktu Anda"); } },
  { id: "weather", get name() { return t("Weather", "Cuaca"); }, size: "small", get hint() { return t("Right now in Jakarta", "Saat ini di Jakarta"); } },
  { id: "music", get name() { return t("Now Playing", "Sedang Diputar"); }, size: "small", get hint() { return t("What's on while I code", "Lagu yang saya putar saat coding"); } },
] as const;

export type WidgetId = (typeof widgetList)[number]["id"];

/** Off until the visitor turns them on: nice to have, but they say nothing about the work. */
export const HIDDEN_AT_FIRST: WidgetId[] = ["opensource", "clock", "weather", "music"];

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
