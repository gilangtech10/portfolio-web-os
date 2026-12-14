"use client";

import { motion, useTransform } from "motion/react";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { create } from "zustand";
import { github, playlist } from "@/content/activity";
import { profile } from "@/content/profile";
import { install, useCanInstall } from "@/pwa/install";
import { openUrl } from "../apps/browser/store";
import { newNote, openNoteWindow } from "../apps/notes/store";
import { Artwork, skip, toggle, usePlayer } from "../apps/player";
import { I } from "../icons";
import type { AppId } from "../meta";
import { useOS, useSettings, wallpapers } from "../store";
import { usePan } from "./gesture";
import { Glyph, NEXT, PAUSE, PLAY } from "./Island";
import { closeSheet, closeSheetThen, settlePull, sheetProgress } from "./sheets";
import { useNotices } from "./notices";

/* ───────────────────────── Brightness and Night Shift ───────────────────────── */

/** Both 0 to 1. Not kept for a next visit: nobody wants to come back to a dark screen. */
const useDisplay = create(() => ({ brightness: 1, warmth: 0 }));

/** Lies over everything: darker, or warmer. */
export function DisplayFilter() {
  const { brightness, warmth } = useDisplay();
  return (
    <>
      {warmth > 0.01 && <div aria-hidden className="pointer-events-none absolute inset-0 z-[95] mix-blend-multiply" style={{ background: `rgba(255, 160, 60, ${warmth * 0.5})` }} />}
      {brightness < 0.99 && <div aria-hidden className="pointer-events-none absolute inset-0 z-[96] bg-black" style={{ opacity: (1 - brightness) * 0.72 }} />}
    </>
  );
}

/** A tall slider: it fills up from the bottom, and follows the finger from wherever that starts. */
function TallSlider({ label, value, onChange, icon }: { label: string; value: number; onChange: (v: number) => void; icon: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const from = useRef(0);
  const set = (v: number) => onChange(Math.max(0, Math.min(1, v)));
  const pan = usePan({
    onStart: () => {
      from.current = value;
    },
    onMove: ({ dy }) => set(from.current - dy / (el.current?.clientHeight ?? 170)),
    onEnd: () => {},
  });
  return (
    <div
      ref={el}
      {...pan}
      onPointerDown={(e: PointerEvent) => {
        // Not also a swipe that closes Control Centre.
        e.stopPropagation();
        pan.onPointerDown(e);
      }}
      onKeyDown={(e) => {
        const step = { ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1 }[e.key];
        if (step) set(value + step);
      }}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      className={`relative row-span-2 touch-none overflow-hidden rounded-[34px] ${GLASS}`}
    >
      <span className="absolute inset-0 origin-bottom bg-white" style={{ transform: `scaleY(${value})` }} />
      <span className={`absolute inset-x-0 bottom-5 grid place-items-center transition-colors ${value > 0.22 ? "text-[#8e8e93]" : "text-white"}`}>{icon}</span>
    </div>
  );
}

/* ───────────────────────── Controls ───────────────────────── */

const GLASS = "bg-white/18 shadow-[inset_0_0_0_.5px_rgba(255,255,255,.28)]";

const HalfCircle = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
    <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.9" />
    <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
  </svg>
);

function Toggle({ on, label, color = "bg-[#0a84ff]", onClick, children }: { on: boolean; label: string; color?: string; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={on} aria-label={label} className={`grid aspect-square w-full max-w-[60px] place-items-center rounded-full text-white transition active:scale-90 ${on ? color : "bg-white/20"}`}>
      {children}
    </button>
  );
}

function Circle({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} className={`grid aspect-square place-items-center rounded-full text-white active:bg-white/40 ${GLASS}`}>
      {children}
    </button>
  );
}

function CalcGlyph() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <rect x="4" y="2.5" width="16" height="19" rx="3" />
      <path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" strokeWidth="2.2" />
    </svg>
  );
}

function NowPlaying() {
  const player = usePlayer();
  const t = playlist[player.index];
  const button = "grid size-11 place-items-center rounded-full active:bg-white/20";
  return (
    <div className={`col-span-2 row-span-2 flex flex-col rounded-[34px] p-3.5 ${GLASS}`}>
      <button onClick={() => closeSheetThen(() => useOS.getState().open("music"))} aria-label="Open Music" className="flex items-center gap-2.5 text-left active:opacity-60">
        <Artwork t={t} className="size-11 shrink-0 rounded-[10px]" />
        <span className="min-w-0">
          <span className="block truncate text-[14px] font-semibold">{t.title}</span>
          <span className="block truncate text-[12.5px] text-white/70">{player.playing ? t.artist : "Not Playing"}</span>
        </span>
      </button>
      <div className="mt-auto flex items-center justify-between">
        <button onClick={() => skip(-1)} aria-label="Previous" className={button}>
          <Glyph d={NEXT} size={22} flip />
        </button>
        <button onClick={toggle} aria-label={player.playing ? "Pause" : "Play"} className={button}>
          <Glyph d={player.playing ? PAUSE : PLAY} size={30} />
        </button>
        <button onClick={() => skip(1)} aria-label="Next" className={button}>
          <Glyph d={NEXT} size={22} />
        </button>
      </div>
    </div>
  );
}

