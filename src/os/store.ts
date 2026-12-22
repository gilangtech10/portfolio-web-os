"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { t, type LangPref } from "@/lib/i18n";
import { appMeta, type AppId } from "./meta";
import { HIDDEN_AT_FIRST, WIDGETS_MIN_W, placeWidgets, type WidgetId } from "./widgetLayout";

export const MENUBAR_H = 28;
const DOCK_SPACE = 92;

/** The height windows keep free at the bottom: almost none while the Dock hides itself. */
export const dockSpace = (hides = useSettings.getState().dockAutoHide) => (hides ? 6 : DOCK_SPACE);

/* ───────────────────────── Window manager ───────────────────────── */

export type Tile = "left" | "right" | "top" | "bottom" | "topLeft" | "topRight" | "bottomLeft" | "bottomRight" | "fill";

export interface Win {
  id: string;
  app: AppId;
  payload?: string;
  /** bumps whenever the window is re-opened with a payload, so apps can react */
  nonce: number;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  /** Zoomed: as large as fits between the menu bar and the Dock. */
  maximized: boolean;
  /** Fills this part of the screen, and the place and size it had before. See tiling.tsx. */
  tile?: Tile;
  untiled?: { x: number; y: number; w: number; h: number };
  /** The whole screen. While it has the focus, the menu bar and the Dock are out of sight. */
  fullscreen: boolean;
  /** The middle of the desktop icon it was opened from: it grows out of there. */
  from?: { x: number; y: number };
}

export interface Notice {
  id: string;
  app: AppId;
  title: string;
  body: string;
  action?: { app: AppId; payload?: string };
}

interface OSState {
  windows: Win[];
  zTop: number;
  focusedId: string | null;
  spotlightOpen: boolean;
  /** Windows moved aside for a moment: all in view (Mission Control) or out of the way (Show Desktop). */
  spread: "mission" | "desktop" | null;
  /** The menu bar was called back over a full-screen window. */
  menuBarShown: boolean;
  notices: Notice[];
  bootNonce: number;
  /** What the next intro starts with: the hello, or straight at the lock screen. */
  introStart: "hello" | "lock";
  open: (app: AppId, payload?: string, title?: string) => void;
  close: (id: string) => void;
  focus: (id: string) => void;
  /** Click on the bare desktop: no window keeps focus (the "Finder" state). */
  blur: () => void;
  minimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  toggleFullscreen: (id: string) => void;
  setMenuBarShown: (shown: boolean) => void;
  setRect: (id: string, rect: Partial<Pick<Win, "x" | "y" | "w" | "h" | "tile" | "untiled" | "maximized">>) => void;
  closeAll: () => void;
  minimizeAll: () => void;
  setSpotlight: (open: boolean) => void;
  setSpread: (spread: OSState["spread"]) => void;
  notify: (n: Omit<Notice, "id">) => void;
  dismiss: (id: string) => void;
  replayIntro: (start?: OSState["introStart"]) => void;
}

const MULTI_INSTANCE: AppId[] = ["project", "article", "note", "product", "message", "setting", "cipher", "info"];

function viewport() {
  if (typeof window === "undefined") return { vw: 1440, vh: 900 };
  return { vw: window.innerWidth, vh: window.innerHeight };
}

let openingFrom: Win["from"];

/** Windows opened by `run` grow out of this point. */
export function openFrom(point: { x: number; y: number }, run: () => void) {
  openingFrom = point;
  run();
  openingFrom = undefined;
}

function topVisible(windows: Win[]) {
  return windows.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0]?.id ?? null;
}

