"use client";

import { animate, motionValue } from "motion/react";
import { create } from "zustand";
import { useViewport } from "../hooks";
import { useSettings, type HomeFolder, type MobileLayout } from "../store";
import { tidy, widgetList, type WidgetId } from "../widgetLayout";
import { launcherApps, type AppId } from "../meta";
import { IOS_EASE, haptic } from "./gesture";
import { GROUPS } from "./groups";

/** Apps that live on the phone's home screen. */
export const HOME_APPS: AppId[] = launcherApps;
export const DOCK_MAX = 4;
export type HomeItem = MobileLayout["grid"][number];
export const isFolder = (item: HomeItem): item is HomeFolder => typeof item !== "string";
/** What an item is known by: the app, or the folder's id. */
export const keyOf = (item: HomeItem) => (isFolder(item) ? item.id : item);
/** Its own name, or else what its first apps are for. A folder's id starts with that group's. */
export const folderName = (f: HomeFolder) => f.name || (GROUPS.find((g) => f.id.startsWith(g.id))?.name ?? "Folder");

/** A widget, wide or small, and the space under it. */
export const WIDGET_H = 172;
const WIDGET_ROW = WIDGET_H + 20;
/** The status bar on top, and the Search button with the dock below. */
const AROUND = 56 + 150;

/** Wide ones take a row, small ones half of it. */
export const widgetRows = (ids: WidgetId[]) => {
  const small = ids.filter((id) => widgetList.find((w) => w.id === id)?.size === "small").length;
  return ids.length - small + Math.ceil(small / 2);
};
/** Two rows of apps always stay. */
export const widgetRowsThatFit = (vh: number) => Math.max(1, Math.min(2, Math.floor((vh - AROUND - 208) / WIDGET_ROW)));

/** How many apps the first home page holds, next to its widgets. */
export function firstPageApps(vh: number, rows: number) {
  const fit = Math.floor((vh - AROUND - rows * WIDGET_ROW + 20) / 104);
  // One row stays open under a card, or the page looks crammed.
  return 4 * Math.max(2, Math.min(rows ? 3 : 5, fit));
}

/** The chosen widgets that there is room for, with a single small one last. */
export function useHomeWidgets() {
  const ids = useSettings((s) => s.homeWidgets);
  const { vh } = useViewport();
  const shown: WidgetId[] = [];
  for (const id of ids) if (widgetList.some((w) => w.id === id) && widgetRows([...shown, id]) <= widgetRowsThatFit(vh)) shown.push(id);
  return tidy(shown);
}
export const PAGE_APPS = 20;

/** The grid split into home pages, each with where it starts in the full list and how many it holds. */
export function homePages(grid: HomeItem[], first: number) {
  const pages = [{ start: 0, cap: first, apps: grid.slice(0, first) }];
  for (let start = first; start < grid.length; start += PAGE_APPS) pages.push({ start, cap: PAGE_APPS, apps: grid.slice(start, start + PAGE_APPS) });
  return pages;
}
const DEFAULT_LAYOUT: MobileLayout = {
  dock: ["projects", "resume", "mail", "messages"],
  grid: [
    "about", "crypto", "store", "certificates",
    "research", "journal", "browser", "photos",
    "calendar", "settings",
    { id: "utilities", name: "", apps: ["weather", "clock", "calculator", "maps", "terminal"] },
    { id: "creativity", name: "", apps: ["notes", "sketch", "reminders", "music"] },
  ],
};

/** A stored layout made safe: every home app exactly once, at most four in the dock, and no folder with less than two in it. */
export function normalizeLayout(saved: MobileLayout | null): MobileLayout {
  const src = saved ?? DEFAULT_LAYOUT;
  const valid = (list: AppId[] | undefined) => [...new Set((list ?? []).filter((a) => HOME_APPS.includes(a)))];
  const dock = valid(src.dock).slice(0, DOCK_MAX);
  const seen = new Set(dock);
  // Before the rest, or they would be put back at the end.
  const hidden = valid(src.hidden).filter((a) => !seen.has(a));
  const fresh = (list: AppId[]) => valid(list).filter((a) => !seen.has(a) && seen.add(a));
  const grid = (src.grid ?? []).flatMap((item): HomeItem[] => {
    if (!isFolder(item)) return fresh([item]);
    const apps = fresh(item.apps);
    return apps.length > 1 ? [{ ...item, apps }] : apps;
  });
  const gone = hidden.filter((a) => !seen.has(a));
  return { dock, grid: [...grid, ...fresh(HOME_APPS.filter((a) => !gone.includes(a)))], hidden: gone };
}

interface Menu {
  app: AppId;
  /** The icon that was held, to raise it above the blur and open out of it. */
  el: Element;
  rect: { left: number; top: number; width: number; height: number };
}

