import { create } from "zustand";
import { useOS } from "../../store";
import { t as tr } from "@/lib/i18n";

/** The address of the start page. */
export const START = "";

export interface Entry {
  url: string;
  title?: string;
}

export interface Tab {
  id: string;
  entries: Entry[];
  index: number;
  /** What the frame was last told to load, and a counter so that loading it again makes a fresh frame. */
  src: string;
  nav: number;
  /** The visitor followed a link inside another site's page; browsers don't tell us where to. */
  drifted: boolean;
}

export type Engine = "google" | "bing";

interface BrowserState {
  tabs: Tab[];
  activeId: string;
  engine: Engine;
  setEngine: (engine: Engine) => void;
  select: (id: string) => void;
  newTab: (url?: string, title?: string) => void;
  closeTab: (id: string) => void;
  go: (url: string, title?: string) => void;
  back: () => void;
  forward: () => void;
  reload: () => void;
  setTitle: (id: string, title: string) => void;
  /** A page of this site moved on by itself (its links were clicked): record it without reloading. */
  follow: (id: string, url: string, title?: string) => void;
  drift: (id: string) => void;
}

let count = 0;
function makeTab(url = START, title?: string): Tab {
  return { id: `tab-${++count}`, entries: [{ url, title }], index: 0, src: url, nav: 0, drifted: false };
}

export const current = (tab: Tab) => tab.entries[tab.index];
export const canGoBack = (tab: Tab) => tab.drifted || tab.index > 0;

function pushEntry(tab: Tab, entry: Entry): Tab {
  const entries = [...tab.entries.slice(0, tab.index + 1), entry];
  return { ...tab, entries, index: entries.length - 1 };
}

const jump = (tab: Tab, index: number): Tab => ({ ...tab, index, src: tab.entries[index].url, nav: tab.nav + 1, drifted: false });

const first = makeTab();

export const useBrowser = create<BrowserState>()((set, get) => {
  const edit = (id: string, fn: (t: Tab) => Tab) => set((s) => ({ tabs: s.tabs.map((t) => (t.id === id ? fn(t) : t)) }));
  const editActive = (fn: (t: Tab) => Tab) => edit(get().activeId, fn);
  return {
    tabs: [first],
    activeId: first.id,
    engine: "google",
    setEngine: (engine) => set({ engine }),
    select: (activeId) => set({ activeId }),
    newTab: (url, title) => {
      const tab = makeTab(url, title);
      set((s) => ({ tabs: [...s.tabs, tab], activeId: tab.id }));
    },
    closeTab: (id) => {
      const { tabs, activeId } = get();
      const i = tabs.findIndex((t) => t.id === id);
      const rest = tabs.filter((t) => t.id !== id);
      if (!rest.length) {
        // The last tab takes the window with it; next time starts fresh.
        const tab = makeTab();
        set({ tabs: [tab], activeId: tab.id });
        useOS.getState().close("browser");
        return;
      }
      set({ tabs: rest, activeId: activeId === id ? rest[Math.min(i, rest.length - 1)].id : activeId });
    },
    go: (url, title) =>
      editActive((t) => {
        // The same address again is a reload, not a new step.
        if (current(t).url === url) return jump(t, t.index);
        const next = pushEntry(t, { url, title });
        return jump(next, next.index);
      }),
    back: () => editActive((t) => (t.drifted ? jump(t, t.index) : t.index > 0 ? jump(t, t.index - 1) : t)),
    forward: () => editActive((t) => (t.index < t.entries.length - 1 ? jump(t, t.index + 1) : t)),
    reload: () => editActive((t) => jump(t, t.index)),
    setTitle: (id, title) =>
      edit(id, (t) => (current(t).title === title ? t : { ...t, entries: t.entries.map((e, i) => (i === t.index ? { ...e, title } : e)) })),
    follow: (id, url, title) => edit(id, (t) => (current(t).url === url ? t : pushEntry(t, { url, title }))),
    drift: (id) => edit(id, (t) => (t.drifted ? t : { ...t, drifted: true })),
  };
});

/* ───────────────────────── Addresses ───────────────────────── */