export const useOS = create<OSState>()((set, get) => ({
  windows: [],
  zTop: 10,
  focusedId: null,
  spotlightOpen: false,
  spread: null,
  menuBarShown: false,
  notices: [],
  bootNonce: 0,
  introStart: "hello",

  open: (app, payload, title) => {
    // On a phone a new message is a sheet over whatever is open, or over Mail.
    if (app === "mail" && payload?.startsWith("compose") && viewport().vw < 768) {
      if (get().windows.every((w) => w.minimized)) get().open("mail");
      return get().open("compose", payload.slice("compose:".length));
    }
    const multi = MULTI_INSTANCE.includes(app);
    const id = multi && payload ? `${app}:${payload}` : app;
    const { windows, zTop } = get();
    const existing = windows.find((w) => w.id === id);
    const z = zTop + 1;
    if (existing) {
      set({
        zTop: z,
        focusedId: id,
        spread: null,
        windows: windows.map((w) =>
          w.id === id
            ? { ...w, z, minimized: false, payload: payload ?? w.payload, nonce: payload ? w.nonce + 1 : w.nonce, title: title ?? w.title }
            : w,
        ),
      });
      return;
    }
    const meta = appMeta[app];
    const { vw, vh } = viewport();
    const availH = vh - MENUBAR_H - dockSpace() - 16;
    const w = Math.min(meta.w, vw - 32);
    const h = Math.min(meta.h, availH);
    const n = windows.filter((x) => !x.minimized).length;
    // Keep new windows clear of the widget column on wide screens.
    const { showWidgets, hiddenWidgets } = useSettings.getState();
    const reserved = vw >= WIDGETS_MIN_W && showWidgets && placeWidgets(hiddenWidgets).shown.length ? 372 : 0;
    const area = vw - reserved;
    const x = reserved + Math.max(12, Math.round((area - w) / 2 + (n % 6) * 30));
    const y = Math.max(MENUBAR_H + 10, Math.round(MENUBAR_H + (availH - h) / 2 - 20 + (n % 6) * 28));
    set({
      zTop: z,
      focusedId: id,
      spread: null,
      windows: [
        ...windows,
        { id, app, payload, nonce: 0, title: title ?? meta.title, x: Math.max(12, Math.min(x, vw - w - 12)), y, w, h, z, minimized: false, maximized: false, fullscreen: false, from: openingFrom },
      ],
    });
  },

  close: (id) =>
    set((s) => {
      const windows = s.windows.filter((w) => w.id !== id);
      return { windows, focusedId: s.focusedId === id ? topVisible(windows) : s.focusedId };
    }),

  focus: (id) =>
    set((s) => {
      if (s.focusedId === id && s.windows.find((w) => w.id === id)?.z === s.zTop) return s.spread ? { spread: null } : s;
      const z = s.zTop + 1;
      return { zTop: z, spread: null, focusedId: id, windows: s.windows.map((w) => (w.id === id ? { ...w, z, minimized: false } : w)) };
    }),

  blur: () => set((s) => (s.focusedId || s.spread ? { focusedId: null, spread: null } : s)),

  minimize: (id) =>
    set((s) => {
      const windows = s.windows.map((w) => (w.id === id ? { ...w, minimized: true } : w));
      return { windows, focusedId: topVisible(windows) };
    }),

  toggleMaximize: (id) => set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, maximized: !w.maximized } : w)) })),

  toggleFullscreen: (id) => set((s) => ({ menuBarShown: false, windows: s.windows.map((w) => (w.id === id ? { ...w, fullscreen: !w.fullscreen } : w)) })),

  setMenuBarShown: (menuBarShown) => set({ menuBarShown }),

  setRect: (id, rect) => set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, ...rect } : w)) })),

  closeAll: () => set({ windows: [], focusedId: null, spread: null }),

  minimizeAll: () => set((s) => ({ windows: s.windows.map((w) => ({ ...w, minimized: true })), focusedId: null, spread: null })),

  setSpotlight: (open) => set({ spotlightOpen: open }),

  setSpread: (spread) => set((s) => ({ spread: s.windows.some((w) => !w.minimized) ? spread : null })),

  notify: (n) => set((s) => ({ notices: [...s.notices, { ...n, id: Math.random().toString(36).slice(2) }] })),

  dismiss: (id) => set((s) => ({ notices: s.notices.filter((n) => n.id !== id) })),

  replayIntro: (introStart = "hello") => set((s) => ({ bootNonce: s.bootNonce + 1, introStart, windows: [], focusedId: null, spotlightOpen: false, spread: null })),
}));

/** The window that has the whole screen right now, if any. */
export const immersiveId = (s: Pick<OSState, "windows" | "focusedId" | "spread">) => (s.spread ? null : (s.windows.find((w) => w.id === s.focusedId && w.fullscreen && !w.minimized)?.id ?? null));

