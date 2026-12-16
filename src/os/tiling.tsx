"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { create } from "zustand";
import { useViewport } from "./hooks";
import { appMeta } from "./meta";
import { MENUBAR_H, dockSpace, useOS, useSettings, type Tile, type Win } from "./store";
import { t } from "@/lib/i18n";

/*
 * Windows that fill a part of the screen: held against a side or a corner, or chosen from the menu of the
 * green button. Such a window keeps its own size in `untiled`, and gets it back when it is dragged away.
 */

const GAP = 8;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** As fractions of the room between the menu bar and the Dock: left, top, width, height. */
const SPOTS: Record<Tile, [number, number, number, number]> = {
  left: [0, 0, 0.5, 1],
  right: [0.5, 0, 0.5, 1],
  top: [0, 0, 1, 0.5],
  bottom: [0, 0.5, 1, 0.5],
  topLeft: [0, 0, 0.5, 0.5],
  topRight: [0.5, 0, 0.5, 0.5],
  bottomLeft: [0, 0.5, 0.5, 0.5],
  bottomRight: [0.5, 0.5, 0.5, 0.5],
  fill: [0, 0, 1, 1],
};

/** Where a window goes. One that can't get that small sticks out on the inner side, never off the screen. */
export function tileRect(tile: Tile, app?: Win["app"]): Rect {
  const W = window.innerWidth - GAP;
  const H = window.innerHeight - MENUBAR_H - dockSpace() - GAP;
  const [fx, fy, fw, fh] = SPOTS[tile];
  const min = app ? appMeta[app] : { minW: 0, minH: 0 };
  const w = Math.max(min.minW, Math.round(W * fw) - GAP);
  const h = Math.max(min.minH, Math.round(H * fh) - GAP);
  const x = fx > 0 ? W - w : GAP + Math.round(W * fx);
  const y = MENUBAR_H + GAP + (fy > 0 ? H - GAP - h : 0);
  return { x: Math.max(0, x), y: Math.max(MENUBAR_H, y), w, h };
}

export const canTile = (w: Win | undefined) => !!w && appMeta[w.app].resizable !== false && !w.fullscreen;

export function tileWindow(id: string, tile: Tile) {
  const { windows, setRect } = useOS.getState();
  const w = windows.find((x) => x.id === id);
  if (!canTile(w)) return;
  setRect(id, { ...tileRect(tile, w!.app), tile, untiled: w!.untiled ?? { x: w!.x, y: w!.y, w: w!.w, h: w!.h }, maximized: false });
}

/** Back to the size and place it had. */
export function untileWindow(id: string) {
  const { windows, setRect } = useOS.getState();
  const w = windows.find((x) => x.id === id);
  if (w?.untiled) setRect(id, { ...w.untiled, tile: undefined, untiled: undefined });
}

/** This window with the ones right behind it, side by side or in the four corners. */
export function arrange(id: string, spots: Tile[]) {
  const os = useOS.getState();
  const front = os.windows.find((w) => w.id === id);
  const others = os.windows.filter((w) => w.id !== id && !w.minimized && canTile(w)).sort((a, b) => b.z - a.z);
  [front, ...others].slice(0, spots.length).forEach((w, i) => w && tileWindow(w.id, spots[i]));
}

/** A browser window of another size: tiled windows still fill their part. */
export function useRetile() {
  const { vw, vh } = useViewport();
  const hides = useSettings((s) => s.dockAutoHide);
  useEffect(() => {
    const { windows, setRect } = useOS.getState();
    for (const w of windows) if (w.tile) setRect(w.id, tileRect(w.tile, w.app));
  }, [vw, vh, hides]);
}

/* ───────────────────────── Held against an edge ───────────────────────── */

const EDGE = 5;
const CORNER = 110;

/** What letting go here would do. */
export function tileAt(x: number, y: number): Tile | null {
  const { innerWidth: W, innerHeight: H } = window;
  const side = x <= EDGE ? "Left" : x >= W - EDGE ? "Right" : null;
  if (side) return y < MENUBAR_H + CORNER ? `top${side}` : y > H - CORNER ? `bottom${side}` : (side.toLowerCase() as Tile);
  return y <= MENUBAR_H - 6 ? "fill" : null;
}

const usePreview = create<{ tile: Tile | null; z: number }>(() => ({ tile: null, z: 0 }));

export function previewTile(tile: Tile | null, z = 0) {
  if (usePreview.getState().tile !== tile) usePreview.setState(tile ? { tile, z } : { tile });
}

