"use client";

import { motion, useTransform } from "motion/react";
import { useEffect, useLayoutEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import { appMeta, type AppId } from "./meta";
import { useOS, useSettings, wallpapers, type HomeFolder } from "./store";
import { Alert } from "./Alert";
import { AppIcon, Badge, I } from "./icons";
import { useNow } from "./hooks";
import { TodayWidgets } from "./Widgets";
import { unlockProgress } from "./BootScreen";
import { topColor } from "./mobile/AppScreen";
import { AppStack } from "./mobile/AppStack";
import { AssistiveTouch, hasSystemBar } from "./mobile/Assist";
import { StatusRow } from "./mobile/StatusBar";
import { useStackHistory, visibleStack } from "./mobile/history";
import { launch, useTaskTracking } from "./mobile/tasks";
import { HomeBar, Switcher } from "./mobile/Switcher";
import { QuickActions } from "./mobile/QuickActions";
import { useLongPress } from "./mobile/gesture";
import { dragScale, dragX, dragY, folderName, hideApp, isFolder, keyOf, openMenu, startDrag, useHome, useHomePages, useLayout, type HomeItem } from "./mobile/home";
import { FolderIcon, FolderView } from "./mobile/Folder";
import { LiftMenu, liftUp } from "./mobile/Lift";
import { HomeWidgets, RemoveBadge, WidgetGallery } from "./mobile/HomeWidgets";
import { AppLibrary } from "./mobile/AppLibrary";
import { DisplayFilter } from "./Display";
import { Island } from "./mobile/Island";
import { Panels, focusSearch, openSearchFromTap } from "./mobile/Panels";
import { Banners } from "./mobile/NotificationCenter";
import { useNoticeHistory } from "./mobile/notices";
import { beginPull, settlePull, sheetProgress, useSheet } from "./mobile/sheets";
import { locale, t } from "@/lib/i18n";

/** On the phone, System Settings is just Settings, as on an iPhone. */
function label(app: AppId) {
  return app === "settings" ? t("Settings", "Pengaturan") : appMeta[app].title;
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
      <Bottom />
      <HomeBar />
      <FolderView tile={(app, i) => <Tile key={app} app={app} index={i} />} />
      <DragOverlay />
      <QuickActions />
      <WidgetGallery />
      <AppStack />
      <LiftMenu />
      <Switcher />
      <Panels />
      <Alert />
      <Island />
      <AssistiveTouch />
      <SystemBars />
      <Banners />
      <DisplayFilter />
    </motion.div>
  );
}

/** The bars around the page belong to the phone or its browser: they take the colour of what is on screen. */
function SystemBars() {
  const top = useOS((s) => visibleStack(s.windows).at(-1));
  const theme = useSettings((s) => s.theme);
  const wallpaper = useSettings((s) => s.wallpaper);
  const app = top?.app;
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) return;
    const before = meta.content;
    // After the theme has been applied.
    const frame = requestAnimationFrame(() => {
      const screen = [...document.querySelectorAll(".phone-app")].at(-1);
      meta.content = (app && topColor(app)) || (screen && getComputedStyle(screen).backgroundColor) || wallpapers.find((w) => w.id === wallpaper)!.top;
    });
    return () => {
      cancelAnimationFrame(frame);
      meta.content = before;
    };
  }, [app, theme, wallpaper]);
  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-system-bar", hasSystemBar());
    return () => root.removeAttribute("data-system-bar");
  }, []);
  return null;
}

function StatusBar() {
  const editing = useHome((s) => s.editing);
  return (
    <div className="relative shrink-0">
      {/* While editing, the buttons are in its place. */}
      <StatusRow className={`[text-shadow:0_1px_2px_rgba(0,0,0,.25)] transition-opacity duration-200 ${editing ? "opacity-0" : ""}`} />
      {editing && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={() => useHome.setState({ gallery: true })}
          aria-label={t("Add widgets", "Tambah widget")}
          className="glass absolute top-[calc(env(safe-area-inset-top)+10px)] left-4 z-[59] grid h-[29px] w-[46px] place-items-center rounded-full bg-white/30 active:bg-white/45"
        >
          <I.plus size={18} strokeWidth={2.6} />
        </motion.button>
      )}
      {editing && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={() => useHome.getState().setEditing(false)}
          className="glass absolute top-[calc(env(safe-area-inset-top)+10px)] right-4 z-[59] rounded-full bg-white/30 px-4 py-1 text-[14px] font-semibold [text-shadow:none] active:bg-white/45"
        >
          {t("Done", "Selesai")}
        </motion.button>
      )}
    </div>
  );
}

/* ───────────────────────── Pages ───────────────────────── */

/** Today, the home pages, then the App Library. */
function usePageCount() {
  return useHomePages().length + 2;
}