/** Not at its own size and place: it can't be dragged or resized. */
export const fills = (w: Win) => w.maximized || w.fullscreen;

/* ───────────────────────── Persisted settings ───────────────────────── */

export type ThemePref = "light" | "dark" | "auto";
export type WallpaperId = "hills" | "sunrise" | "shoreline" | "dusk" | "fold" | "ribbon" | "architecture" | "sonoma" | "aurora" | "contour" | "graphite" | "daylight";

/** `tone` = overall brightness of the wallpaper, so desktop widgets can keep their contrast on it. `top` = its colour at the top, for the phone's own status bar. */
export const wallpapers: { id: WallpaperId; name: string; note: string; tone: "light" | "dark"; top: string }[] = [
  { id: "hills", name: "Hills", get note() { return t("Default · green hills by the sea", "Bawaan · bukit hijau di tepi laut"); }, tone: "dark", top: "#1666c3" },
  { id: "sunrise", name: "Sunrise", get note() { return t("A lighthouse in the valley", "Mercusuar di lembah"); }, tone: "dark", top: "#a64961" },
  { id: "shoreline", name: "Shoreline", get note() { return t("Glowing waves at night", "Ombak bercahaya di malam hari"); }, tone: "dark", top: "#000000" },
  { id: "dusk", name: "Dusk", get note() { return t("Dark violet curves", "Lengkung ungu gelap"); }, tone: "dark", top: "#191928" },
  { id: "fold", name: "Fold", get note() { return t("Blue light on black", "Cahaya biru di atas hitam"); }, tone: "dark", top: "#000b23" },
  { id: "ribbon", name: "Ribbon", get note() { return t("White fabric", "Kain putih"); }, tone: "light", top: "#737477" },
  { id: "architecture", name: "Architecture", get note() { return t("Light through glass", "Cahaya menembus kaca"); }, tone: "dark", top: "#34383c" },
  { id: "sonoma", name: "Sonoma", get note() { return t("Warm gradient hills", "Bukit bergradasi hangat"); }, tone: "light", top: "#75c3fb" },
  { id: "aurora", name: "Aurora", get note() { return t("Night sky glow", "Cahaya langit malam"); }, tone: "dark", top: "#0e1426" },
  { id: "contour", name: "Contour", get note() { return t("Topographic lines", "Garis topografi"); }, tone: "dark", top: "#162320" },
  { id: "graphite", name: "Graphite", get note() { return t("Quiet and dark", "Tenang dan gelap"); }, tone: "dark", top: "#3f4247" },
  { id: "daylight", name: "Daylight", get note() { return t("Soft pastel morning", "Pagi pastel yang lembut"); }, tone: "light", top: "#e4f1fe" },
];

export const accents = [
  { get name() { return t("Blue", "Biru"); }, value: "#0a84ff" },
  { get name() { return t("Purple", "Ungu"); }, value: "#a550a7" },
  { get name() { return t("Pink", "Merah muda"); }, value: "#f74f9e" },
  { get name() { return t("Red", "Merah"); }, value: "#ff5257" },
  { get name() { return t("Orange", "Oranye"); }, value: "#f7821b" },
  { get name() { return t("Yellow", "Kuning"); }, value: "#e5a800" },
  { get name() { return t("Green", "Hijau"); }, value: "#28a745" },
  { get name() { return t("Graphite", "Grafit"); }, value: "#8c8c8c" },
];

export interface SentMail {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  sentAt: string;
}

export interface Draft {
  name: string;
  email: string;
  subject: string;
  message: string;
  updatedAt: string;
}

/** Where each app sits on the phone's home screen: the grid, or the dock (up to four). */
/** Apps kept together under one icon. Without a name of its own it is called after what is in it: see folderName. */
export interface HomeFolder {
  id: string;
  name: string;
  apps: AppId[];
}

export interface MobileLayout {
  /** Taken off the home screen; still in the App Library. */
  hidden?: AppId[];
  grid: (AppId | HomeFolder)[];
  dock: AppId[];
}

