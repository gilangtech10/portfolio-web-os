"use client";

import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { projects } from "@/content/projects";
import type { Project } from "@/content/types";
import { ProjectCover } from "@/components/ProjectCover";
import { useMediaQuery } from "../hooks";
import { I } from "../icons";
import { openProject } from "../finder/files";
import { usePan, IOS_EASE } from "../mobile/gesture";
import { useLift } from "../mobile/Lift";
import { linkActions } from "../mobile/share";
import { Tabbed } from "../mobile/TabBar";
import { PhotoAlbums } from "./PhotoAlbums";
import { t } from "@/lib/i18n";

const byYear = [...new Set(projects.map((p) => p.year))]
  .sort((a, b) => b - a)
  .map((year) => ({ year, items: projects.filter((p) => p.year === year) }));

function Thumb({ p, onOpen }: { p: Project; onOpen: () => void }) {
  const phone = useMediaQuery("(max-width: 767px)");
  const hold = useLift(() => [
    { label: t("View Photo", "Lihat Foto"), icon: <I.eye size={18} />, run: onOpen },
    { label: t("Open Case Study", "Buka Studi Kasus"), icon: <I.file size={18} />, run: () => openProject(p.slug) },
    ...linkActions(`/work/${p.slug}`, p.name),
  ]);
  return (
    <button {...(phone ? hold : {})} onClick={onOpen} aria-label={`${p.name}, ${p.year}`} className="no-callout group relative aspect-square overflow-hidden bg-win-2 active:brightness-75">
      <ProjectCover project={p} index={projects.indexOf(p) + 1} fit="slice" className="h-full w-full transition duration-300 group-hover:scale-[1.04]" />
    </button>
  );
}

/** The work as a photo library. On the phone there is a second tab, with the real screens in an album per project. */
export function PhotosApp() {
  const phone = useMediaQuery("(max-width: 767px)");
  const [tab, setTab] = useState<"library" | "albums">("library");
  if (!phone) return <Library />;
  return (
    <div className="h-full bg-win text-fg">
      <Tabbed
        active={tab}
        onChange={setTab}
        label={t("Photos", "Foto")}
        tabs={[
          { id: "library", label: t("Library", "Galeri"), icon: <I.photo size={22} /> },
          { id: "albums", label: t("Albums", "Album"), icon: <I.tabs size={21} /> },
        ]}
      >
        {tab === "library" ? <Library /> : <PhotoAlbums />}
      </Tabbed>
    </div>
  );
}

