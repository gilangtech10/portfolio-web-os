"use client";

import { motion, useMotionValue } from "motion/react";
import { useState, type PointerEvent as RPointerEvent, type ReactNode, type KeyboardEvent } from "react";
import { DOCK_SPACE, MENUBAR_H, useOS, type Win } from "./store";
import { appMeta } from "./meta";
import { I } from "./icons";

type Rect = { x: number; y: number; w: number; h: number };
type Dir = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

const handleClass: Record<Dir, string> = {
  n: "top-0 left-2 right-2 h-1.5 cursor-ns-resize",
  s: "bottom-0 left-2 right-2 h-1.5 cursor-ns-resize",
  e: "right-0 top-2 bottom-2 w-1.5 cursor-ew-resize",
  w: "left-0 top-2 bottom-2 w-1.5 cursor-ew-resize",
  ne: "top-0 right-0 size-3 cursor-nesw-resize",
  nw: "top-0 left-0 size-3 cursor-nwse-resize",
  se: "bottom-0 right-0 size-3 cursor-nwse-resize",
  sw: "bottom-0 left-0 size-3 cursor-nesw-resize",
};

export function TrafficLights({ focused, onClose, onMinimize, onMaximize, disableMax }: { focused: boolean; onClose: () => void; onMinimize: () => void; onMaximize: () => void; disableMax?: boolean }) {
  const base = "grid size-3 place-items-center rounded-full text-black/60 transition-colors";
  const idle = "bg-[#d4d4d6] dark:bg-[#4a4a4d]";
  return (
    <div className="group/tl flex items-center gap-2" role="group" aria-label="Window controls">
      <button aria-label="Close window" onClick={onClose} className={`${base} ${focused ? "bg-[#ff5f57]" : idle} group-hover/tl:bg-[#ff5f57]`}>
        <I.x size={8} strokeWidth={3} className="opacity-0 group-hover/tl:opacity-100" />
      </button>
      <button aria-label="Minimize window" onClick={onMinimize} className={`${base} ${focused ? "bg-[#febc2e]" : idle} group-hover/tl:bg-[#febc2e]`}>
        <I.minus size={8} strokeWidth={3} className="opacity-0 group-hover/tl:opacity-100" />
      </button>
      <button
        aria-label="Zoom window"
        onClick={onMaximize}
        disabled={disableMax}
        className={`${base} ${focused && !disableMax ? "bg-[#28c840]" : idle} ${disableMax ? "" : "group-hover/tl:bg-[#28c840]"}`}
      >
        {!disableMax && <I.expand size={7} strokeWidth={3} className="opacity-0 group-hover/tl:opacity-100" />}
      </button>
    </div>
  );
}

