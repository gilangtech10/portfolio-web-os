"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ScreensViewer } from "@/components/ProjectGallery";
import { caption, galleryOf, shotSrc } from "@/content/gallery";
import { projects } from "@/content/projects";
import type { Project } from "@/content/types";
import { I } from "../icons";
import { IOS_EASE, usePan } from "../mobile/gesture";
import { t } from "@/lib/i18n";

/* eslint-disable @next/next/no-img-element -- pre-compressed AVIF, see content/gallery.ts */

const albums = projects.filter((p) => galleryOf(p.slug));
const count = (p: Project) => galleryOf(p.slug).reduce((n, g) => n + g.shots.length, 0);

/** The real screens, an album per project. */
export function PhotoAlbums() {
  const [open, setOpen] = useState<Project | null>(null);
  return (
    <div className="relative h-full overflow-hidden">
      <div className="os-scroll h-full px-4 pb-32" inert={!!open}>
        <h2 className="mb-4 text-[34px] leading-tight font-bold tracking-tight">{t("Albums", "Album")}</h2>
        <div className="grid grid-cols-2 gap-x-4 gap-y-5">
          {albums.map((p) => (
            <button key={p.slug} onClick={() => setOpen(p)} className="min-w-0 text-left transition-transform duration-200 active:scale-[.97]">
              <span className="grid aspect-square grid-cols-2 grid-rows-2 gap-[2px] overflow-hidden rounded-[18px] bg-win-2 shadow-[0_2px_12px_rgba(0,0,0,.12)]">
                {galleryOf(p.slug)
                  .flatMap((g) => g.shots.slice(0, 2))
                  .slice(0, 4)
                  .map((s) => (
                    <img key={s.id} src={shotSrc(p.slug, s.id, true)} alt="" width={s.w} height={s.h} loading="lazy" decoding="async" className="size-full min-h-0 bg-white object-cover object-top" />
                  ))}
              </span>
              <span className="mt-2 block truncate text-[16px] font-semibold">{p.name}</span>
              <span className="block text-[14px] text-muted">{t(`${count(p)} screens`, `${count(p)} layar`)}</span>
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence>{open && <Album key={open.slug} project={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </div>
  );
}

function Album({ project: p, onClose }: { project: Project; onClose: () => void }) {
  const groups = galleryOf(p.slug);
  const [view, setView] = useState<{ group: number; at: number } | null>(null);
  // From the left edge, as on any screen.
  const edge = usePan({ onMove: () => {}, onEnd: ({ dx, vx }) => (dx > 90 || vx > 0.5) && onClose() });
  return (
    <motion.div className="absolute inset-0 bg-win" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.36, ease: IOS_EASE }}>
      <div className="os-scroll h-full px-1 pb-32">
        <div className="flex items-center gap-3 px-3 pb-2">
          <button onClick={onClose} aria-label={t("Back to Albums", "Kembali ke Album")} className="capsule grid size-9 shrink-0 place-items-center active:opacity-50">
            <I.chevronLeft size={22} className="-ml-0.5" />
          </button>
          <h2 className="truncate text-[24px] font-bold tracking-tight">{p.name}</h2>
        </div>
        {groups.map((g, gi) => (
          <section key={g.id} className="mt-3">
            <h3 className="px-3 pb-2 text-[17px] font-semibold">{caption(g.label)}</h3>
            <div className={`grid gap-[2px] ${g.device === "phone" ? "grid-cols-4" : "grid-cols-2"}`}>
              {g.shots.map((s, i) => (
                <button key={s.id} onClick={() => setView({ group: gi, at: i })} aria-label={caption(s.caption)} className={`overflow-hidden bg-white active:brightness-75 ${g.device === "phone" ? "aspect-[9/16]" : "aspect-video"}`}>
                  <img src={shotSrc(p.slug, s.id, true)} alt="" width={s.w} height={s.h} loading="lazy" decoding="async" className="size-full object-cover object-top" />
                </button>
              ))}
            </div>
            {g.note && <p className="px-3 pt-2 text-[12.5px] leading-snug text-muted">{caption(g.note)}</p>}
          </section>
        ))}
      </div>
      <div {...edge} aria-hidden className="absolute inset-y-0 left-0 w-5 touch-none" />
      {view && <ScreensViewer project={p} group={groups[view.group]} index={view.at} onIndex={(at) => setView({ ...view, at })} onClose={() => setView(null)} />}
    </motion.div>
  );
}