/** One picture per project, grouped by year, opening into a swipeable viewer. */
function Library() {
  const [open, setOpen] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  /** On the phone a photo covers the whole screen, with the status bar. */
  const [stage, setStage] = useState<Element | null>(null);
  useEffect(() => setStage(root.current?.closest(".phone-app") ?? root.current), []);

  return (
    <div ref={root} className="relative h-full bg-win text-fg">
      <div className="os-scroll h-full px-1 pb-6 max-md:pb-32">
        <div className="flex items-end justify-between px-3 pb-2 md:sticky md:top-0 md:z-10 md:bg-win/85 md:pt-4 md:backdrop-blur">
          <div>
            <h2 className="text-[26px] leading-tight font-bold tracking-tight max-md:text-[34px]">{t("Library", "Galeri")}</h2>
            <p className="text-[12.5px] text-muted">{t(`${projects.length} photos · selected work`, `${projects.length} foto · proyek pilihan`)}</p>
          </div>
        </div>
        {byYear.map(({ year, items }) => (
          <section key={year} className="mt-2">
            <h3 className="px-3 pt-2 pb-1.5 text-[17px] font-semibold">{year}</h3>
            <div className="grid grid-cols-3 gap-[2px] md:grid-cols-4">
              {items.map((p) => (
                <Thumb key={p.slug} p={p} onOpen={() => setOpen(projects.indexOf(p))} />
              ))}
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

  // Swipe sideways for the next or previous photo, which comes along beside this one; down to close. A tap
  // leaves only the photo.
  const y = useMotionValue(0);
  const shrink = useTransform(y, [0, 400], [1, 0.6]);
  const backdrop = useTransform(y, [0, 300], [1, 0]);
  const [bare, setBare] = useState(false);
  const axis = useRef<"x" | "y" | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const turn = (d: number) => {
    animate(x, -d * (frame.current?.clientWidth ?? window.innerWidth), { duration: 0.26, ease: IOS_EASE }).then(() => {
      go(d);
      x.set(0);
    });
  };
  const pan = usePan({
    onStart: () => {
      y.stop();
      axis.current = null;
    },
    onMove: ({ dx, dy }) => {
      if (!axis.current && Math.hypot(dx, dy) > 8) axis.current = Math.abs(dy) > Math.abs(dx) ? "y" : "x";
      if (axis.current === "y") y.set(Math.max(0, dy));
      else if (axis.current === "x") x.set(dx);
    },
    onEnd: ({ dx, dy, vx, vy, cancelled }) => {
      if (!axis.current) return cancelled ? undefined : setBare(!bare);
      if (axis.current === "y") {
        if (!cancelled && (dy > 110 || vy > 0.6)) return onClose();
        animate(y, 0, { type: "spring", stiffness: 500, damping: 40 });
      } else if (!cancelled && (dx < -70 || vx < -0.5)) turn(1);
      else if (!cancelled && (dx > 70 || vx > 0.5)) turn(-1);
      else animate(x, 0, { type: "spring", stiffness: 420, damping: 38 });
    },
  });
  const chrome = `transition-opacity duration-200 ${bare ? "pointer-events-none opacity-0" : ""}`;

  return (
    <motion.div
      className="absolute inset-0 z-20 flex flex-col text-white max-md:z-30 max-md:pt-[calc(var(--status)*.6)]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={{ duration: 0.25, ease: IOS_EASE }}
      role="dialog"
      data-dark-stage
      aria-label={t(`${p.name} photo`, `Foto ${p.name}`)}
    >
      <motion.div aria-hidden className="absolute inset-0 -z-10 bg-black" style={{ opacity: backdrop }} />
      <div className={`flex shrink-0 items-center justify-between px-3 py-2 ${chrome}`}>
        <button onClick={onClose} className="flex items-center gap-0.5 text-[15px] text-[#0a84ff]">
          <I.chevronLeft size={20} /> {t("Library", "Galeri")}
        </button>
        <span className="text-[13px] text-white/60 tabular-nums">
          {t(`${index + 1} of ${projects.length}`, `${index + 1} dari ${projects.length}`)}
        </span>
      </div>

      <div {...pan} ref={frame} className="relative flex min-h-0 flex-1 touch-none items-center justify-center overflow-hidden">
        <motion.div style={{ x, y, scale: shrink }} className="relative w-full">
          {[-1, 0, 1].map((d) => {
            const at = (index + d + projects.length) % projects.length;
            return (
              <div key={d} aria-hidden={d !== 0} className={d ? "absolute inset-0 px-2" : "px-2"} style={{ transform: `translateX(${d * 100}%)` }}>
                <div className="mx-auto max-w-[900px] overflow-hidden rounded-md">
                  <ProjectCover project={projects[at]} index={at + 1} className="w-full" />
                </div>
              </div>
            );
          })}
        </motion.div>
        <button onClick={() => go(-1)} aria-label={t("Previous photo", "Foto sebelumnya")} className="absolute left-2 hidden rounded-full bg-white/10 p-2 hover:bg-white/20 md:block">
          <I.chevronLeft size={20} />
        </button>
        <button onClick={() => go(1)} aria-label={t("Next photo", "Foto berikutnya")} className="absolute right-2 hidden rounded-full bg-white/10 p-2 hover:bg-white/20 md:block">
          <I.chevronRight size={20} />
        </button>
      </div>

      <div className={`shrink-0 px-4 pt-3 ${chrome} pb-[max(14px,calc(env(safe-area-inset-bottom)+22px))]`}>
        <div className="text-[17px] font-semibold">{p.name}</div>
        <div className="text-[13px] text-white/65">
          {p.category} · {p.year}
        </div>
        <p className="mt-1 line-clamp-2 text-[13.5px] text-white/80">{p.tagline}</p>
        <button onClick={() => openProject(p.slug)} className="mt-3 flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-1.5 text-[13.5px] font-medium hover:bg-white/20">
          {t("Open case study", "Buka studi kasus")} <I.arrowUpRight size={14} />
        </button>
      </div>
    </motion.div>
  );
}
