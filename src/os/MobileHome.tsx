"use client";

import { motion, useTransform } from "motion/react";
import { useEffect, useLayoutEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { appMeta, type AppId } from "./meta";
import { useOS, useSettings } from "./store";
import { Alert } from "./Alert";
import { AppIcon, Badge, I } from "./icons";
import { bigTime, useNow, useWeather } from "./hooks";
import { Avatar } from "./ui";
import { TodayWidgets } from "./Widgets";
import { unlockProgress } from "./BootScreen";
import { openProject } from "./finder/files";
import { ProjectCover } from "@/components/ProjectCover";
import { AppStack } from "./mobile/AppStack";
import { useStackHistory } from "./mobile/history";
import { launch, useTaskTracking } from "./mobile/tasks";
import { HomeBar, Switcher } from "./mobile/Switcher";
import { QuickActions } from "./mobile/QuickActions";
import { useLongPress } from "./mobile/gesture";
import { dragScale, dragX, dragY, homePages, openMenu, startDrag, useHome, useLayout } from "./mobile/home";
import { AppLibrary } from "./mobile/AppLibrary";
import { Panels, focusSearch, openSearchFromTap } from "./mobile/Panels";
import { Banners } from "./mobile/NotificationCenter";
import { useNoticeHistory, useNotices } from "./mobile/notices";
import { beginPull, settlePull, sheetProgress, useSheet } from "./mobile/sheets";

function label(app: AppId) {
  const t = appMeta[app].title;
  return t === "System Settings" ? "Settings" : t;
}

/** While icons jiggle, a tap on anything but an icon ends editing instead of opening it. */
function editingTap(e: MouseEvent) {
  if (!useHome.getState().editing) return false;
  if (!(e.target as Element).closest("[data-tile]")) useHome.getState().setEditing(false);
  return true;
}

export function MobileHome() {
  useStackHistory();
  useTaskTracking();
  useNoticeHistory();
  const editing = useHome((s) => s.editing);

  useEffect(() => {
    if (!editing) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") useHome.getState().setEditing(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [editing]);

  // Coming in from the lock screen, the home screen zooms into place.
  const zoom = useTransform(unlockProgress, [0, 1], [1.14, 1]);

  return (
    <motion.div className="absolute inset-0 flex flex-col text-white" style={{ scale: zoom }}>
      <StatusBar />
      <Pager />
      <div className="absolute inset-x-3 bottom-[calc(max(6px,env(safe-area-inset-bottom))+16px)]">
        <SearchPill />
        <Dock />
      </div>
      <HomeBar />
      <DragOverlay />
      <QuickActions />
      <AppStack />
      <Switcher />
      <Panels />
      <Alert />
      <Banners />
    </motion.div>
  );
}

function StatusBar() {
  const now = useNow(15000);
  const editing = useHome((s) => s.editing);
  const dnd = useNotices((s) => s.dnd);
  return (
    <div className="relative flex h-[calc(2.75rem+env(safe-area-inset-top))] shrink-0 items-center justify-between px-6 pt-[calc(.25rem+env(safe-area-inset-top))] text-[14px] font-semibold [text-shadow:0_1px_2px_rgba(0,0,0,.3)]">
      {/* Installed as an app, the phone shows its own clock and battery right above. */}
      <span className="tabular-nums [@media(display-mode:standalone)]:invisible">{now ? bigTime(now) : "9:41"}</span>
      <span className="flex items-center gap-1.5 [@media(display-mode:standalone)]:invisible">
        {dnd && <I.moon size={14} aria-label="Focus on" />}
        <span className="flex items-end gap-[2px]" aria-hidden>
          {[4, 6, 8, 10].map((h) => (
            <i key={h} className="block w-[3px] rounded-sm bg-white" style={{ height: h }} />
          ))}
        </span>
        <I.wifi size={15} />
        <I.battery size={22} strokeWidth={1.5} />
      </span>
      {editing && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={() => useHome.getState().setEditing(false)}
          className="glass absolute right-4 bottom-0 rounded-full bg-white/30 px-4 py-1 text-[14px] font-semibold [text-shadow:none] active:bg-white/45"
        >
          Done
        </motion.button>
      )}
    </div>
  );
}

/* ───────────────────────── Pages ───────────────────────── */

/** Today, the home pages, then the App Library. */
function usePageCount() {
  return homePages(useLayout().grid).length + 2;
}

/** Swipe sideways between the Today page and the apps, like a phone's home screen. */
function Pager() {
  const ref = useRef<HTMLDivElement>(null);
  const pages = homePages(useLayout().grid);

  // Start on the apps page (or wherever the visitor left it).
  useLayoutEffect(() => {
    const el = ref.current;
    if (el) el.scrollLeft = el.clientWidth * useHome.getState().page;
  }, []);

  // Pull down on a page that is scrolled to the top: Search comes down with the finger.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let start: { x: number; y: number; top: number } | null = null;
    let pulling = false;
    const down = (e: TouchEvent) => {
      pulling = false;
      start = null;
      if (e.touches.length !== 1 || useHome.getState().editing || useSheet.getState().sheet) return;
      const t = e.touches[0];
      start = { x: t.clientX, y: t.clientY, top: (e.target as Element).closest("section")?.scrollTop ?? 0 };
    };
    const move = (e: TouchEvent) => {
      if (!start) return;
      const t = e.touches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (!pulling) {
        // Sideways (changing page) or up (scrolling): not a pull.
        if (start.top > 0 || Math.abs(dx) > 10 || dy < -10) return void (start = null);
        if (dy < 12) return;
        pulling = true;
        beginPull("search");
      }
      e.preventDefault();
      sheetProgress.set(Math.max(0, Math.min(1, (dy - 12) / 180)));
    };
    const up = () => {
      if (pulling) {
        const open = sheetProgress.get() > 0.4;
        settlePull(open);
        if (open) focusSearch();
      }
      start = null;
      pulling = false;
    };
    el.addEventListener("touchstart", down, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", up);
    el.addEventListener("touchcancel", up);
    return () => {
      el.removeEventListener("touchstart", down);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", up);
      el.removeEventListener("touchcancel", up);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-pager
      onScroll={(e) => {
        const el = e.currentTarget;
        useHome.getState().setPage(Math.round(el.scrollLeft / el.clientWidth));
      }}
      className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <section aria-label="Today" className="os-scroll h-full w-full shrink-0 snap-start snap-always overscroll-y-contain px-5 pt-3 pb-40">
        <TodayPage />
      </section>
      {pages.map((pg, i) => (
        // Home pages hold what fits on the screen and never scroll, like a phone's.
        <section key={i} aria-label={`Home page ${i + 1}`} className="h-full w-full shrink-0 snap-start snap-always overflow-hidden px-5 pt-3" onClick={editingTap}>
          <HomePage first={i === 0} start={pg.start} cap={pg.cap} apps={pg.apps} />
        </section>
      ))}
      <section aria-label="App Library" className="os-scroll h-full w-full shrink-0 snap-start snap-always overscroll-y-contain px-5 pt-3 pb-40" onClick={editingTap}>
        <AppLibrary onEditingTap={editingTap} />
      </section>
    </div>
  );
}

/** Above the dock: tap Search (or pull down on the page) to search; the dots switch pages. */
function SearchPill() {
  const page = useHome((s) => s.page);
  const count = usePageCount();
  const go = (i: number) => {
    const el = document.querySelector<HTMLElement>("[data-pager]");
    el?.scrollTo({ left: el.clientWidth * i, behavior: "smooth" });
  };
  return (
    <div className="mb-2.5 flex justify-center">
      <div className="glass flex items-center rounded-full bg-white/20 text-[13px] font-semibold [text-shadow:0_1px_2px_rgba(0,0,0,.25)]">
        <button onClick={openSearchFromTap} className="flex items-center gap-1.5 py-1.5 pr-2.5 pl-3 active:opacity-60">
          <I.search size={14} strokeWidth={2.4} /> Search
        </button>
        <span className="h-3.5 w-px bg-white/35" aria-hidden />
        <div className="flex items-center gap-1.5 py-1.5 pr-3 pl-2.5" role="tablist" aria-label="Home pages">
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={page === i}
              aria-label={i === 0 ? "Today" : i === count - 1 ? "App Library" : `Home page ${i}`}
              onClick={() => go(i)}
              className={`block size-[7px] rounded-full transition-colors ${page === i ? "bg-white" : "bg-white/40"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function TodayPage() {
  const now = useNow(60000);
  return (
    <>
      <div className="mb-4 px-1 [text-shadow:0_1px_3px_rgba(0,0,0,.35)]">
        <div className="text-[13px] font-semibold tracking-wide text-white/80 uppercase">{now ? now.toLocaleDateString("en-US", { weekday: "long" }) : "Today"}</div>
        <div className="text-[30px] leading-tight font-bold">{now ? now.toLocaleDateString("en-US", { month: "long", day: "numeric" }) : ""}</div>
      </div>
      <TodayWidgets />
    </>
  );
}

/**
 * A home page: up to a screenful of apps. The first one also carries the
 * profile and featured-work cards, so it holds fewer apps.
 */
function HomePage({ first, start, cap, apps }: { first: boolean; start: number; cap: number; apps: AppId[] }) {
  const weather = useWeather();
  const featured = projects[0];

  return (
    <>
      {first && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={(e) => editingTap(e) || launch("about", e.currentTarget, () => useOS.getState().open("about"))}
          className="glass mb-6 flex w-full items-center gap-3.5 rounded-[26px] border border-white/25 bg-white/20 p-4 text-left"
        >
          <Avatar size={58} />
          <div className="min-w-0 flex-1">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/75">Personal space</div>
            <div className="text-[19px] leading-tight font-bold">{profile.name}</div>
            <div className="text-[12.5px] text-white/80">{profile.role}</div>
          </div>
          <div className="text-right text-[12px] leading-tight text-white/85">
            <div className="text-[22px] font-light">{weather ? `${weather.temp}°` : "--°"}</div>
            {profile.coords.city}
          </div>
        </motion.button>
      )}

      <div data-grid data-start={start} data-cap={cap} className="grid grid-cols-4 gap-x-3 gap-y-5">
        {apps.map((app, i) => (
          <Tile key={app} app={app} index={start + i} />
        ))}
      </div>

      {first && (
        <button
          onClick={(e) => editingTap(e) || launch(`project:${featured.slug}`, e.currentTarget.querySelector("[data-launch]"), () => openProject(featured.slug))}
          className="glass mt-6 flex w-full items-center gap-3 rounded-[22px] border border-white/25 bg-white/20 p-3 text-left"
        >
          <span data-launch={`project:${featured.slug}`} className="block w-24 shrink-0 overflow-hidden rounded-xl">
            <ProjectCover project={featured} index={1} variant="thumb" />
          </span>
          <span className="min-w-0">
            <span className="block font-mono text-[10px] tracking-[0.16em] text-white/75 uppercase">Featured / Work file</span>
            <span className="block font-semibold">{featured.name}</span>
            <span className="block truncate text-[12px] text-white/80">{featured.tagline}</span>
          </span>
        </button>
      )}
    </>
  );
}

/* ───────────────────────── Icons ───────────────────────── */

function Dock() {
  const { dock } = useLayout();
  return (
    <div data-dock onClick={editingTap} className="glass flex min-h-[82px] items-center justify-around rounded-[30px] border border-white/25 bg-white/25 px-3 py-3">
      {dock.map((app, i) => (
        <Tile key={app} app={app} index={i} inDock />
      ))}
    </div>
  );
}

/**
 * An app on the home screen. Tap to open, press and hold for its shortcuts;
 * while editing, drag it anywhere on the grid or into the dock.
 */
function Tile({ app, index, inDock = false }: { app: AppId; index: number; inDock?: boolean }) {
  const editing = useHome((s) => s.editing);
  const lifted = useHome((s) => s.drag?.app === app);
  const unread = useSettings((s) => app === "messages" && !s.messagesRead);
  const hold = useLongPress((el) => openMenu(app, el.querySelector("[data-launch]")));
  const handlers = editing
    ? {
        onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          e.preventDefault();
          startDrag(app, e);
        },
        onContextMenu: (e: MouseEvent) => e.preventDefault(),
      }
    : hold;

  return (
    <motion.div
      layout="position"
      data-tile={app}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 520, damping: 40, delay: editing ? 0 : 0.03 * index }}
    >
      <button
        {...handlers}
        onClick={(e) => {
          if (useHome.getState().editing) return;
          launch(app, e.currentTarget.querySelector("[data-launch]"), () => useOS.getState().open(app));
        }}
        aria-label={inDock ? `Open ${appMeta[app].title}` : undefined}
        className={`no-callout flex w-full flex-col items-center gap-1.5 ${editing ? "touch-none" : "active:scale-95"}`}
      >
        <span
          data-launch={app}
          className={`relative block ${editing ? "jiggle" : ""}`}
          style={{ animationDelay: `${(index % 4) * -0.07}s`, visibility: lifted ? "hidden" : undefined }}
        >
          <AppIcon app={app} size={inDock ? 56 : 60} />
          {unread && <Badge size={60} />}
        </span>
        {!inDock && <span className="text-[11.5px] font-medium [text-shadow:0_1px_2px_rgba(0,0,0,.4)]">{label(app)}</span>}
      </button>
    </motion.div>
  );
}

/** The icon being dragged, floating under the finger. */
function DragOverlay() {
  const drag = useHome((s) => s.drag);
  if (!drag) return null;
  return (
    <motion.div className="pointer-events-none absolute top-0 left-0 z-[45] drop-shadow-[0_12px_20px_rgba(0,0,0,.35)]" style={{ x: dragX, y: dragY, scale: dragScale }}>
      <AppIcon app={drag.app} size={drag.size} />
    </motion.div>
  );
}
