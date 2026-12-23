"use client";

import { motion, useAnimate } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { appMeta, dockApps, launcherApps, type AppId } from "./meta";
import { copyWindow, measureWindow, settleCopies, whenDocked, windowElement } from "./genie";
import { prefersLessMotion, useViewport } from "./hooks";
import { MENUBAR_H, dockSpace, fills, immersiveId, useOS, useSettings, type Win } from "./store";
import { AppIcon, Badge } from "./icons";
import { ContextMenu } from "./ContextMenu";
import { TrashGlyph, emptyTrash } from "./finder/trash";
import { LaunchpadGlyph, useLaunchpad } from "./Launchpad";
import { MAGNIFY, useMagnify } from "./useMagnify";
import { t } from "@/lib/i18n";

/** One slot in the Dock. Its size is fixed; useMagnify moves the slot and scales the icon with transforms. */
function DockItem({ size, label, running, badge, trash, onClick, onContextMenu, children }: { size: number; label: string; running?: boolean; badge?: boolean; trash?: boolean; onClick: () => void; onContextMenu?: (e: MouseEvent) => void; children: ReactNode }) {
  const [icon, animate] = useAnimate<HTMLSpanElement>();
  const full = size * MAGNIFY;

  // The icon jumps when its app starts, wherever it was started from.
  const was = useRef(false);
  useEffect(() => {
    const starts = running && !was.current;
    was.current = !!running;
    if (!starts || prefersLessMotion()) return;
    const up = -size * 0.55;
    animate(icon.current, { y: [0, up, 0, up, 0] }, { duration: 1.2, ease: ["easeOut", "easeIn", "easeOut", "easeIn"] });
  }, [running, size, animate, icon]);

  return (
    <button
      data-dock-item
      data-dock-trash={trash}
      aria-label={t(`Open ${label}`, `Buka ${label}`)}
      onClick={onClick}
      onContextMenu={onContextMenu}
      style={{ width: size, height: size + 7 }}
      className="group relative shrink-0 cursor-pointer group-data-moving/dock:will-change-transform"
    >
      <span data-dock-tip className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 rounded-md bg-[rgba(30,30,32,.92)] px-2.5 py-1 text-[12px] whitespace-nowrap text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 group-data-over:opacity-100">
        {label}
      </span>
      <span ref={icon} className="absolute inset-x-0 bottom-[7px] block">
        <span
          data-dock-icon
          className="absolute bottom-0 left-1/2 block origin-bottom group-data-magnified/dock:will-change-transform group-data-over:brightness-75"
          style={{ width: full, height: full, marginLeft: -full / 2, transform: `scale(${1 / MAGNIFY})` }}
        >
          {children}
          {badge && <Badge size={full} />}
        </span>
      </span>
      <span className={`absolute bottom-0 left-1/2 -ml-0.5 size-1 rounded-full bg-[var(--menubar-fg)] transition-opacity ${running ? "opacity-80" : "opacity-0"}`} />
    </button>
  );
}

/** A minimised window in the Dock: a small picture of it, with its app's icon in the corner. The genie flies to and from the picture. */
function WindowThumb({ win, size }: { win: Win; size: number }) {
  const { vw, vh } = useViewport();
  const picture = useRef<HTMLSpanElement>(null);
  const w = fills(win) ? vw : win.w;
  const h = fills(win) ? vh - MENUBAR_H - dockSpace() + 6 : win.h;
  const scale = size / Math.max(w, h);

  useLayoutEffect(() => {
    return whenDocked(win.id, () => {
      const el = windowElement(win.id);
      const to = picture.current;
      if (!el || !to) return;
      to.replaceChildren(copyWindow(measureWindow(el), 0, h));
      settleCopies(to);
    });
  }, [win.id, w, h]);

  return (
    <span data-dock-window={win.id} className="absolute block" style={{ width: w * scale, height: h * scale, left: (size - w * scale) / 2, top: (size - h * scale) / 2 }}>
      <span className="absolute inset-0 block overflow-hidden rounded-[5px] bg-win shadow-[0_0_0_.5px_rgba(0,0,0,.25),0_4px_12px_rgba(0,0,0,.35)]">
        <span ref={picture} inert aria-hidden className="absolute top-0 left-0 block origin-top-left text-left text-base font-normal" style={{ width: w, height: h, transform: `scale(${scale})` }} />
      </span>
      <span className="absolute -right-1 -bottom-1 block">
        <AppIcon app={win.app} size={size * 0.4} />
      </span>
    </span>
  );
}

const Divider = () => <div data-dock-line className="relative mx-1 w-px self-stretch bg-[var(--menubar-fg)] opacity-20" />;

/**
 * Out of sight until the pointer reaches the bottom edge of the screen, or the keyboard gets to the Dock.
 * Leaving has a short delay, so a pointer that slips off for a moment doesn't lose it.
 */
