"use client";

import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { projects } from "@/content/projects";
import { ProjectCover } from "@/components/ProjectCover";
import { I } from "../icons";
import { openProject } from "../finder/files";
import { usePan, IOS_EASE } from "../mobile/gesture";
import { t } from "@/lib/i18n";

const byYear = [...new Set(projects.map((p) => p.year))]
  .sort((a, b) => b - a)
  .map((year) => ({ year, items: projects.filter((p) => p.year === year) }));

/** The work as a photo library: one picture per project, grouped by year, opening into a swipeable viewer. */
export function PhotosApp() {
  const [open, setOpen] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  /** On the phone a photo covers the whole screen, with the status bar. */
  const [stage, setStage] = useState<Element | null>(null);
  useEffect(() => setStage(root.current?.closest(".phone-app") ?? root.current), []);

  return (
    <div ref={root} className="relative h-full bg-win text-fg">
      <div className="os-scroll h-full px-1 pb-6">
        <div className="flex items-end justify-between px-3 pb-2 md:sticky md:top-0 md:z-10 md:bg-win/85 md:pt-4 md:backdrop-blur">
          <div>
            <h2 className="text-[26px] leading-tight font-bold tracking-tight max-md:text-[34px]">{t("Library", "Galeri")}</h2>
            <p className="text-[12.5px] text-muted">{projects.length} photos · selected work</p>
          </div>
        </div>
        {byYear.map(({ year, items }) => (
          <section key={year} className="mt-2">
            <h3 className="px-3 pt-2 pb-1.5 text-[17px] font-semibold">{year}</h3>
            <div className="grid grid-cols-3 gap-[2px] md:grid-cols-4">
              {items.map((p) => {
                const i = projects.indexOf(p);
                return (
                  <button
                    key={p.slug}
                    onClick={() => setOpen(i)}
                    aria-label={`${p.name}, ${p.year}`}
                    className="group relative aspect-square overflow-hidden bg-win-2"
                  >
                    <ProjectCover project={p} index={i + 1} fit="slice" className="h-full w-full transition duration-300 group-hover:scale-[1.04]" />
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {stage && createPortal(<AnimatePresence>{open !== null && <Viewer key="viewer" index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}</AnimatePresence>, stage)}
    </div>
  );
}

function Viewer({ index, onIndex, onClose }: { index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const p = projects[index];
  const x = useMotionValue(0);
  const go = (d: number) => onIndex((index + d + projects.length) % projects.length);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") onIndex((index + 1) % projects.length);
      else if (e.key === "ArrowLeft") onIndex((index - 1 + projects.length) % projects.length);
      else if (e.key === "Escape") onClose();
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [index, onIndex, onClose]);

  // Swipe sideways for the next or previous photo, down to close.
  const y = useMotionValue(0);
  const pan = usePan({
    onStart: () => {
      x.stop();
      y.stop();
    },
    onMove: ({ dx, dy }) => {
      if (Math.abs(dy) > Math.abs(dx) && dy > 0) y.set(dy);
      else x.set(dx);
    },
    onEnd: ({ dx, dy, vx, vy }) => {
      if (dy > 120 || vy > 0.6) return onClose();
      animate(y, 0, { type: "spring", stiffness: 500, damping: 40 });
      if (dx < -70 || vx < -0.5) go(1);
      else if (dx > 70 || vx > 0.5) go(-1);
      animate(x, 0, { type: "spring", stiffness: 420, damping: 38 });
    },
  });

  return (
    <motion.div
      className="absolute inset-0 z-20 flex flex-col bg-black text-white max-md:z-30 max-md:pt-[calc(var(--status)*.6)]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={{ duration: 0.25, ease: IOS_EASE }}
      role="dialog"
      data-dark-stage
      aria-label={t(`${p.name} photo`, `Foto ${p.name}`)}
    >
      <div className="flex shrink-0 items-center justify-between px-3 py-2">
        <button onClick={onClose} className="flex items-center gap-0.5 text-[15px] text-[#0a84ff]">
          <I.chevronLeft size={20} /> Library
        </button>
        <span className="text-[13px] text-white/60 tabular-nums">
          {index + 1} of {projects.length}
        </span>
      </div>

      <div {...pan} className="relative flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden">
        <motion.div style={{ x, y }} className="w-full max-w-[900px] px-2">
          <motion.div key={p.slug} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.28, ease: IOS_EASE }} className="overflow-hidden rounded-md">
            <ProjectCover project={p} index={index + 1} className="w-full" />
          </motion.div>
        </motion.div>
        <button onClick={() => go(-1)} aria-label={t("Previous photo", "Foto sebelumnya")} className="absolute left-2 hidden rounded-full bg-white/10 p-2 hover:bg-white/20 md:block">
          <I.chevronLeft size={20} />
        </button>
        <button onClick={() => go(1)} aria-label={t("Next photo", "Foto berikutnya")} className="absolute right-2 hidden rounded-full bg-white/10 p-2 hover:bg-white/20 md:block">
          <I.chevronRight size={20} />
        </button>
      </div>

      <div className="shrink-0 px-4 pt-3 pb-[max(14px,calc(env(safe-area-inset-bottom)+22px))]">
        <div className="text-[17px] font-semibold">{p.name}</div>
        <div className="text-[13px] text-white/65">
          {p.category} · {p.year}
        </div>
        <p className="mt-1 line-clamp-2 text-[13.5px] text-white/80">{p.tagline}</p>
        <button onClick={() => openProject(p.slug)} className="mt-3 flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-1.5 text-[13.5px] font-medium hover:bg-white/20">
          Open case study <I.arrowUpRight size={14} />
        </button>
      </div>
    </motion.div>
  );
}