interface HomeState {
  /** Jiggle mode: icons can be dragged around. */
  editing: boolean;
  menu: Menu | null;
  /** The app or folder being dragged, and its size when picked up. */
  drag: { item: HomeItem; size: number } | null;
  /** What the dragged app was held over: letting go puts both in a folder. */
  into: string | null;
  /** The open folder. `leaving`: an app is being dragged out of it. `renaming`: its name is being typed. */
  folder: string | null;
  leaving: boolean;
  renaming: boolean;
  openFolder: (folder: string | null, renaming?: boolean) => void;
  /** The sheet to choose widgets from. */
  gallery: boolean;
  /** The layout while a drag is under way; saved when the icon is dropped. */
  draft: MobileLayout | null;
  /** Which home page is showing: 0 = Today, 1 = apps. */
  page: number;
  /** The pages are being turned. */
  turning: boolean;
  setEditing: (editing: boolean) => void;
  setMenu: (menu: Menu | null) => void;
  setPage: (page: number) => void;
}

export const useHome = create<HomeState>()((set) => ({
  editing: false,
  menu: null,
  drag: null,
  into: null,
  folder: null,
  leaving: false,
  renaming: false,
  gallery: false,
  openFolder: (folder, renaming = false) => set({ folder, renaming, leaving: false }),
  draft: null,
  page: 1,
  turning: false,
  setEditing: (editing) => set({ editing, menu: null }),
  setMenu: (menu) => set({ menu }),
  setPage: (page) => set((s) => (s.page === page ? s : { page })),
}));

/** The home pages as they are now, on this screen. */
export function useHomePages() {
  const { vh } = useViewport();
  return homePages(useLayout().grid, firstPageApps(vh, widgetRows(useHomeWidgets())));
}

/** The layout to draw: the one being dragged, otherwise the saved one. */
export function useLayout() {
  const draft = useHome((s) => s.draft);
  const saved = useSettings((s) => s.mobileLayout);
  return draft ?? normalizeLayout(saved);
}

export function openMenu(app: AppId, el: Element | null) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  useHome.getState().setMenu({ app, el, rect: { left: r.left, top: r.top, width: r.width, height: r.height } });
}

/* ───────────────────────── Dragging icons ───────────────────────── */

/** Where the dragged icon is drawn (top-left, px) and how big. */
export const dragX = motionValue(0);
export const dragY = motionValue(0);
export const dragScale = motionValue(1);

type Spot = { zone: "grid" | "dock"; index: number };

/** The slot under the finger, from the grid's and dock's geometry (not from icons mid-animation). `on`: over the middle of what is there. */
function spotAt(item: HomeItem, x: number, y: number, layout: MobileLayout): (Spot & { on?: HomeItem }) | null {
  const key = keyOf(item);
  const dock = document.querySelector("[data-dock]");
  // The grid of the home page on screen (the others sit off to the sides).
  const grid = [...document.querySelectorAll<HTMLElement>("[data-grid]")].find((g) => Math.abs(g.getBoundingClientRect().left) < window.innerWidth / 2) ?? null;
  if (dock) {
    const r = dock.getBoundingClientRect();
    if (y >= r.top - 8) {
      const others = layout.dock.filter((a) => a !== key);
      // Folders stay out of the dock: its icons have no names.
      if (isFolder(item) || others.length >= DOCK_MAX) return null;
      const index = Math.round(((x - r.left) / r.width) * (others.length + 1) - 0.5);
      return { zone: "dock", index: Math.max(0, Math.min(others.length, index)) };
    }
  }
  if (grid) {
    const r = grid.getBoundingClientRect();
    const first = grid.firstElementChild as HTMLElement | null;
    const rowH = (first?.offsetHeight ?? 80) + 20;
    const across = ((x - r.left) / r.width) * 4;
    const col = Math.max(0, Math.min(3, Math.floor(across)));
    const row = Math.max(0, Math.floor((y - r.top) / rowH));
    // The grid is one list split into pages: a slot on this page is an index into the whole list.
    const start = Number(grid.dataset.start ?? 0);
    const cap = Number(grid.dataset.cap ?? 99);
    const cell = row * 4 + col;
    const there = cell < cap ? layout.grid[start + cell] : undefined;
    const down = y - r.top - row * rowH;
    const middle = Math.abs(across - col - 0.5) < 0.25 && down > 6 && down < 54;
    const others = layout.grid.filter((a) => keyOf(a) !== key);
    return {
      zone: "grid",
      index: Math.min(others.length, start + Math.min(cap - 1, cell)),
      on: middle && there && !isFolder(item) && keyOf(there) !== key ? there : undefined,
    };
  }
  return null;
}