function useAutoHide(on: boolean) {
  const [shown, setShown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = () => {
    clearTimeout(timer.current);
    setShown(true);
  };
  const leave = (ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setShown(false), ms);
  };
  const hover = {
    onPointerEnter: show,
    // A finger leaves as soon as it lifts: give it time to tap an icon.
    onPointerLeave: (e: PointerEvent) => leave(e.pointerType === "mouse" ? 350 : 3000),
  };
  return { away: on && !shown, hover, show, leave };
}

export function Dock({ hidden }: { hidden?: boolean }) {
  const row = useRef<HTMLDivElement>(null);
  const windows = useOS((s) => s.windows);
  const wanted = useSettings((s) => s.dockSize);
  const { vw } = useViewport();
  const immersive = useOS((s) => !!immersiveId(s));
  const hides = useSettings((s) => s.dockAutoHide) || immersive;
  const { away, hover, show, leave } = useAutoHide(hides);
  const magnify = useSettings((s) => s.magnify);
  const unread = useSettings((s) => !s.messagesRead);
  const trashed = useSettings((s) => s.trash.length);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  const os = useOS.getState();

  function launch(app: AppId) {
    const mine = windows.filter((w) => w.app === app).sort((a, b) => b.z - a.z);
    if (mine.length) os.focus(mine[0].id);
    else os.open(app);
  }

  const minimized: Win[] = windows.filter((w) => w.minimized);
  const runningApps = new Set(windows.map((w) => w.app));
  // Like macOS, an app that isn't kept in the Dock is there while it runs.
  const visiting = launcherApps.filter((app) => runningApps.has(app) && !dockApps.includes(app));
  // With many icons the Dock gets smaller instead of wider than the screen.
  const slots = dockApps.length + 2 + visiting.length + minimized.length;
  const dockSize = Math.max(24, Math.min(wanted, Math.floor((vw - 68) / slots) - 6));
  useMagnify(row, { size: dockSize, enabled: magnify, items: [...visiting, ...minimized.map((w) => w.id)].join() });

  const appItem = (app: AppId) => (
    <DockItem key={app} size={dockSize} label={appMeta[app].title} running={runningApps.has(app)} badge={app === "messages" && unread} onClick={() => launch(app)}>
      <AppIcon app={app} size={dockSize * MAGNIFY} />
    </DockItem>
  );

  return (
    <>
      {hides && (
        <div {...hover} aria-hidden className="fixed inset-x-0 bottom-0 z-[799] h-1 touch-none pointer-coarse:h-5">
          {/* Where to touch, on a screen without a pointer. */}
          <span className="absolute bottom-1.5 left-1/2 hidden h-[5px] w-36 -translate-x-1/2 rounded-full bg-[#8e8e93]/70 pointer-coarse:block" />
        </div>
      )}
      <motion.div
        initial={{ y: 120 }}
        animate={{ y: hidden || away ? 120 : 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        className="pointer-events-none fixed inset-x-0 bottom-1.5 z-[800] flex justify-center"
      >
        <div
          ref={row}
          role="toolbar"
          aria-label="Dock"
          {...hover}
          onFocus={(e) => e.target.matches(":focus-visible") && show()}
          onBlur={() => leave(350)}
          className="group/dock pointer-events-auto relative flex items-end gap-[6px] border border-transparent px-2 pt-2 pb-1"
          style={{ height: dockSize + 18 }}
        >
          {/* The glass is separate from the icons, so it can widen without moving them. */}
          <div
            data-dock-plate
            className="glass absolute -inset-px rounded-[26px] border border-[var(--dock-line)] bg-[var(--dock)] shadow-[0_10px_40px_rgba(0,0,0,.22),inset_0_1px_1px_rgba(255,255,255,.35)]"
          />
          {appItem(dockApps[0])}
          <DockItem size={dockSize} label="Launchpad" onClick={() => useLaunchpad.getState().setOpen(!useLaunchpad.getState().open)}>
            <span className="block size-full drop-shadow-[0_3px_6px_rgba(0,0,0,.25)]">
              <LaunchpadGlyph />
            </span>
          </DockItem>
          {[...dockApps.slice(1), ...visiting].map(appItem)}
          <Divider />
          {minimized.map((w) => (
            <DockItem key={w.id} size={dockSize} label={w.title} onClick={() => os.focus(w.id)}>
              <WindowThumb win={w} size={dockSize * MAGNIFY} />
            </DockItem>
          ))}
          <DockItem
            size={dockSize}
            label={t("Trash", "Sampah")}
            trash
            onClick={() => os.open("projects", "trash")}
            onContextMenu={(e) => {
              e.preventDefault();
              setMenu({ x: e.clientX, y: e.clientY });
            }}
          >
            <span className="block size-full drop-shadow-[0_3px_6px_rgba(0,0,0,.25)]">
              <TrashGlyph full={trashed > 0} />
            </span>
          </DockItem>
        </div>
      </motion.div>
      <ContextMenu
        at={menu}
        onClose={closeMenu}
        items={[
          { label: t("Open", "Buka"), onClick: () => os.open("projects", "trash") },
          "sep",
          { label: t("Empty Trash…", "Kosongkan Sampah…"), onClick: emptyTrash, disabled: !trashed },
        ]}
      />
    </>
  );
}
