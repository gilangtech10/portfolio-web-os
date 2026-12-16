"use client";

import { motion, useMotionValue } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { MENUBAR_H, dockSpace, fills, immersiveId, useOS, useSettings, type Tile, type Win } from "./store";
import { appMeta } from "./meta";
import { cancelFlight, flyBack, flyToDock, setAway } from "./genie";
import { prefersLessMotion } from "./hooks";
import type { Spot } from "./spread";
import { I } from "./icons";
import { TileMenu, previewTile, tileAt, tileWindow } from "./tiling";
import { t } from "@/lib/i18n";

type Rect = { x: number; y: number; w: number; h: number };
type Dir = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

/** For fingers the sides are wider, and the bottom right corner is marked as the place to pull. */
const handleClass: Record<Dir, string> = {
  n: "top-0 left-2 right-2 h-1.5 cursor-ns-resize",
  s: "bottom-0 left-2 right-2 h-1.5 cursor-ns-resize pointer-coarse:h-3",
  e: "right-0 top-2 bottom-2 w-1.5 cursor-ew-resize pointer-coarse:w-3",
  w: "left-0 top-2 bottom-2 w-1.5 cursor-ew-resize pointer-coarse:w-3",
  ne: "top-0 right-0 size-3 cursor-nesw-resize",
  nw: "top-0 left-0 size-3 cursor-nwse-resize",
  se: "bottom-0 right-0 size-3 cursor-nwse-resize pointer-coarse:size-9 pointer-coarse:after:absolute pointer-coarse:after:right-1.5 pointer-coarse:after:bottom-1.5 pointer-coarse:after:size-4 pointer-coarse:after:rounded-br-[12px] pointer-coarse:after:border-r-[3px] pointer-coarse:after:border-b-[3px] pointer-coarse:after:border-fg/30",
  sw: "bottom-0 left-0 size-3 cursor-nesw-resize pointer-coarse:size-7",
};

/** A finger can't hover, so on a touch screen the buttons are larger and always show what they do. */
export function TrafficLights({ win, focused, full, onClose, onMinimize, onFull, disableMax }: { win: Win; focused: boolean; full?: boolean; onClose: () => void; onMinimize: () => void; onFull: (e: MouseEvent) => void; disableMax?: boolean }) {
  const base = "grid size-3 place-items-center rounded-full text-black/60 transition-colors pointer-coarse:size-[18px]";
  const glyph = "opacity-0 group-hover/tl:opacity-100 pointer-coarse:scale-125 pointer-coarse:opacity-100";
  const idle = "bg-[#d4d4d6] dark:bg-[#4a4a4d]";
  return (
    <div className="group/tl flex items-center gap-2" role="group" aria-label={t("Window controls", "Kontrol window")}>
      <button aria-label={t("Close window", "Tutup window")} onClick={onClose} className={`${base} ${focused ? "bg-[#ff5f57]" : idle} group-hover/tl:bg-[#ff5f57]`}>
        <I.x size={8} strokeWidth={3} className={glyph} />
      </button>
      <button aria-label={t("Minimize window", "Minimize window")} onClick={onMinimize} className={`${base} ${focused ? "bg-[#febc2e]" : idle} group-hover/tl:bg-[#febc2e]`}>
        <I.minus size={8} strokeWidth={3} className={glyph} />
      </button>
      <TileMenu win={win}>
        <button
          aria-label={full ? t("Exit full screen", "Keluar dari full screen") : t("Enter full screen", "Full screen")}
          title={disableMax || !full ? undefined : t("Exit full screen", "Keluar dari full screen")}
          onClick={onFull}
          disabled={disableMax}
          className={`${base} ${focused && !disableMax ? "bg-[#28c840]" : idle} ${disableMax ? "" : "group-hover/tl:bg-[#28c840]"}`}
        >
          {!disableMax && (full ? <I.shrink size={8} strokeWidth={3} className={glyph} /> : <I.expand size={7} strokeWidth={3} className={glyph} />)}
        </button>
      </TileMenu>
    </div>
  );
}

/**
 * A new window grows out of the desktop icon it was opened from, or just into place. The browser runs this
 * animation by itself, so it stays smooth while the app inside is still being set up.
 */
function appear(el: HTMLElement, { from, x, y, w, h }: Win) {
  const start = from ? `translate(${from.x - x - w / 2}px, ${from.y - y - h / 2}px) scale(.08)` : "translateY(14px) scale(.9)";
  const moves = !prefersLessMotion();
  el.animate(
    [
      { opacity: 0, ...(moves && { transform: start }) },
      { opacity: 1, offset: 0.45 },
      { opacity: 1, ...(moves && { transform: "none" }) },
    ],
    { duration: from ? 380 : 280, easing: "cubic-bezier(.2,.85,.25,1)" },
  );
}

