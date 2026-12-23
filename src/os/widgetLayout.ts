import { t } from "@/lib/i18n";

/** The desktop's widgets, in the order they are placed: what a recruiter or a client looks for comes first. */
export const widgetList = [
  { id: "profile", get name() { return t("Profile", "Profil"); }, size: "medium", get hint() { return t("Role, resume and contact", "Peran, CV, dan kontak"); } },
  { id: "featured", get name() { return t("Featured Work", "Proyek Unggulan"); }, size: "medium", get hint() { return t("Selected projects in rotation", "Proyek pilihan secara bergantian"); } },
  { id: "experience", get name() { return t("Experience", "Pengalaman"); }, size: "small", get hint() { return t("Years in IT and recent roles", "Lama pengalaman IT dan posisi terakhir"); } },
  { id: "calendar", get name() { return t("Availability", "Ketersediaan"); }, size: "small", get hint() { return t("Working hours in Jakarta time", "Jam kerja dalam waktu Jakarta"); } },
  { id: "contributions", get name() { return "GitHub"; }, size: "medium", get hint() { return t("Contributions in the past year and public projects", "Kontribusi setahun terakhir dan proyek publik"); } },
  { id: "opensource", get name() { return t("Open Source", "Open Source"); }, size: "medium", get hint() { return t("Public projects in rotation", "Proyek publik secara bergantian"); } },
  { id: "clock", get name() { return t("World Clock", "Jam Dunia"); }, size: "small", get hint() { return t("Jakarta time and your local time", "Waktu Jakarta dan waktu setempat Anda"); } },
  { id: "weather", get name() { return t("Weather", "Cuaca"); }, size: "small", get hint() { return t("Right now in Jakarta", "Saat ini di Jakarta"); } },
  { id: "music", get name() { return t("Now Playing", "Sedang Diputar"); }, size: "small", get hint() { return t("Music player preview", "Pratinjau pemutar musik"); } },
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
