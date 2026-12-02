"use client";

import { AnimatePresence, motion } from "motion/react";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { appMeta, type AppId } from "./meta";
import { useOS } from "./store";
import { AppIcon, I } from "./icons";
import { useNow, useWeather } from "./hooks";
import { AppContent, windowToolbar } from "./AppContent";
import { Avatar } from "./ui";
import { openProject } from "./apps/ProjectsApp";
import { ProjectCover } from "@/components/ProjectCover";

const GRID: AppId[] = ["projects", "about", "resume", "journal", "services", "mail", "sketch", "terminal", "settings"];
const DOCK: AppId[] = ["projects", "mail", "journal", "terminal"];

function Label({ app }: { app: AppId }) {
  const t = appMeta[app].title;
  return <>{t === "System Settings" ? "Settings" : t}</>;
}

export function MobileHome() {
  const now = useNow(15000);
  const weather = useWeather();
  const windows = useOS((s) => s.windows);
  const os = useOS.getState();
  const top = windows.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0];
  const featured = projects[0];

  return (
    <div className="absolute inset-0 flex flex-col text-white">
      <div className="flex h-11 shrink-0 items-center justify-between px-6 pt-1 text-[14px] font-semibold [text-shadow:0_1px_2px_rgba(0,0,0,.3)]">
        <span className="tabular-nums">{now ? now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/, "") : "9:41"}</span>
        <span className="flex items-center gap-1.5">
          <span className="flex items-end gap-[2px]" aria-hidden>
            {[4, 6, 8, 10].map((h) => (
              <i key={h} className="block w-[3px] rounded-sm bg-white" style={{ height: h }} />
            ))}
          </span>
          <I.wifi size={15} />
          <I.battery size={22} strokeWidth={1.5} />
        </span>
      </div>

      <div className="os-scroll flex-1 px-5 pt-3 pb-32">
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={() => os.open("about")}
          className="glass flex w-full items-center gap-3.5 rounded-[26px] border border-white/25 bg-white/20 p-4 text-left"
        >
          <Avatar size={58} />
          <div className="min-w-0 flex-1">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/75">Personal space</div>
            <div className="text-[19px] leading-tight font-bold">{profile.name}</div>
            <div className="text-[12.5px] text-white/80">{profile.role}</div>
          </div>
          <div className="text-right text-[12px] leading-tight text-white/85">
            <div className="text-[22px] font-light">{weather ? `${weather.temp}°` : "—°"}</div>
            {profile.coords.city}
          </div>
        </motion.button>

        <div className="mt-6 mb-3 flex items-center justify-between px-1 font-mono text-[10.5px] font-semibold tracking-[0.18em] text-white/85">
          <span>YOUR APPLICATIONS</span>
          <span className="text-white/60">{String(GRID.length).padStart(2, "0")} / APPS</span>
        </div>
        <div className="grid grid-cols-4 gap-x-3 gap-y-5">
          {GRID.map((app, i) => (
            <motion.button
              key={app}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.03 * i }}
              onClick={() => os.open(app)}
              className="flex flex-col items-center gap-1.5 active:scale-95"
            >
              <AppIcon app={app} size={60} />
              <span className="text-[11.5px] font-medium [text-shadow:0_1px_2px_rgba(0,0,0,.4)]">
                <Label app={app} />
              </span>
            </motion.button>
          ))}
        </div>

        <button onClick={() => openProject(featured.slug)} className="glass mt-6 flex w-full items-center gap-3 rounded-[22px] border border-white/25 bg-white/20 p-3 text-left">
          <span className="block w-24 shrink-0 overflow-hidden rounded-xl">
            <ProjectCover project={featured} index={1} variant="thumb" />
          </span>
          <span className="min-w-0">
            <span className="block font-mono text-[10px] tracking-[0.16em] text-white/75 uppercase">Featured / Work file</span>
            <span className="block font-semibold">{featured.name}</span>
            <span className="block truncate text-[12px] text-white/80">{featured.tagline}</span>
          </span>
        </button>

        <div className="glass mt-4 rounded-[22px] border border-white/25 bg-white/20 p-4 text-[12.5px]">
          <div className="mb-1 font-semibold">{profile.availability}</div>
          <div className="text-white/80">{profile.availabilityDetail}. Tap Mail to start a conversation.</div>
        </div>
      </div>

      <div className="absolute inset-x-3 bottom-3">
        <div className="glass flex justify-around rounded-[30px] border border-white/25 bg-white/25 px-3 py-3">
          {DOCK.map((app) => (
            <button key={app} onClick={() => os.open(app)} aria-label={`Open ${appMeta[app].title}`} className="active:scale-95">
              <AppIcon app={app} size={56} />
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {top && (
          <motion.div
            key={top.id}
            initial={{ y: "100%", borderRadius: 40 }}
            animate={{ y: 0, borderRadius: 0 }}
            exit={{ y: "100%", borderRadius: 40 }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="absolute inset-0 z-50 flex flex-col overflow-hidden bg-win text-fg"
            role="dialog"
            aria-label={top.title}
          >
            <div className="flex h-12 shrink-0 items-center justify-between border-b border-line bg-titlebar px-3">
              <button onClick={() => os.close(top.id)} className="flex items-center gap-0.5 text-[15px] text-accent">
                <I.chevronLeft size={20} /> Home
              </button>
              <span className="max-w-[50%] truncate text-[14px] font-semibold">{top.title}</span>
              <span className="min-w-14 text-right">{windowToolbar(top)}</span>
            </div>
            <div className="relative min-h-0 flex-1">
              <AppContent win={top} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