/** Control Centre: pulled down from the top right. Every control here does something real. */
export function ControlCenter() {
  const canInstall = useCanInstall();
  const s = useSettings();
  const display = useDisplay();
  const dnd = useNotices((n) => n.dnd);
  const setDnd = useNotices((n) => n.setDnd);
  const dark = s.theme === "dark" || (s.theme === "auto" && typeof document !== "undefined" && document.documentElement.dataset.theme === "dark");

  const scale = useTransform(sheetProgress, [0, 1], [0.9, 1]);
  const y = useTransform(sheetProgress, [0, 1], [-40, 0]);

  // Swipe up anywhere to put it away; a tap on the background does too.
  const up = usePan({
    onStart: () => sheetProgress.stop(),
    onMove: ({ dy }) => sheetProgress.set(Math.max(0, Math.min(1, 1 + dy / (window.innerHeight * 0.5)))),
    onEnd: ({ dx, dy, vy }) => {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return sheetProgress.set(1);
      settlePull(!(dy < -50 || vy < -0.4), (vy * 1000) / (window.innerHeight * 0.5));
    },
  });

  const go = (run: () => void) => () => closeSheetThen(run);
  const app = (id: AppId) => go(() => useOS.getState().open(id));
  const compose = (subject: string) => go(() => useOS.getState().open("mail", `compose:${subject}`));
  const nextWallpaper = () => s.update({ wallpaper: wallpapers[(wallpapers.findIndex((w) => w.id === s.wallpaper) + 1) % wallpapers.length].id });

  return (
    <motion.div {...up} className="absolute inset-0 z-[65] touch-none text-white" style={{ opacity: sheetProgress }} role="dialog" aria-label="Control Centre">
      <div className="absolute inset-0 bg-[rgba(10,10,16,.4)] backdrop-blur-2xl" onClick={() => closeSheet()} />
      {/* Narrower on a short screen, so that all of it fits. */}
      <motion.div className="relative mx-auto mt-[calc(var(--status)+14px)] grid w-[min(352px,calc(100%-40px),calc((100dvh-150px)*.66))] grid-cols-4 gap-3.5" style={{ scale, y, transformOrigin: "100% 0%" }}>
        <div className={`col-span-2 row-span-2 grid aspect-square grid-cols-2 place-items-center gap-1 rounded-[34px] p-3 ${GLASS}`}>
          <Toggle label="Dark mode" on={dark} onClick={() => s.update({ theme: dark ? "light" : "dark" })}>
            <HalfCircle />
          </Toggle>
          <Toggle label="Focus: no banners" on={dnd} color="bg-[#5e5ce6]" onClick={() => setDnd(!dnd)}>
            <I.moon size={25} fill="currentColor" />
          </Toggle>
          <Toggle label="Larger text" on={s.textSize > 1} onClick={() => s.update({ textSize: s.textSize > 1 ? 1 : 1.12 })}>
            <span className="text-[22px] font-semibold">
              <span className="text-[15px]">A</span>A
            </span>
          </Toggle>
          <Toggle label="Reduce transparency" on={s.reduceTransparency} color="bg-[#34c759]" onClick={() => s.update({ reduceTransparency: !s.reduceTransparency })}>
            <I.sidebar size={24} />
          </Toggle>
        </div>

        <NowPlaying />

        <button onClick={compose("Let's work together")} className={`col-span-2 flex items-center gap-2.5 rounded-full p-2 pr-3 text-left active:bg-white/40 ${GLASS}`}>
          <span className="grid size-[clamp(44px,14vw,56px)] shrink-0 place-items-center rounded-full bg-[#34c759]">
            <I.mail size={24} />
          </span>
          <span className="text-[13px] leading-tight font-semibold">{profile.availability}</span>
        </button>
        <TallSlider label="Brightness" value={display.brightness} onChange={(brightness) => useDisplay.setState({ brightness: Math.max(0.12, brightness) })} icon={<I.sun size={27} />} />
        <TallSlider label="Night Shift" value={display.warmth} onChange={(warmth) => useDisplay.setState({ warmth })} icon={<I.moon size={25} />} />
        <Circle label="Next wallpaper" onClick={nextWallpaper}>
          <I.sparkle size={27} />
        </Circle>
        <Circle label="Back to the lock screen" onClick={go(() => useOS.getState().replayIntro())}>
          <I.lock size={25} />
        </Circle>

        <Circle label="Timer" onClick={app("clock")}>
          <I.clock size={27} />
        </Circle>
        <Circle label="Calculator" onClick={app("calculator")}>
          <CalcGlyph />
        </Circle>
        <Circle label="New note" onClick={go(() => openNoteWindow(newNote()))}>
          <I.compose size={25} />
        </Circle>
        <Circle label="Terminal" onClick={app("terminal")}>
          <I.terminal size={27} />
        </Circle>
        <Circle label="Download CV" onClick={() => window.open(profile.resumePdf, "_blank", "noopener")}>
          <I.download size={26} />
        </Circle>
        <Circle label="GitHub" onClick={go(() => openUrl(github.url, "GitHub"))}>
          <I.github size={27} />
        </Circle>
        <Circle label="Maps" onClick={app("maps")}>
          <I.pin size={26} />
        </Circle>
        <Circle label="Settings" onClick={app("settings")}>
          <I.gear size={28} />
        </Circle>

        {canInstall && (
          <button onClick={go(() => void install())} className={`col-span-4 flex items-center gap-3 rounded-full px-5 py-3 text-left active:bg-white/40 ${GLASS}`}>
            <I.download size={22} className="shrink-0" />
            <span>
              <span className="block text-[14px] font-semibold">Install {profile.osName}</span>
              <span className="block text-[12px] text-white/75">Full screen, from your home screen</span>
            </span>
          </button>
        )}
      </motion.div>
    </motion.div>
  );
}
