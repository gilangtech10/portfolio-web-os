/** The desktop's widgets, in the order they are placed. */
export const widgetList = [
  { id: "profile", name: "Profile", size: "medium", hint: "Who I am, and when I'm free" },
  { id: "clock", name: "World Clock", size: "small", hint: "Jakarta's time next to yours" },
  { id: "weather", name: "Weather", size: "small", hint: "Right now in Jakarta" },
  { id: "calendar", name: "Calendar", size: "small", hint: "Today, and what comes next" },
  { id: "music", name: "Now Playing", size: "small", hint: "What's on while I code" },
  { id: "contributions", name: "Contributions", size: "medium", hint: "The past year on GitHub" },
  { id: "featured", name: "Featured Work", size: "medium", hint: "One project at a time" },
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