export function Window({ win, children, toolbar }: { win: Win; children: ReactNode; toolbar?: ReactNode }) {
  const focusedId = useOS((s) => s.focusedId);
  const { focus, close, minimize, toggleMaximize, setRect } = useOS.getState();
  const meta = appMeta[win.app];
  const resizable = meta.resizable !== false;
  const focused = focusedId === win.id;

  const [live, setLive] = useState<Rect | null>(null);
  const rect: Rect = live ?? win;
  // Moving a window is a transform while it is being dragged, and becomes its position on release.
  // Changing left/top on every move made the browser lay the window out again each time.
  const x = useMotionValue(0);
  const y = useMotionValue(14);
  const [dragging, setDragging] = useState(false);

  function track(onMove: (dx: number, dy: number) => Rect, e: RPointerEvent) {
    const sx = e.clientX;
    const sy = e.clientY;
    let latest: Rect | null = null;
    const move = (ev: PointerEvent) => {
      latest = onMove(ev.clientX - sx, ev.clientY - sy);
      setLive(latest);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      if (latest) setRect(win.id, latest);
      setLive(null);
      document.body.style.cursor = "";
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  function onTitleDown(e: RPointerEvent) {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button,a,input")) return;
    focus(win.id);
    if (win.maximized) return;
    const o = { x: win.x, y: win.y, w: win.w, h: win.h };
    const sx = e.clientX;
    const sy = e.clientY;
    let to: { x: number; y: number } | null = null;
    const move = (ev: PointerEvent) => {
      if (!to) {
        x.stop();
        y.stop();
        setDragging(true);
      }
      to = {
        x: Math.min(Math.max(o.x + ev.clientX - sx, -o.w + 120), window.innerWidth - 120),
        y: Math.min(Math.max(o.y + ev.clientY - sy, MENUBAR_H), window.innerHeight - 60),
      };
      x.set(to.x - o.x);
      y.set(to.y - o.y);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      if (!to) return;
      setRect(win.id, to);
      x.jump(0);
      y.jump(0);
      // Turn the position transition back on only once the new position has been drawn.
      requestAnimationFrame(() => requestAnimationFrame(() => setDragging(false)));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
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
    if (!delta || win.maximized) return;
    e.preventDefault();
    setRect(win.id, { x: win.x + delta[0], y: Math.max(MENUBAR_H, win.y + delta[1]) });
  }

  // Where the window flies when minimised: the centre of the Dock.
  const vw = typeof window === "undefined" ? 1440 : window.innerWidth;
  const vh = typeof window === "undefined" ? 900 : window.innerHeight;
  const toDock = { x: vw / 2 - (rect.x + rect.w / 2), y: vh - 40 - (rect.y + rect.h / 2) };

  const style = win.maximized
    ? { left: 0, top: MENUBAR_H, width: "100vw", height: `calc(100dvh - ${MENUBAR_H + DOCK_SPACE - 6}px)`, zIndex: win.z }
    : { left: rect.x, top: rect.y, width: rect.w, height: rect.h, zIndex: win.z };

  return (
    <motion.div
      role="dialog"
      aria-label={`${win.title} window`}
      onPointerDownCapture={() => focus(win.id)}
      className={`absolute flex flex-col overflow-hidden rounded-xl bg-win ${live ? "" : dragging ? "will-change-transform" : "transition-[left,top,width,height] duration-300 ease-[cubic-bezier(.2,.8,.2,1)]"} ${win.maximized ? "rounded-none" : ""}`}
      style={{ ...style, x, y, boxShadow: "var(--shadow-win)", pointerEvents: win.minimized ? "none" : "auto" }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={win.minimized ? { opacity: 0, scale: 0.12, x: toDock.x, y: toDock.y } : { opacity: 1, scale: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.16 } }}
      transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.8 }}
    >
      <div
        className={`relative flex h-11 shrink-0 items-center border-b border-line bg-titlebar px-4 ${focused ? "" : "opacity-[.92]"}`}
        onPointerDown={onTitleDown}
        onDoubleClick={(e) => {
          if (!(e.target as HTMLElement).closest("button,a") && resizable) toggleMaximize(win.id);
        }}
        tabIndex={0}
        onKeyDown={onTitleKey}
        aria-label={`${win.title} title bar. Arrow keys move the window; hold Shift for larger steps.`}
      >
        <TrafficLights focused={focused} onClose={() => close(win.id)} onMinimize={() => minimize(win.id)} onMaximize={() => toggleMaximize(win.id)} disableMax={!resizable} />
        <div className={`pointer-events-none absolute inset-x-28 truncate text-center text-[13px] font-semibold ${focused ? "text-fg" : "text-faint"}`}>{win.title}</div>
        <div className="ml-auto flex items-center gap-1">{toolbar}</div>
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
      {resizable && !win.maximized && (Object.keys(handleClass) as Dir[]).map((d) => (
        <div key={d} className={`absolute z-20 ${handleClass[d]}`} onPointerDown={(e) => onResizeDown(d, e)} aria-hidden />
      ))}
    </motion.div>
  );
}

export function StandaloneLink({ href, label = "Open web page in Browser" }: { href: string; label?: string }) {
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