/** Where the window would go, right behind it. */
export function TilePreview() {
  const { tile, z } = usePreview();
  const r = tile && tileRect(tile);
  return (
    <AnimatePresence>
      {r && (
        <motion.div
          key="tile"
          aria-hidden
          data-tile-preview={tile}
          className="pointer-events-none absolute rounded-[18px] border border-white/60 bg-white/25 shadow-[0_8px_40px_rgba(0,0,0,.18)]"
          style={{ zIndex: z, left: r.x, top: r.y, width: r.w, height: r.h }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
        />
      )}
    </AnimatePresence>
  );
}

/* ───────────────────────── The menu of the green button ───────────────────────── */

/** A small screen with the parts that get filled. */
function Choice({ label, spots, onPick }: { label: string; spots: Tile[]; onPick: () => void }) {
  return (
    <button role="menuitem" onClick={onPick} aria-label={label} title={label} className="relative h-[26px] w-9 rounded-[6px] border-[1.5px] border-fg/45 hover:border-accent focus-visible:border-accent">
      {spots.map((s, i) => {
        const [x, y, w, h] = SPOTS[s];
        return <span key={s} className={`absolute rounded-[2.5px] ${i ? "bg-fg/25" : "bg-fg/60"}`} style={{ left: `calc(${x * 100}% + 1.5px)`, top: `calc(${y * 100}% + 1.5px)`, width: `calc(${w * 100}% - 3px)`, height: `calc(${h * 100}% - 3px)` }} />;
      })}
    </button>
  );
}

const MOVE = (): [string, Tile][] => [
  [t("Left half", "Setengah kiri"), "left"],
  [t("Right half", "Setengah kanan"), "right"],
  [t("Top half", "Setengah atas"), "top"],
  [t("Bottom half", "Setengah bawah"), "bottom"],
];
const ARRANGE = (): [string, Tile[]][] => [
  [t("Fill", "Penuh"), ["fill"]],
  [t("Left and right", "Kiri dan kanan"), ["left", "right"]],
  [t("Left and quarters", "Kiri dan seperempat"), ["left", "topRight", "bottomRight"]],
  [t("Quarters", "Seperempat"), ["topLeft", "topRight", "bottomLeft", "bottomRight"]],
];

/** Wraps the green button: resting the pointer on it shows what can be done with the window. */
export function TileMenu({ win, children }: { win: Win; children: ReactNode }) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const button = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const soon = (run: () => void, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(run, ms);
  };
  const show = () => {
    const r = button.current?.getBoundingClientRect();
    if (r) setAt({ x: r.left - 10, y: r.bottom + 7 });
  };
  const pick = (run: () => void) => () => {
    clearTimeout(timer.current);
    setAt(null);
    run();
  };
  if (!canTile(win)) return children;

  return (
    <span
      ref={button}
      className="grid"
      onPointerEnter={(e) => e.pointerType === "mouse" && soon(show, 550)}
      onPointerLeave={() => soon(() => setAt(null), 260)}
      onClickCapture={(e) => {
        // A click in the menu gets here too, and closing it now would lose that click.
        if (!button.current?.contains(e.target as Node)) return;
        clearTimeout(timer.current);
        setAt(null);
      }}
    >
      {children}
      {at &&
        createPortal(
          <div
            role="menu"
            aria-label={t("Move and resize", "Pindah dan ubah ukuran")}
            className="glass panel absolute z-[880] w-[196px] p-3 text-fg"
            style={{ left: Math.max(6, Math.min(at.x, window.innerWidth - 204)), top: at.y }}
            onPointerEnter={() => clearTimeout(timer.current)}
            onPointerLeave={() => soon(() => setAt(null), 260)}
            // Not a click on the window: it is drawn outside of it.
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="mb-2 text-[11px] font-semibold text-muted">{t("Move & Resize", "Pindah & Ubah Ukuran")}</p>
            <div className="flex justify-between">
              {MOVE().map(([label, tile]) => (
                <Choice key={tile} label={label} spots={[tile]} onPick={pick(() => tileWindow(win.id, tile))} />
              ))}
            </div>
            <p className="mt-3 mb-2 text-[11px] font-semibold text-muted">{t("Fill & Arrange", "Penuhi & Susun")}</p>
            <div className="flex justify-between">
              {ARRANGE().map(([label, spots]) => (
                <Choice key={label} label={label} spots={spots} onPick={pick(() => arrange(win.id, spots))} />
              ))}
            </div>
            {win.untiled && (
              <button role="menuitem" onClick={pick(() => untileWindow(win.id))} className="mt-3 w-full rounded-lg border-t border-line pt-2 text-left text-[12.5px] hover:text-accent">
                {t("Return to Previous Size", "Kembali ke Ukuran Sebelumnya")}
              </button>
            )}
          </div>,
          document.querySelector(".os-root") ?? document.body,
        )}
    </span>
  );
}

/** Ctrl Alt and an arrow: left and right half, up to fill, down for the previous size. */
export function tileKey(e: KeyboardEvent) {
  const id = useOS.getState().focusedId;
  if (!id || !e.ctrlKey || !e.altKey) return false;
  const run = { ArrowLeft: () => tileWindow(id, "left"), ArrowRight: () => tileWindow(id, "right"), ArrowUp: () => tileWindow(id, "fill"), ArrowDown: () => untileWindow(id) }[e.key];
  if (!run) return false;
  e.preventDefault();
  run();
  return true;
}