interface SettingsState {
  theme: ThemePref;
  accent: string;
  wallpaper: WallpaperId;
  dockSize: number;
  magnify: boolean;
  /** Out of sight until the pointer reaches the bottom of the screen. */
  dockAutoHide: boolean;
  /** How a window goes into the Dock. */
  minimizeEffect: "genie" | "scale";
  showWidgets: boolean;
  /** Widgets that were switched off one by one. */
  hiddenWidgets: WidgetId[];
  /** Fade the widgets' colours while a window is active. */
  dimWidgets: boolean;
  introEveryVisit: boolean;
  /** Has closed the welcome panel once: no more hints about getting around. */
  welcomed: boolean;
  /** Also on when the visitor's own system asks for it: see prefersLessMotion. */
  reduceMotion: boolean;
  reduceTransparency: boolean;
  /** Scale of what there is to read in a window. */
  textSize: number;
  /** The floating button on the phone. null: never touched, which means on. See Assist.tsx. */
  assistiveTouch: boolean | null;
  clock24: boolean;
  fahrenheit: boolean;
  /** English until the visitor picks another, in the welcome panel for one. "auto" follows the browser's language. */
  language: LangPref;
  /** How the Projects window shows its files. */
  finderView: "icons" | "list" | "columns";
  iconPositions: Record<string, { x: number; y: number }>;
  /** Desktop files in the Trash, the newest first, and those that went when it was emptied. */
  trash: string[];
  erased: string[];
  /** null until the visitor rearranges the phone's home screen. */
  mobileLayout: MobileLayout | null;
  /** The widgets above the icons on the phone's first home page. */
  homeWidgets: WidgetId[];
  draft: Draft | null;
  /** Messages was opened once: no more badge on its icon. */
  messagesRead: boolean;
  /** On the phone: went home once by swiping up, so that needs no explaining any more. */
  knowsHome: boolean;
  sent: SentMail[];
  update: (patch: Partial<Omit<SettingsState, "update" | "reset">>) => void;
  reset: () => void;
}

const defaults = {
  theme: "light" as ThemePref,
  accent: "#0a84ff",
  wallpaper: "hills" as WallpaperId,
  dockSize: 52,
  magnify: true,
  dockAutoHide: false,
  minimizeEffect: "genie" as SettingsState["minimizeEffect"],
  showWidgets: true,
  hiddenWidgets: HIDDEN_AT_FIRST,
  dimWidgets: false,
  introEveryVisit: true,
  welcomed: false,
  reduceMotion: false,
  reduceTransparency: false,
  textSize: 1,
  assistiveTouch: null as boolean | null,
  clock24: false,
  fahrenheit: false,
  language: "en" as LangPref,
  finderView: "columns" as SettingsState["finderView"],
  iconPositions: {},
  trash: [] as string[],
  erased: [] as string[],
  mobileLayout: null as MobileLayout | null,
  homeWidgets: ["profile"] as WidgetId[],
  draft: null,
  messagesRead: false,
  knowsHome: false,
  sent: [],
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaults,
      update: (patch) => set(patch),
      reset: () => set({ ...defaults }),
    }),
    {
      name: "gilang-os-settings",
      version: 6,
      migrate: (old, version) => {
        const s = old as SettingsState;
        // 2: the desktop icons moved to the right and are files now, so places saved for the old ones mean nothing.
        if (version < 2) s.iconPositions = {};
        // 3: Hills took over from Architecture as the default, which is saved along with any other setting.
        if (version < 3 && s.wallpaper === "architecture") s.wallpaper = "hills";
        // 4: widgets stay in full colour by default. "Automatic" was the old default, saved for everyone, so it is not a choice anyone made.
        if (version < 4) s.dimWidgets = false;
        // 5: fewer widgets are on. The old default was saved for everyone; a visitor's own pick stays.
        if (version < 5 && !s.hiddenWidgets?.length) s.hiddenWidgets = HIDDEN_AT_FIRST;
        // 6: the intro plays every time again, and English is the default instead of the browser's language.
        if (version < 6) {
          s.introEveryVisit = true;
          if (s.language === "auto") s.language = "en";
        }
        return s;
      },
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);
