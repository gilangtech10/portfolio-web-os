"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Project } from "@/content/types";
import { backdropOf, caption, galleryOf, shotSrc, type Shot, type ShotGroup } from "@/content/gallery";
import { I } from "@/os/icons";
import { t } from "@/lib/i18n";

/* eslint-disable @next/next/no-img-element -- the AVIF files are already sized and compressed (see content/gallery.ts) */

/**
 * The project's real screens, in place of the drawn cover: one tab per surface (storefront, phone app, admin).
 * Desktop screens show one at a time in a window with a strip of thumbnails; phone screens sit side by side.
 * Any screen opens full size. Only thumbnails load with the page; full sizes load when they are looked at.
 */
export function ProjectGallery({ project }: { project: Project }) {
  const groups = galleryOf(project.slug);
  const [g, setG] = useState(0);
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  if (!groups?.length) return null;
  const group = groups[g];
  const pick = (n: number) => {
    setG(n);
    setAt(0);
  };

  return (
    <section aria-label={t("Screenshots", "Screenshot")}>
      {groups.length > 1 && (
        <div role="tablist" aria-label={t("Part of the project", "Bagian proyek")} className="mb-3 inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full border border-line bg-win-2 p-0.5">
          {groups.map((x, n) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={n === g}
              onClick={() => pick(n)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${n === g ? "bg-win text-fg shadow-[0_1px_3px_rgba(0,0,0,.12)]" : "text-muted hover:text-fg"}`}
            >
              {caption(x.label)}
              <span className="ml-1.5 text-[11px] text-faint tabular-nums">{x.shots.length}</span>
            </button>
          ))}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-line shadow-sm" style={{ background: backdropOf(project.slug, project.theme.bg) }}>
        {group.device === "desktop" ? (
          <DesktopStage key={group.id} project={project} group={group} at={at} onAt={setAt} onOpen={setOpen} />
        ) : (
          <PhoneRow key={group.id} project={project} group={group} onOpen={setOpen} />
        )}
      </div>

      {group.note && (
        <p className="mt-2.5 flex items-start gap-1.5 text-[12.5px] leading-snug text-muted">
          <I.info size={13} className="mt-px shrink-0" /> {caption(group.note)}
        </p>
      )}

      {open !== null && <ScreensViewer project={project} group={group} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}

function DesktopStage({ project, group, at, onAt, onOpen }: { project: Project; group: ShotGroup; at: number; onAt: (n: number) => void; onOpen: (n: number) => void }) {
  const shot = group.shots[at];
  const n = group.shots.length;
  const strip = useRef<HTMLDivElement>(null);
  // Keep the chosen thumbnail in view.
  useEffect(() => {
    const row = strip.current;
    const thumb = row?.children[at] as HTMLElement | undefined;
    if (!row || !thumb) return;
    // The row only: scrollIntoView would move the page as well, right after it opened.
    const left = thumb.offsetLeft - row.offsetLeft;
    if (left < row.scrollLeft || left + thumb.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollTo({ left: left - (row.clientWidth - thumb.offsetWidth) / 2, behavior: "smooth" });
  }, [at]);

  return (
    <div className="p-3 sm:p-5">
      <div className="overflow-hidden rounded-[10px] bg-white shadow-[0_18px_40px_rgba(0,0,0,.35)]">
        <div className="flex h-7 items-center gap-1.5 border-b border-black/[.07] bg-[#f3f3f5] px-3">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-2 min-w-0 flex-1 truncate text-center text-[11px] text-black/50">{caption(shot.caption)}</span>
          <span className="w-10 text-right text-[11px] text-black/40 tabular-nums">
            {at + 1}/{n}
          </span>
        </div>
        <div className="group relative aspect-[16/9] bg-white">
          <button onClick={() => onOpen(at)} aria-label={t(`View full size: ${caption(shot.caption)}`, `Lihat ukuran penuh: ${caption(shot.caption)}`)} className="block size-full cursor-zoom-in">
            <img
              key={shot.id}
              src={shotSrc(project.slug, shot.id, true)}
              srcSet={`${shotSrc(project.slug, shot.id, true)} 720w, ${shotSrc(project.slug, shot.id)} 1920w`}
              sizes="(max-width: 900px) 94vw, 820px"
              width={shot.w}
              height={shot.h}
              alt={caption(shot.caption)}
              decoding="async"
              className="size-full object-cover object-top"
            />
          </button>
          <span className="pointer-events-none absolute top-2.5 right-2.5 flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[11px] font-medium text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
            <I.expand size={11} /> {t("Full size", "Ukuran penuh")}
          </span>
          <Arrow side="left" onClick={() => onAt((at - 1 + n) % n)} />
          <Arrow side="right" onClick={() => onAt((at + 1) % n)} />
        </div>
      </div>

      <div ref={strip} className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-0.5 sm:mt-4">
        {group.shots.map((s, i) => (
          <button
            key={s.id}
            onClick={() => onAt(i)}
            aria-label={caption(s.caption)}
            aria-current={i === at}
            className={`aspect-[16/9] w-[104px] shrink-0 overflow-hidden rounded-md bg-white transition sm:w-[124px] ${i === at ? "opacity-100 ring-2 ring-white" : "opacity-55 hover:opacity-90"}`}
          >
            <img src={shotSrc(project.slug, s.id, true)} width={s.w} height={s.h} alt="" loading="lazy" decoding="async" className="size-full object-cover object-top" />
          </button>
        ))}
      </div>
    </div>
  );
}

function Arrow({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? I.chevronLeft : I.chevronRight;
  return (
    <button
      onClick={onClick}
      aria-label={side === "left" ? t("Previous screen", "Layar sebelumnya") : t("Next screen", "Layar berikutnya")}
      className={`absolute top-1/2 ${side === "left" ? "left-2" : "right-2"} grid size-8 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur transition group-hover:opacity-100 hover:bg-black/65 focus-visible:opacity-100 max-md:opacity-100`}
    >
      <Icon size={17} />
    </button>
  );
}

function PhoneRow({ project, group, onOpen }: { project: Project; group: ShotGroup; onOpen: (n: number) => void }) {
  return (
    <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pt-6 pb-5 sm:gap-5 sm:px-6">
      {group.shots.map((s, i) => (
        <figure key={s.id} className="w-[150px] shrink-0 snap-start sm:w-[172px]">
          <button
            onClick={() => onOpen(i)}
            aria-label={t(`View full size: ${caption(s.caption)}`, `Lihat ukuran penuh: ${caption(s.caption)}`)}
            className="block w-full cursor-zoom-in overflow-hidden rounded-[24px] border-[5px] border-[#111] bg-white shadow-[0_14px_30px_rgba(0,0,0,.35)] transition hover:-translate-y-1"
          >
            <img src={shotSrc(project.slug, s.id, true)} width={s.w} height={s.h} alt={caption(s.caption)} loading="lazy" decoding="async" className="aspect-[9/19] w-full object-cover object-top" />
          </button>
          <figcaption className="mt-2.5 text-center text-[12px] leading-snug font-medium" style={{ color: project.theme.ink, opacity: 0.85 }}>
            {caption(s.caption)}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/** Full size, over everything: arrows or a swipe for the next screen, Esc or a tap outside to close. */
export function ScreensViewer({ project, group, index, onIndex, onClose }: { project: Project; group: ShotGroup; index: number; onIndex: (n: number) => void; onClose: () => void }) {
  const n = group.shots.length;
  const shot: Shot = group.shots[index];
  const start = useRef<number | null>(null);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") onIndex((index + 1) % n);
      else if (e.key === "ArrowLeft") onIndex((index - 1 + n) % n);
      else if (e.key === "Escape") onClose();
      else return;
      // The desktop behind has its own shortcuts for these keys.
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [index, n, onIndex, onClose]);

  return createPortal(
    <div role="dialog" aria-modal aria-label={caption(shot.caption)} data-dark-stage className="fixed inset-0 z-[960] flex flex-col bg-black/92 text-white backdrop-blur-sm" onClick={onClose}>
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label={t("Close", "Tutup")} className="grid size-8 place-items-center rounded-full bg-white/10 hover:bg-white/20">
          <I.x size={16} />
        </button>
        <div className="min-w-0 truncate text-[13px] text-white/70">
          {project.name} · {caption(group.label)}
        </div>
        <span className="w-8 text-right text-[12.5px] text-white/60 tabular-nums">
          {index + 1}/{n}
        </span>
      </div>

      <div
        className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center px-3 md:px-16"
        onPointerDown={(e) => (start.current = e.clientX)}
        onPointerUp={(e) => {
          const dx = start.current === null ? 0 : e.clientX - start.current;
          start.current = null;
          if (dx < -50) onIndex((index + 1) % n);
          else if (dx > 50) onIndex((index - 1 + n) % n);
        }}
      >
        <img
          key={shot.id}
          src={shotSrc(project.slug, shot.id)}
          width={shot.w}
          height={shot.h}
          alt={caption(shot.caption)}
          decoding="async"
          onClick={(e) => e.stopPropagation()}
          className={`h-auto max-h-full w-auto max-w-full bg-white shadow-2xl ${group.device === "phone" ? "rounded-[22px]" : "rounded-md"}`}
        />
        {n > 1 && (
          <>
            <button onClick={(e) => (e.stopPropagation(), onIndex((index - 1 + n) % n))} aria-label={t("Previous screen", "Layar sebelumnya")} className="absolute left-3 hidden rounded-full bg-white/10 p-2 hover:bg-white/20 md:block">
              <I.chevronLeft size={20} />
            </button>
            <button onClick={(e) => (e.stopPropagation(), onIndex((index + 1) % n))} aria-label={t("Next screen", "Layar berikutnya")} className="absolute right-3 hidden rounded-full bg-white/10 p-2 hover:bg-white/20 md:block">
              <I.chevronRight size={20} />
            </button>
          </>
        )}
      </div>

      <p className="shrink-0 px-5 pt-3 pb-[max(16px,calc(env(safe-area-inset-bottom)+12px))] text-center text-[14px] text-white/85" onClick={(e) => e.stopPropagation()}>
        {caption(shot.caption)}
      </p>
    </div>,
    document.body,
  );
}
