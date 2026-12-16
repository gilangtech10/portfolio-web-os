"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { create } from "zustand";
import { appMeta, launcherApps, type AppId } from "./meta";
import { useOS } from "./store";
import { AppIcon, I } from "./icons";
import { t } from "@/lib/i18n";

export const useLaunchpad = create<{ open: boolean; setOpen: (open: boolean) => void }>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));

const label = (app: AppId) => (app === "settings" ? t("Settings", "Pengaturan") : appMeta[app].title);

/** The Launchpad icon for the Dock: a grid of little app tiles. */
export function LaunchpadGlyph() {
  const colors = ["#ff9f0a", "#30d158", "#0a84ff", "#ff375f", "#bf5af2", "#64d2ff", "#ffd60a", "#ff453a", "#5e5ce6"];
  return (
    <svg viewBox="0 0 100 100" className="block size-full" aria-hidden>
      <rect width="100" height="100" rx="25" fill="url(#lp-bg)" />
      <defs>
        <linearGradient id="lp-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a5f6b" />
          <stop offset="1" stopColor="#25272d" />
        </linearGradient>
      </defs>
      {colors.map((c, i) => (
        <rect key={c} x={19 + (i % 3) * 22} y={19 + Math.floor(i / 3) * 22} width="17" height="17" rx="4.5" fill={c} />
      ))}
    </svg>
  );
}

/** Every app on one screen, like macOS Launchpad: type to filter, click to open, Esc or click away to close. */
export function Launchpad() {
  const open = useLaunchpad((s) => s.open);
  return <AnimatePresence>{open && <LaunchpadView />}</AnimatePresence>;
}

function LaunchpadView() {
  const [q, setQ] = useState("");
  const close = () => useLaunchpad.getState().setOpen(false);
  const apps = launcherApps.filter((a) => !q.trim() || `${appMeta[a].title} ${appMeta[a].hint}`.toLowerCase().includes(q.trim().toLowerCase()));

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") useLaunchpad.getState().setOpen(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const launch = (app: AppId) => {
    close();
    useOS.getState().open(app);
  };

  return (
    <motion.div
      className="fixed inset-0 z-[790] flex flex-col items-center bg-black/35 px-[6vw] pt-[9vh] text-white backdrop-blur-2xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onClick={(e) => e.target === e.currentTarget && close()}
      role="dialog"
      aria-label="Launchpad"
    >
      <label className="flex h-8 w-60 items-center gap-1.5 rounded-lg border border-white/20 bg-white/15 px-2.5 text-white/70">
        <I.search size={14} />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && apps[0] && launch(apps[0])}
          placeholder={t("Search", "Cari")}
          aria-label={t("Search apps", "Cari app")}
          className="min-w-0 flex-1 bg-transparent text-[13px] text-white outline-none placeholder:text-white/55"
        />
      </label>

      <motion.div
        className="mt-[7vh] grid w-full max-w-[980px] grid-cols-[repeat(auto-fill,minmax(118px,1fr))] gap-y-8"
        initial={{ scale: 1.1, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 1.08, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        {apps.map((app) => (
          <button key={app} onClick={() => launch(app)} className="group flex flex-col items-center gap-2 outline-none">
            <span className="transition group-hover:brightness-110 group-focus-visible:ring-2 group-focus-visible:ring-white/80 group-active:scale-95 rounded-[22%]">
              <AppIcon app={app} size={84} />
            </span>
            <span className="text-[13px] font-medium [text-shadow:0_1px_3px_rgba(0,0,0,.45)]">{label(app)}</span>
          </button>
        ))}
        {apps.length === 0 && <p className="col-span-full text-center text-[14px] text-white/70">No apps match “{q}”.</p>}
      </motion.div>
    </motion.div>
  );
}