/** Swipe sideways between the Today page and the apps, like a phone's home screen. */
function Pager() {
  const ref = useRef<HTMLDivElement>(null);
  const pages = useHomePages();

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
        // Only while it is being turned, not when it is put on a page (see useLayoutEffect above).
        if (Math.abs(el.scrollLeft / el.clientWidth - useHome.getState().page) > 0.02) turning();
      }}
      className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <section aria-label={t("Today", "Hari Ini")} className="os-scroll h-full w-full shrink-0 snap-start snap-always overscroll-y-contain px-5 pt-3 pb-12">
        <TodayPage />
      </section>
      {pages.map((pg, i) => (
        // Home pages hold what fits on the screen and never scroll, like a phone's.
        <section key={i} aria-label={t(`Home page ${i + 1}`, `Halaman utama ${i + 1}`)} className="h-full w-full shrink-0 snap-start snap-always overflow-hidden px-5 pt-3" onClick={editingTap}>
          <HomePage first={i === 0} start={pg.start} cap={pg.cap} apps={pg.apps} />
        </section>
      ))}
      <section aria-label={t("App Library", "App Library")} className="os-scroll h-full w-full shrink-0 snap-start snap-always overscroll-y-contain px-5 pt-3 pb-12" onClick={editingTap}>
        <AppLibrary onEditingTap={editingTap} />
      </section>
    </div>
  );
}

let settled: ReturnType<typeof setTimeout>;
/** The pages are moving: the Search button shows the dots until a moment after they stop. */
function turning() {
  clearTimeout(settled);
  if (!useHome.getState().turning) useHome.setState({ turning: true });
  settled = setTimeout(() => useHome.setState({ turning: false }), 1100);
}

