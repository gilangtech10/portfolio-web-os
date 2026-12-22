"use client";

import { animate, motionValue } from "motion/react";
import { create } from "zustand";
import { useViewport } from "../hooks";
import { useSettings, type MobileLayout } from "../store";
import { launcherApps, type AppId } from "../meta";
import { IOS_EASE } from "./gesture";

/** Apps that live on the phone's home screen. */
export const HOME_APPS: AppId[] = launcherApps;
export const DOCK_MAX = 4;
/** The first home page shares its space with two widgets: two rows of apps on a small phone, three on a taller one. */
export function firstPageApps(vw: number, vh: number) {
  // The status bar, the widgets with their names, and the Search button with the dock.
  const taken = 56 + ((vw - 52) / 2 - 18 + 40) + 150;
  return 4 * Math.max(2, Math.min(3, Math.floor((vh - taken + 20) / 104)));
}
export const PAGE_APPS = 20;

/** The grid split into home pages, each with where it starts in the full list and how many it holds. */
export function homePages(grid: AppId[], first: number) {
  const pages = [{ start: 0, cap: first, apps: grid.slice(0, first) }];
  for (let start = first; start < grid.length; start += PAGE_APPS) pages.push({ start, cap: PAGE_APPS, apps: grid.slice(start, start + PAGE_APPS) });
  return pages;
}
const DEFAULT_LAYOUT: MobileLayout = {
  dock: ["projects", "resume", "mail", "messages"],
  grid: ["about", "crypto", "store", "certificates", "research", "journal", "browser", "photos", "notes", "sketch", "reminders", "maps", "calendar", "weather", "clock", "music", "calculator", "terminal", "settings"],
};

/** A stored layout made safe: every home app exactly once, at most four in the dock. */
export function normalizeLayout(saved: MobileLayout | null): MobileLayout {
  const src = saved ?? DEFAULT_LAYOUT;
  const valid = (list: AppId[] | undefined) => [...new Set((list ?? []).filter((a) => HOME_APPS.includes(a)))];
  const dock = valid(src.dock).slice(0, DOCK_MAX);
  const grid = valid(src.grid).filter((a) => !dock.includes(a));
  for (const a of HOME_APPS) if (!dock.includes(a) && !grid.includes(a)) grid.push(a);
  return { dock, grid };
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
  /** The icon being dragged, and its size when picked up. */
  drag: { app: AppId; size: number } | null;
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
  draft: null,
  page: 1,
  turning: false,
  setEditing: (editing) => set({ editing, menu: null }),
  setMenu: (menu) => set({ menu }),
  setPage: (page) => set((s) => (s.page === page ? s : { page })),
}));

/** The home pages as they are now, on this screen. */
export function useHomePages() {
  const { vw, vh } = useViewport();
  return homePages(useLayout().grid, firstPageApps(vw, vh));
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

/** The slot under the finger, from the grid's and dock's geometry (not from icons mid-animation). */
function spotAt(app: AppId, x: number, y: number, layout: MobileLayout): Spot | null {
  const dock = document.querySelector("[data-dock]");
  // The grid of the home page on screen (the others sit off to the sides).
  const grid = [...document.querySelectorAll<HTMLElement>("[data-grid]")].find((g) => Math.abs(g.getBoundingClientRect().left) < window.innerWidth / 2) ?? null;
  if (dock) {
    const r = dock.getBoundingClientRect();
    if (y >= r.top - 8) {
      const others = layout.dock.filter((a) => a !== app);
      if (others.length >= DOCK_MAX) return null;
      const index = Math.round(((x - r.left) / r.width) * (others.length + 1) - 0.5);
      return { zone: "dock", index: Math.max(0, Math.min(others.length, index)) };
    }
  }
  if (grid) {
    const r = grid.getBoundingClientRect();
    const first = grid.firstElementChild as HTMLElement | null;
    const rowH = (first?.offsetHeight ?? 80) + 20;
    const col = Math.max(0, Math.min(3, Math.floor(((x - r.left) / r.width) * 4)));
    const row = Math.max(0, Math.floor((y - r.top) / rowH));
    // The grid is one list split into pages: a slot on this page is an index into the whole list.
    const start = Number(grid.dataset.start ?? 0);
    const cap = Number(grid.dataset.cap ?? 99);
    const others = layout.grid.filter((a) => a !== app);
    return { zone: "grid", index: Math.min(others.length, start + Math.min(cap - 1, row * 4 + col)) };
  }
  return null;
}

function retarget(app: AppId, x: number, y: number) {
  const draft = useHome.getState().draft;
  if (!draft) return;
  const spot = spotAt(app, x, y, draft);
  if (!spot) return;
  const inDock = draft.dock.includes(app);
  const now: Spot = { zone: inDock ? "dock" : "grid", index: (inDock ? draft.dock : draft.grid).indexOf(app) };
  if (now.zone === spot.zone && now.index === spot.index) return;
  const grid = draft.grid.filter((a) => a !== app);
  const dock = draft.dock.filter((a) => a !== app);
  (spot.zone === "grid" ? grid : dock).splice(spot.index, 0, app);
  useHome.setState({ draft: { grid, dock } });
}

/** Jiggle mode: pick up an icon. It follows the finger and the others make room. */
export function startDrag(app: AppId, e: { clientX: number; clientY: number; pointerId: number; currentTarget: Element }) {
  const icon = e.currentTarget.querySelector("[data-launch]") ?? e.currentTarget;
  const r = icon.getBoundingClientRect();
  const grab = { x: e.clientX - r.left, y: e.clientY - r.top };
  dragX.set(r.left);
  dragY.set(r.top);
  dragScale.set(1);
  animate(dragScale, 1.12, { duration: 0.18 });
  useHome.setState({ drag: { app, size: r.width }, draft: normalizeLayout(useSettings.getState().mobileLayout), menu: null });

  const move = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    dragX.set(ev.clientX - grab.x);
    dragY.set(ev.clientY - grab.y);
    edgeFlip(ev.clientX);
    retarget(app, ev.clientX, ev.clientY);
  };
  const up = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    edgeFlip(null);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    drop(app, r.width);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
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
function drop(app: AppId, size: number) {
  const draft = useHome.getState().draft;
  if (draft) useSettings.getState().update({ mobileLayout: draft });
  const finish = () => useHome.setState({ drag: null, draft: null });
  // Let the others finish moving over first, so the slot is where it will stay.
  requestAnimationFrame(() => {
    const slot = document.querySelector(`[data-launch="${app}"]`)?.getBoundingClientRect();
    if (!slot) return finish();
    const t = { duration: 0.26, ease: IOS_EASE };
    animate(dragX, slot.left - (size - slot.width) / 2, t);
    animate(dragY, slot.top - (size - slot.height) / 2, t);
    animate(dragScale, slot.width / size, { ...t, onComplete: finish });
  });
}