/** The layout with the item taken out, wherever it was. */
function without(layout: MobileLayout, key: string): MobileLayout {
  return {
    ...layout,
    dock: layout.dock.filter((a) => a !== key),
    grid: layout.grid.filter((a) => keyOf(a) !== key).map((a) => (isFolder(a) && a.apps.some((x) => x === key) ? { ...a, apps: a.apps.filter((x) => x !== key) } : a)),
  };
}

function place(layout: MobileLayout, item: HomeItem, spot: Spot): MobileLayout {
  const next = without(layout, keyOf(item));
  if (spot.zone === "dock" && !isFolder(item)) next.dock.splice(spot.index, 0, item);
  else next.grid.splice(spot.index, 0, item);
  return next;
}

/**
 * What happens when the finger stays where it is. Over the middle of an icon, that one opens up to take this one in;
 * beside it, the others make room. Not at once: on the way to an icon the finger crosses its edge first, and by
 * then it must not have moved away, however slowly it goes: with `still`, moving on starts the wait again. Letting go
 * sooner puts the icon there all the same.
 */
let aim: { id: string; spot: Spot; still?: { x: number; y: number }; timer: ReturnType<typeof setTimeout> } | null = null;
function aimAt(id: string | null, spot?: Spot, ms = 0, then?: () => void, still?: { x: number; y: number }) {
  const moved = !!still && !!aim?.still && Math.hypot(still.x - aim.still.x, still.y - aim.still.y) > 5;
  if ((aim?.id ?? null) === id && !moved) return;
  if (aim) clearTimeout(aim.timer);
  aim = null;
  if (useHome.getState().into) useHome.setState({ into: null });
  if (id && spot && then) aim = { id, spot, still, timer: setTimeout(then, ms) };
}

function retarget(item: HomeItem, x: number, y: number) {
  const { draft, folder, leaving } = useHome.getState();
  if (!draft) return;
  if (folder && !leaving && !isFolder(item)) {
    if (withinFolder(item, folder, x, y, draft)) return;
    useHome.setState({ leaving: true });
  }
  const spot = spotAt(item, x, y, draft);
  if (!spot) return aimAt(null);
  if (spot.on) {
    const into = keyOf(spot.on);
    return aimAt(`into ${into}`, spot, 380, () => {
      haptic();
      useHome.setState({ into });
    });
  }
  const key = keyOf(item);
  const list = spot.zone === "dock" ? draft.dock : draft.grid.map(keyOf);
  if (list.indexOf(key as AppId) === spot.index) return aimAt(null);
  aimAt(`${spot.zone} ${spot.index}`, spot, 180, () => {
    const now = useHome.getState().draft;
    if (now) useHome.setState({ draft: place(now, item, spot) });
  }, { x, y });
}

/** Moves the app inside its open folder. False once the finger is outside it. */
function withinFolder(app: AppId, id: string, x: number, y: number, draft: MobileLayout) {
  const box = document.querySelector("[data-folder-view]");
  const list = box?.firstElementChild as HTMLElement | null;
  if (!box || !list) return false;
  const b = box.getBoundingClientRect();
  if (x < b.left - 14 || x > b.right + 14 || y < b.top - 14 || y > b.bottom + 14) return false;
  const r = list.getBoundingClientRect();
  const rowH = ((list.firstElementChild as HTMLElement | null)?.offsetHeight ?? 84) + 20;
  const col = Math.max(0, Math.min(2, Math.floor(((x - r.left) / r.width) * 3)));
  const row = Math.max(0, Math.floor((y - r.top) / rowH));
  const grid = draft.grid.map((f) => {
    if (!isFolder(f) || f.id !== id) return f;
    const at = Math.min(f.apps.length - 1, row * 3 + col);
    if (f.apps.indexOf(app) === at) return f;
    const apps = f.apps.filter((a) => a !== app);
    apps.splice(at, 0, app);
    return { ...f, apps };
  });
  if (grid.some((f, i) => f !== draft.grid[i])) useHome.setState({ draft: { ...draft, grid } });
  return true;
}

/** Jiggle mode: pick up an icon. It follows the finger and the others make room. */
export function startDrag(item: HomeItem, e: { clientX: number; clientY: number; pointerId: number; currentTarget: Element }) {
  const icon = e.currentTarget.querySelector("[data-folder], [data-launch]") ?? e.currentTarget;
  const r = icon.getBoundingClientRect();
  const grab = { x: e.clientX - r.left, y: e.clientY - r.top };
  let moved = false;
  dragX.set(r.left);
  dragY.set(r.top);
  dragScale.set(1);
  animate(dragScale, 1.12, { duration: 0.18 });
  useHome.setState({ drag: { item, size: r.width }, draft: normalizeLayout(useSettings.getState().mobileLayout), menu: null });

  const move = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    dragX.set(ev.clientX - grab.x);
    dragY.set(ev.clientY - grab.y);
    if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 6) return;
    moved = true;
    edgeFlip(ev.clientX);
    retarget(item, ev.clientX, ev.clientY);
  };
  const up = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    edgeFlip(null);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    drop(item, r.width);
    // Only tapped: a folder opens while editing too, to take something out of it.
    if (!moved && isFolder(item) && ev.type === "pointerup") useHome.getState().openFolder(item.id);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
}

