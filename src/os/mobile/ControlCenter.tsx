"use client";

import { motion, useTransform } from "motion/react";
import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { github } from "@/content/activity";
import { accents, useOS, useSettings, wallpapers } from "../store";
import { I } from "../icons";
import { usePan } from "./gesture";
import { closeSheet, closeSheetThen, settlePull, sheetProgress } from "./sheets";
import { useNotices } from "./notices";
import { install, useCanInstall } from "@/pwa/install";
import { openUrl } from "../apps/browser/store";

function Toggle({ on, label, icon, onClick }: { on: boolean; label: string; icon: ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-pressed={on} className="flex flex-col items-center gap-1.5 active:scale-95">
      <span className={`grid size-[54px] place-items-center rounded-full transition-colors ${on ? "bg-accent text-accent-ink" : "bg-white/20 text-white"}`}>{icon}</span>
      <span className="text-[11px] font-medium text-white/85">{label}</span>
    </button>
  );
}

function Shortcut({ label, icon, onClick }: { label: string; icon: ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-label={label} className="grid aspect-square place-items-center rounded-[22px] bg-white/18 text-white active:bg-white/35">
      {icon}
    </button>
  );
}

function CalcGlyph() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <rect x="4" y="2.5" width="16" height="19" rx="3" />
      <path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" strokeWidth="2.2" />
    </svg>
  );
}

function NoteGlyph() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18 3v11.5a2.8 2.4 0 1 1-1.6-2.2V7.3L10 8.8v7.7a2.8 2.4 0 1 1-1.6-2.2V5.4L18 3z" />
    </svg>
  );
}

/** Control Centre: pulled down from the top right. Every control here does something real. */
export function ControlCenter() {
  const canInstall = useCanInstall();
  const s = useSettings();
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

  const compose = (subject: string) => closeSheetThen(() => useOS.getState().open("mail", `compose:${subject}`));

  return (
    <motion.div {...up} className="absolute inset-0 z-[65] touch-none text-white" style={{ opacity: sheetProgress }} role="dialog" aria-label="Control Centre">
      <div className="absolute inset-0 bg-[rgba(10,10,16,.45)] backdrop-blur-2xl" onClick={() => closeSheet()} />
      <motion.div
        className="relative mx-auto mt-[calc(env(safe-area-inset-top)+44px)] grid w-[min(360px,calc(100%-32px))] grid-cols-4 gap-3"
        style={{ scale, y, transformOrigin: "100% 0%" }}
      >
        <div className="col-span-2 grid grid-cols-2 place-items-center gap-y-3 rounded-[24px] bg-white/18 py-4">
          <Toggle on={dark} label="Dark" icon={<I.moon size={22} />} onClick={() => s.update({ theme: dark ? "light" : "dark" })} />
          <Toggle on={s.theme === "auto"} label="Auto" icon={<I.monitor size={22} />} onClick={() => s.update({ theme: s.theme === "auto" ? (dark ? "dark" : "light") : "auto" })} />
          <Toggle on={dnd} label="Focus" icon={<I.clock size={22} />} onClick={() => setDnd(!dnd)} />
          <Toggle on={false} label="Intro" icon={<I.sparkle size={22} />} onClick={() => closeSheetThen(() => useOS.getState().replayIntro())} />
        </div>

        <button
          onClick={() => compose("Let's work together")}
          className="col-span-2 flex flex-col justify-between rounded-[24px] bg-white/18 p-4 text-left active:bg-white/30"
        >
          <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#5fe07d]">
            <span className="size-2 rounded-full bg-[#5fe07d]" /> {profile.availability}
          </span>
          <span className="text-[13px] leading-snug text-white/85">{profile.availabilityDetail}</span>
          <span className="flex items-center gap-1.5 text-[13px] font-semibold">
            <I.mail size={16} /> Say hi
          </span>
        </button>

        <div className="col-span-4 rounded-[24px] bg-white/18 p-4">
          <div className="mb-3 text-[12px] font-semibold text-white/75">Accent colour</div>
          <div className="flex justify-between">
            {accents.map((a) => (
              <button
                key={a.value}
                onClick={() => s.update({ accent: a.value })}
                aria-label={a.name}
                aria-pressed={s.accent === a.value}
                className={`size-7 rounded-full ring-offset-2 ring-offset-transparent transition ${s.accent === a.value ? "ring-2 ring-white" : ""}`}
                style={{ background: a.value }}
              />
            ))}
          </div>
        </div>

        <div className="col-span-4 rounded-[24px] bg-white/18 p-4">
          <div className="mb-3 text-[12px] font-semibold text-white/75">Wallpaper</div>
          <div className="grid grid-cols-6 gap-2">
            {wallpapers.map((w) => (
              <button
                key={w.id}
                onClick={() => s.update({ wallpaper: w.id })}
                aria-label={w.name}
                aria-pressed={s.wallpaper === w.id}
                className={`relative aspect-[3/4] overflow-hidden rounded-lg ${s.wallpaper === w.id ? "ring-2 ring-white" : ""}`}
              >
                <span className={`wp wp-thumb wp-${w.id}`} />
              </button>
            ))}
          </div>
        </div>

        {canInstall && (
          <button onClick={() => closeSheetThen(() => void install())} className="col-span-4 flex items-center gap-3 rounded-[24px] bg-white/18 p-4 text-left active:bg-white/30">
            <I.download size={22} className="shrink-0" />
            <span>
              <span className="block text-[14px] font-semibold">Install {profile.osName}</span>
              <span className="block text-[12px] text-white/75">Full screen, from your home screen</span>
            </span>
          </button>
        )}

        <Shortcut label="Calculator" icon={<CalcGlyph />} onClick={() => closeSheetThen(() => useOS.getState().open("calculator"))} />
        <Shortcut label="Clock" icon={<I.clock size={24} />} onClick={() => closeSheetThen(() => useOS.getState().open("clock"))} />
        <Shortcut label="Music" icon={<NoteGlyph />} onClick={() => closeSheetThen(() => useOS.getState().open("music"))} />
        <Shortcut label="Maps" icon={<I.pin size={24} />} onClick={() => closeSheetThen(() => useOS.getState().open("maps"))} />
        <Shortcut label="New message" icon={<I.compose size={24} />} onClick={() => compose("")} />
        <Shortcut label="Download CV" icon={<I.download size={24} />} onClick={() => window.open(profile.resumePdf, "_blank", "noopener")} />
        <Shortcut label="Terminal" icon={<I.terminal size={24} />} onClick={() => closeSheetThen(() => useOS.getState().open("terminal"))} />
        <Shortcut label="Projects on GitHub" icon={<I.github size={24} />} onClick={() => closeSheetThen(() => openUrl(github.url, "GitHub"))} />
      </motion.div>
    </motion.div>
  );
}