const SEARCH: Record<Engine, (q: string) => string> = {
  // igu=1 is the version of Google that may be shown in a frame.
  google: (q) => `https://www.google.com/search?igu=1&q=${encodeURIComponent(q)}`,
  bing: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}`,
};

export const searchUrl = (q: string, engine = useBrowser.getState().engine) => SEARCH[engine](q);

/** Google in the version made for a frame: known to work, so there is nothing to check first. */
export const isFramedGoogle = (url: string) => /^https:\/\/www\.google\.com\/.*[?&]igu=1\b/.test(url);

/** The words being searched for, when `url` is one of our search pages. */
export function searchTerms(url: string) {
  return /^https:\/\/www\.(google|bing)\.com\/search\?/.test(url) ? new URL(url).searchParams.get("q") : null;
}

/** Pages of this site are kept as paths ("/work"), everything else as full https addresses. */
export const isOwn = (url: string) => url.startsWith("/");

export function normalize(url: string) {
  const u = new URL(url, window.location.origin);
  if (u.origin === window.location.origin) return u.pathname === "/" ? START : u.pathname + u.search + u.hash;
  // An http page can't be framed from an https one, and nearly every site answers on https.
  if (u.protocol === "http:") u.protocol = "https:";
  // Google's own pages refuse a frame, except in the version made for one.
  if (/^(www\.)?google\.(com|co\.id)$/.test(u.hostname) && /^\/(webhp|search)?$/.test(u.pathname)) {
    u.hostname = "www.google.com";
    u.searchParams.set("igu", "1");
  }
  return u.href;
}

/** Whether what was typed is an address rather than something to search for. */
export function looksLikeAddress(input: string) {
  const s = input.trim();
  if (/^https?:\/\/\S+$/i.test(s)) return URL.canParse(s);
  if (/^\/\S*$/.test(s)) return true;
  return /^[\p{L}\d-]+(\.[\p{L}\d-]+)*\.\p{L}{2,}(:\d+)?([/?#]\S*)?$/u.test(s) && URL.canParse(`https://${s}`);
}

/** What was typed in the address bar → where to go. Anything that isn't an address is a search. */
export function resolveInput(input: string) {
  const s = input.trim();
  if (!s) return START;
  if (!looksLikeAddress(s)) return searchUrl(s);
  return normalize(/^(https?:\/\/|\/)/i.test(s) ? s : `https://${s}`);
}

export function hostOf(url: string) {
  if (isOwn(url)) return window.location.host;
  return URL.canParse(url) ? new URL(url).hostname.replace(/^www\./, "") : url;
}

export function tabTitle(tab: Tab) {
  const { url, title } = current(tab);
  if (url === START) return tr("Start Page", "Halaman Awal");
  if (tab.drifted) return hostOf(url);
  const q = searchTerms(url);
  return title ?? (q ? `${q} · Search` : hostOf(url));
}

/** Sites of mine that refuse to be shown inside another page. The visitor's own browser can show them live. */
const REFUSE_FRAMES = new Set(["itech-dev.store"]);

/**
 * Open a web address in the Browser app: in the tab that already shows it, in an unused
 * start page, or in a new tab.
 */
export function openUrl(address: string, title?: string) {
  const url = normalize(address);
  if (URL.canParse(url) && REFUSE_FRAMES.has(new URL(url).hostname)) return void window.open(url, "_blank", "noopener");
  const { tabs, activeId, select, newTab, go } = useBrowser.getState();
  const active = tabs.find((t) => t.id === activeId);
  const there = tabs.find((t) => current(t).url === url && !t.drifted);
  if (there) select(there.id);
  else if (active && current(active).url === START) go(url, title);
  else newTab(url, title);
  useOS.getState().open("browser");
}

/** Show an empty tab, reusing the current one if it is empty already. */
export function newBrowserTab() {
  const { tabs, activeId, newTab } = useBrowser.getState();
  const active = tabs.find((t) => t.id === activeId);
  if (!active || current(active).url !== START) newTab();
  useOS.getState().open("browser");
}

/**
 * Click handler for a whole area: links meant for a new browser tab open in the Browser app
 * instead. Modified clicks and links marked data-external keep their normal behaviour.
 */
export function catchLinks(e: { target: EventTarget | null; button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; defaultPrevented: boolean; preventDefault: () => void }) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  // Not instanceof: the click may come from a page in a frame, which has its own Element.
  const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a || a.target !== "_blank" || a.hasAttribute("download") || a.dataset.external !== undefined || !/^https?:$/.test(a.protocol)) return;
  e.preventDefault();
  openUrl(a.href);
}