/** The dock and the Search button. Today and the App Library have the whole screen to themselves. */
function Bottom() {
  const page = useHome((s) => s.page);
  const count = usePageCount();
  const hidden = page === 0 || page === count - 1;
  return (
    <motion.div
      className="absolute inset-x-3 bottom-[calc(max(6px,env(safe-area-inset-bottom))+16px)]"
      initial={false}
      animate={{ opacity: hidden ? 0 : 1, y: hidden ? 26 : 0 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
      inert={hidden}
    >
      <SearchPill page={page} count={count} />
      <Dock />
    </motion.div>
  );
}

/** Tap it (or pull down on the page) to search. While the pages turn it shows where you are, and the dots can be tapped. */
function SearchPill({ page, count }: { page: number; count: number }) {
  const dots = useHome((s) => s.turning || s.editing);
  const go = (i: number) => {
    const el = document.querySelector<HTMLElement>("[data-pager]");
    el?.scrollTo({ left: el.clientWidth * i, behavior: "smooth" });
  };
  return (
    <div className="mb-2.5 flex justify-center">
      <div className="glass relative flex h-[30px] items-center justify-center rounded-full bg-white/20 text-[13px] font-semibold [text-shadow:0_1px_2px_rgba(0,0,0,.25)]">
        <button onClick={openSearchFromTap} inert={dots} className={`flex h-full items-center gap-1.5 px-3.5 transition-opacity duration-200 active:opacity-60 ${dots ? "opacity-0" : ""}`}>
          <I.search size={13} strokeWidth={2.6} /> {t("Search", "Cari")}
        </button>
        <div inert={!dots} className={`absolute inset-0 flex items-center justify-center gap-[7px] transition-opacity duration-200 ${dots ? "" : "opacity-0"}`} role="tablist" aria-label={t("Home pages", "Halaman utama")}>
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={page === i}
              aria-label={i === 0 ? t("Today", "Hari Ini") : i === count - 1 ? t("App Library", "App Library") : t(`Home page ${i}`, `Halaman utama ${i}`)}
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
        <div className="text-[13px] font-semibold tracking-wide text-white/80 uppercase">{now ? now.toLocaleDateString(locale(), { weekday: "long" }) : t("Today", "Hari Ini")}</div>
        <div className="text-[30px] leading-tight font-bold">{now ? now.toLocaleDateString(locale(), { month: "long", day: "numeric" }) : ""}</div>
      </div>
      <TodayWidgets />
    </>
  );
}

/** A home page: up to a screenful of apps. The first one also carries the widgets, so it holds fewer. */
function HomePage({ first, start, cap, apps }: { first: boolean; start: number; cap: number; apps: HomeItem[] }) {
  return (
    <>
      {first && <HomeWidgets />}

      <div data-grid data-start={start} data-cap={cap} className="grid grid-cols-4 gap-x-3 gap-y-5">
        {apps.map((item, i) => (isFolder(item) ? <FolderTile key={item.id} folder={item} index={start + i} /> : <Tile key={item} app={item} index={start + i} />))}
      </div>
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

/** While icons jiggle: pick this one up. */
const dragHandlers = (item: HomeItem) => ({
  onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    startDrag(item, e);
  },
  onContextMenu: (e: MouseEvent) => e.preventDefault(),
});

const TILE = {
  layout: "position",
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1 },
} as const;
const settle = (index: number, editing: boolean) => ({ type: "spring", stiffness: 520, damping: 40, delay: editing ? 0 : 0.03 * index }) as const;
const NAME = "whitespace-nowrap text-[12px] font-medium [text-shadow:0_1px_2px_rgba(0,0,0,.4)]";

/** A folder on the home screen. Tap to open it; hold it to give it another name. */
function FolderTile({ folder, index }: { folder: HomeFolder; index: number }) {
  const editing = useHome((s) => s.editing);
  const lifted = useHome((s) => !!s.drag && keyOf(s.drag.item) === folder.id);
  const into = useHome((s) => s.into === folder.id);
  const unread = useSettings((s) => folder.apps.includes("messages") && !s.messagesRead);
  const hold = useLongPress((el) =>
    liftUp(el.querySelector<HTMLElement>("[data-folder]")!, [
      { label: t("Rename", "Ganti Nama"), icon: <I.compose size={18} />, run: () => useHome.getState().openFolder(folder.id, true) },
      { label: t("Edit Home Screen", "Edit Layar Home"), icon: <I.grid size={18} />, run: () => useHome.getState().setEditing(true) },
    ]),
  );
  return (
    <motion.div {...TILE} data-tile={folder.id} transition={settle(index, editing)}>
      <button
        {...(editing ? dragHandlers(folder) : hold)}
        onClick={() => !useHome.getState().editing && useHome.getState().openFolder(folder.id)}
        aria-label={t(`${folderName(folder)}, folder with ${folder.apps.length} apps`, `${folderName(folder)}, folder berisi ${folder.apps.length} app`)}
        className={`no-callout flex w-full flex-col items-center gap-1.5 ${editing ? "touch-none" : ""}`}
      >
        <span
          data-folder={folder.id}
          className={`relative block rounded-[15px] ${editing ? "jiggle" : "icon-press"}`}
          style={{ animationDelay: `${(index % 4) * -0.07}s`, visibility: lifted ? "hidden" : undefined }}
        >
          <span className={`block transition-transform duration-200 ${into ? "scale-[1.18]" : ""}`}>
            <FolderIcon folder={folder} size={60} />
          </span>
          {unread && <Badge size={60} />}
        </span>
        <span className={NAME}>{folderName(folder)}</span>
      </button>
    </motion.div>
  );
}

/**
 * An app on the home screen. Tap to open, press and hold for its shortcuts;
 * while editing, drag it anywhere on the grid or into the dock.
 */
function Tile({ app, index, inDock = false }: { app: AppId; index: number; inDock?: boolean }) {
  const editing = useHome((s) => s.editing);
  const lifted = useHome((s) => s.drag?.item === app);
  // Another app is held over this one: they are about to share a folder.
  const into = useHome((s) => s.into === app);
  const unread = useSettings((s) => app === "messages" && !s.messagesRead);
  const hold = useLongPress((el) => openMenu(app, el.querySelector("[data-launch]")));
  const handlers = editing ? dragHandlers(app) : hold;

  return (
    <motion.div
      {...TILE}
      className="relative"
      data-tile={app}
      transition={settle(index, editing)}
    >
      <button
        {...handlers}
        onClick={(e) => {
          if (useHome.getState().editing) return;
          launch(app, e.currentTarget.querySelector("[data-launch]"), () => useOS.getState().open(app));
        }}
        aria-label={inDock ? t(`Open ${appMeta[app].title}`, `Buka ${appMeta[app].title}`) : undefined}
        className={`no-callout flex w-full flex-col items-center gap-1.5 ${editing ? "touch-none" : ""}`}
      >
        <span
          data-launch={app}
          className={`relative block ${editing ? "jiggle" : "icon-press"}`}
          style={{ animationDelay: `${(index % 4) * -0.07}s`, visibility: lifted ? "hidden" : undefined }}
        >
          {into && <span aria-hidden className="absolute -inset-2 rounded-[21px] bg-white/45" />}
          <span className={`relative block transition-transform duration-200 ${into ? "scale-[.72]" : ""}`}>
            <AppIcon app={app} size={inDock ? 56 : 60} />
          </span>
          {unread && <Badge size={60} />}
        </span>
        {!inDock && <span className={NAME}>{label(app)}</span>}
      </button>
      {editing && !lifted && <RemoveBadge label={t(`Remove ${label(app)} from the Home Screen`, `Hapus ${label(app)} dari layar Home`)} onClick={() => hideApp(app)} className={`-top-3 ${inDock ? "-left-4" : "left-1/2 -ml-[46px]"}`} />}
    </motion.div>
  );
}

/** The icon being dragged, floating under the finger. */
function DragOverlay() {
  const drag = useHome((s) => s.drag);
  if (!drag) return null;
  return (
    <motion.div className="pointer-events-none absolute top-0 left-0 z-[45] drop-shadow-[0_12px_20px_rgba(0,0,0,.35)]" style={{ x: dragX, y: dragY, scale: dragScale }}>
      {isFolder(drag.item) ? <FolderIcon bare folder={drag.item} size={drag.size} /> : <AppIcon app={drag.item} size={drag.size} />}
    </motion.div>
  );
}