const saved = () => normalizeLayout(useSettings.getState().mobileLayout);

/** Takes an app off the home screen. It stays in the App Library, and can be put back from there. */
export function hideApp(app: AppId) {
  const next = without(saved(), app);
  useSettings.getState().update({ mobileLayout: normalizeLayout({ ...next, hidden: [...(next.hidden ?? []), app] }) });
}

export function unhideApp(app: AppId) {
  const now = saved();
  useSettings.getState().update({ mobileLayout: normalizeLayout({ ...now, hidden: now.hidden?.filter((a) => a !== app) }) });
}

export const isHidden = (app: AppId) => !!saved().hidden?.includes(app);

/** As on the first visit. */
export function resetHome() {
  useSettings.getState().update({ mobileLayout: null, homeWidgets: ["profile"] });
  useHome.setState({ gallery: false, editing: false, folder: null });
}

export function renameFolder(id: string, name: string) {
  const layout = normalizeLayout(useSettings.getState().mobileLayout);
  const folder = layout.grid.filter(isFolder).find((f) => f.id === id);
  const next = name.trim();
  // Left as it was, it keeps following the language.
  if (!folder || !next || next === folderName(folder)) return;
  useSettings.getState().update({ mobileLayout: { ...layout, grid: layout.grid.map((f) => (isFolder(f) && f.id === id ? { ...f, name: next } : f)) } });
}

/**
 * Hold a dragged icon against the left or right edge and the home screen turns
 * to the next page, as on a phone. Only between home pages (not onto Today or
 * the App Library).
 */
let flip: { dir: number; timer: ReturnType<typeof setTimeout> } | null = null;
function edgeFlip(x: number | null) {
  const dir = x === null ? 0 : x < 24 ? -1 : x > window.innerWidth - 24 ? 1 : 0;
  if (flip && flip.dir === dir) return;
  if (flip) clearTimeout(flip.timer);
  flip = null;
  if (!dir) return;
  flip = {
    dir,
    timer: setTimeout(() => {
      flip = null;
      const pager = document.querySelector<HTMLElement>("[data-pager]");
      const pages = document.querySelectorAll("[data-grid]").length;
      const next = useHome.getState().page + dir;
      if (pager && next >= 1 && next <= pages) pager.scrollTo({ left: pager.clientWidth * next, behavior: "smooth" });
      // Still at the edge: keep turning.
      edgeFlip(null);
    }, 650),
  };
}

/** Save the new layout and settle the icon into its slot. */
function drop(item: HomeItem, size: number) {
  const { draft, into } = useHome.getState();
  const key = keyOf(item);
  let layout = draft;
  if (layout && into && !isFolder(item)) {
    // Into the folder it was held over, or into a new one with the app that was there.
    const rest = without(layout, key);
    layout = {
      ...rest,
      grid: rest.grid.map((a) => {
        if (keyOf(a) !== into) return a;
        if (isFolder(a)) return { ...a, apps: [...a.apps, item] };
        return { id: `${GROUPS.find((g) => g.apps.includes(a))?.id ?? "utilities"}-${Date.now().toString(36)}`, name: "", apps: [a, item] };
      }),
    };
  } else if (layout && aim) layout = place(layout, item, aim.spot);
  aimAt(null);
  if (layout) {
    layout = normalizeLayout(layout);
    useSettings.getState().update({ mobileLayout: layout });
    useHome.setState({ draft: layout });
  }
  const finish = () => useHome.setState((s) => ({ drag: null, draft: null, leaving: false, folder: s.leaving ? null : s.folder }));
  // Let the others finish moving over first, so the slot is where it will stay.
  requestAnimationFrame(() => {
    const name = CSS.escape(key);
    const inside = useHome.getState().leaving ? null : document.querySelector(`[data-folder-view] [data-launch="${name}"]`);
    const slot = (inside ?? document.querySelector(`[data-folder="${name}"], [data-grid] [data-launch="${name}"], [data-dock] [data-launch="${name}"]`))?.getBoundingClientRect();
    if (!slot) return finish();
    const t = { duration: 0.26, ease: IOS_EASE };
    animate(dragX, slot.left - (size - slot.width) / 2, t);
    animate(dragY, slot.top - (size - slot.height) / 2, t);
    animate(dragScale, slot.width / size, { ...t, onComplete: finish });
  });
}