/** `spot`: where the window is while Mission Control or Show Desktop has moved it; `pickable`: a click anywhere on it chooses it. */
export function Window({ win, children, toolbar, spot, pickable }: { win: Win; children: ReactNode; toolbar?: ReactNode; spot?: Spot; pickable?: boolean }) {
  const focusedId = useOS((s) => s.focusedId);
  const { focus, close, minimize, toggleMaximize, toggleFullscreen, setRect } = useOS.getState();
  const immersive = useOS((s) => immersiveId(s) === win.id);
  const menuBarShown = useOS((s) => s.menuBarShown);
  const dockHides = useSettings((s) => s.dockAutoHide);
  const meta = appMeta[win.app];
  const resizable = meta.resizable !== false;
  const focused = focusedId === win.id;

  const [live, setLive] = useState<Rect | null>(null);
  const rect: Rect = live ?? win;
  // Moving a window is a transform while it is being dragged, and becomes its position on release.
  // Changing left/top on every move made the browser lay the window out again each time.
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const root = useRef<HTMLDivElement>(null);

  // Into the Dock and back. This runs after the Dock has made or closed the window's slot.
  // A window in the Dock is hidden rather than see-through, so the Tab key skips it.
  const inDock = useRef<boolean | null>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || inDock.current === win.minimized) return;
    const first = inDock.current === null;
    inDock.current = win.minimized;
    if (first && !win.minimized) appear(el, win);
    else if (first) setAway(el, true);
    else if (win.minimized) flyToDock(win.id, el);
    else flyBack(win.id, el);
  }, [win]);
  useEffect(() => () => cancelFlight(win.id), [win.id]);
  const [dragging, setDragging] = useState(false);

  /** Follows this one finger or mouse until it lets go, or the system takes it away. */
  function follow(e: RPointerEvent, move: (ev: PointerEvent) => void, up: () => void) {
    const mine = (fn: (ev: PointerEvent) => void) => (ev: PointerEvent) => ev.pointerId === e.pointerId && fn(ev);
    const onMove = mine(move);
    const onUp = mine(() => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      up();
    });
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  function track(onMove: (dx: number, dy: number) => Rect, e: RPointerEvent) {
    const sx = e.clientX;
    const sy = e.clientY;
    let latest: Rect | null = null;
    const move = (ev: PointerEvent) => {
      latest = onMove(ev.clientX - sx, ev.clientY - sy);
      setLive(latest);
    };
    const up = () => {
      if (latest) setRect(win.id, { ...latest, tile: undefined, untiled: undefined });
      setLive(null);
      document.body.style.cursor = "";
    };
    follow(e, move, up);
  }

  function onTitleDown(e: RPointerEvent) {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button,a,input")) return;
    focus(win.id);
    if (fills(win)) return;
    let o = { x: win.x, y: win.y, w: win.w, h: win.h };
    const sx = e.clientX;
    const sy = e.clientY;
    let to: { x: number; y: number } | null = null;
    let tile: Tile | null = null;
    const move = (ev: PointerEvent) => {
      if (!to) {
        x.stop();
        y.stop();
        setDragging(true);
        if (win.untiled) {
          // Pulled out of its part of the screen: its own size again, under the pointer at the same point of the title bar.
          const { w, h } = win.untiled;
          o = { x: Math.round(sx - ((sx - o.x) / o.w) * w), y: o.y, w, h };
          setRect(win.id, { ...o, tile: undefined, untiled: undefined });
        }
      }
      tile = resizable && ev.pointerType === "mouse" ? tileAt(ev.clientX, ev.clientY) : null;
      previewTile(tile, win.z);
      to = {
        x: Math.min(Math.max(o.x + ev.clientX - sx, -o.w + 120), window.innerWidth - 120),
        y: Math.min(Math.max(o.y + ev.clientY - sy, MENUBAR_H), window.innerHeight - 60),
      };
      x.set(to.x - o.x);
      y.set(to.y - o.y);
    };
    const up = () => {
      previewTile(null);
      if (!to) return;
      setRect(win.id, to);
      x.jump(0);
      y.jump(0);
      // Turn the position transition back on only once the new position has been drawn.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setDragging(false);
          if (!tile) return;
          tileWindow(win.id, tile);
          // What it goes back to is the place it was taken from, not the edge it was held against.
          if (!win.untiled) setRect(win.id, { untiled: { x: o.x, y: o.y, w: o.w, h: o.h } });
        }),
      );
    };
    follow(e, move, up);
  }

  function onResizeDown(dir: Dir, e: RPointerEvent) {
    e.stopPropagation();
    focus(win.id);
    const o = { x: win.x, y: win.y, w: win.w, h: win.h };
    track((dx, dy) => {
      let { x, y, w, h } = o;
      if (dir.includes("e")) w = Math.max(meta.minW, o.w + dx);
      if (dir.includes("s")) h = Math.max(meta.minH, o.h + dy);
      if (dir.includes("w")) {
        w = Math.max(meta.minW, o.w - dx);
        x = o.x + (o.w - w);
      }
      if (dir.includes("n")) {
        const ny = Math.max(MENUBAR_H, o.y + dy);
        h = Math.max(meta.minH, o.h - (ny - o.y));
        y = o.y + (o.h - h);
      }
      return { x, y, w, h };
    }, e);
  }

  function onTitleKey(e: KeyboardEvent) {
    const step = e.shiftKey ? 50 : 12;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const delta = d[e.key];
    if (!delta || fills(win)) return;
    e.preventDefault();
    setRect(win.id, { x: win.x + delta[0], y: Math.max(MENUBAR_H, win.y + delta[1]) });
  }

  const top = menuBarShown ? MENUBAR_H : 0;
  const style = immersive
    ? { left: 0, top, width: "100vw", height: `calc(100dvh - ${top}px)`, zIndex: win.z }
    : fills(win)
      ? { left: 0, top: MENUBAR_H, width: "100vw", height: `calc(100dvh - ${MENUBAR_H + dockSpace(dockHides) - 6}px)`, zIndex: win.z }
      : { left: rect.x, top: rect.y, width: rect.w, height: rect.h, zIndex: win.z };

  const lights = <TrafficLights win={win} focused={focused} onClose={() => close(win.id)} onMinimize={() => minimize(win.id)} full={win.fullscreen} onFull={(e) => (e.altKey && !win.fullscreen ? toggleMaximize : toggleFullscreen)(win.id)} disableMax={!resizable} />;
  const titleKeys = { tabIndex: 0, onKeyDown: onTitleKey, "aria-label": t(`${win.title} title bar. Arrow keys move the window; hold Shift for larger steps.`, `Title bar ${win.title}. Tombol panah menggeser window; tahan Shift untuk langkah lebih besar.`) };
  const onTitleDouble = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest("button,a,input") && resizable && !win.fullscreen) toggleMaximize(win.id);
  };
  const inAppBar = (e: { target: EventTarget }) => !!(e.target as HTMLElement).closest("[data-titlebar]");

  return (
    <motion.div
      ref={root}
      data-window={win.id}
      role="dialog"
      aria-label={t(`${win.title} window`, `Window ${win.title}`)}
      onPointerDownCapture={() => focus(win.id)}
      className={`absolute flex flex-col overflow-hidden rounded-[18px] bg-win ${live ? "" : dragging ? "will-change-transform" : "transition-[left,top,width,height] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"} ${fills(win) ? "rounded-none!" : ""}`}
      style={{ ...style, x, y, boxShadow: "var(--shadow-win)", pointerEvents: win.minimized ? "none" : "auto" }}
      initial={false}
      animate={{ opacity: 1, scale: 1, x: 0, y: 0, ...spot }}
      // Drawn once and then only moved; at rest without its own layer, so text is at its sharpest.
      onAnimationStart={() => root.current?.style.setProperty("will-change", "transform")}
      onAnimationComplete={() => root.current?.style.removeProperty("will-change")}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.16 } }}
      transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.8 }}
    >
      {meta.unified ? (
        <div {...titleKeys} role="group" className="absolute top-[14px] left-4 z-10 rounded-full p-1.5">
          {lights}
        </div>
      ) : (
        <div className={`relative flex h-11 shrink-0 touch-none items-center border-b border-line bg-win px-4 ${focused ? "" : "opacity-[.92]"}`} onPointerDown={onTitleDown} onDoubleClick={onTitleDouble} {...titleKeys}>
          {lights}
          <div className={`pointer-events-none absolute ${rect.w < 360 ? "right-3 left-19" : "inset-x-28"} truncate text-center text-[13px] font-semibold ${focused ? "text-fg" : "text-faint"}`}>{win.title}</div>
          <div className="ml-auto flex items-center gap-1">{toolbar}</div>
        </div>
      )}
      <div
        className="relative min-h-0 flex-1"
        onPointerDown={meta.unified ? (e) => inAppBar(e) && onTitleDown(e) : undefined}
        onDoubleClick={meta.unified ? (e) => inAppBar(e) && onTitleDouble(e) : undefined}
      >
        {children}
      </div>
      {resizable && !fills(win) && (Object.keys(handleClass) as Dir[]).map((d) => (
        <div key={d} className={`absolute z-20 touch-none ${handleClass[d]}`} onPointerDown={(e) => onResizeDown(d, e)} aria-hidden />
      ))}
      {pickable && (
        <div className="group/pick absolute inset-0 z-30 grid cursor-pointer place-items-center rounded-[inherit] transition-shadow hover:shadow-[inset_0_0_0_6px_var(--accent)]">
          <span
            className="rounded-md bg-[rgba(30,30,32,.92)] px-2.5 py-1 text-[12px] whitespace-nowrap text-white opacity-0 shadow-lg transition-opacity group-hover/pick:opacity-100"
            style={{ scale: 1 / (spot?.scale ?? 1) }}
          >
            {win.title}
          </span>
        </div>
      )}
    </motion.div>
  );
}

export function StandaloneLink({ href, label = t("Open web page in Browser", "Buka halaman web di Browser") }: { href: string; label?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      title={label}
      aria-label={label}
      className="grid size-7 place-items-center rounded-md text-muted transition hover:bg-hover hover:text-fg"
    >
      <I.arrowUpRight size={15} />
    </a>
  );
}
