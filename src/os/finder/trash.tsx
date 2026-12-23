"use client";

import { prefersLessMotion } from "../hooks";
import { useSettings } from "../store";
import { askFirst } from "../Alert";
import { t } from "@/lib/i18n";

/*
 * The Trash holds files taken off the desktop. Only the desktop loses them: the Projects window keeps
 * every project and document, so a visitor can't hide the work from themselves.
 */

const settings = () => useSettings.getState();

/** The newest lies on top. */
export function moveToTrash(ids: string[]) {
  settings().update({ trash: [...ids, ...settings().trash.filter((id) => !ids.includes(id))] });
}

export const putBack = (ids: string[]) => settings().update({ trash: settings().trash.filter((id) => !ids.includes(id)) });

export const restoreErased = () => settings().update({ erased: [] });

export function emptyTrash() {
  const n = settings().trash.length;
  if (!n) return;
  askFirst({
    title: t(`Are you sure you want to erase the ${n === 1 ? "item" : `${n} items`} in the Trash?`, `Yakin ingin menghapus ${n} item di Sampah?`),
    body: t("They go from your desktop. The originals stay in Projects, Documents and Launchpad.", "Item akan hilang dari desktop. Aslinya tetap ada di Proyek, Dokumen, dan Launchpad."),
    confirm: t("Empty Trash", "Kosongkan Sampah"),
    icon: <TrashGlyph full />,
    run: () => settings().update({ erased: [...settings().erased, ...settings().trash], trash: [] }),
  });
}

/* ───────────────────────── The Trash in the Dock ───────────────────────── */

const tile = () => document.querySelector<HTMLElement>("[data-dock-trash]");

/** Whether this point is on the Trash, with some room around it for whatever is being dropped. */
export function overTrash(x: number, y: number) {
  const r = tile()?.getBoundingClientRect();
  return !!r && x > r.left - 10 && x < r.right + 10 && y > r.top - 24;
}

/** Darkens it while something is held over it. */
export const markTrash = (on: boolean) => tile()?.toggleAttribute("data-over", on);

/** A copy of a desktop icon drops into the Trash, while the icon itself is already gone. */
export function flyToTrash(icon: HTMLElement | null | undefined) {
  const to = tile()?.getBoundingClientRect();
  const root = document.querySelector(".os-root");
  if (!icon || !to || !root || prefersLessMotion()) return;
  const from = icon.getBoundingClientRect();
  const copy = icon.cloneNode(true) as HTMLElement;
  copy.inert = true;
  copy.setAttribute("aria-hidden", "true");
  Object.assign(copy.style, { position: "fixed", left: `${from.left}px`, top: `${from.top}px`, zIndex: "805", transition: "none", pointerEvents: "none" });
  root.append(copy);
  const dx = to.left + to.width / 2 - from.left - from.width / 2;
  const dy = to.top + to.height / 2 - from.top - from.height / 2;
  const ms = Math.min(420, 180 + Math.hypot(dx, dy) * 0.25);
  const flight = copy.animate(
    [
      { transform: "none", opacity: 1 },
      { opacity: 1, offset: 0.75 },
      { transform: `translate(${dx}px, ${dy}px) scale(.25)`, opacity: 0 },
    ],
    { duration: ms, easing: "cubic-bezier(.5,0,.75,.6)", fill: "forwards" },
  );
  flight.onfinish = flight.oncancel = () => copy.remove();
}

/** A frosted bin, with crumpled paper in it when there is something to empty. */
export function TrashGlyph({ full }: { full?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className="block size-full" aria-hidden>
      <defs>
        <linearGradient id="bin-body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c9ced6" stopOpacity=".92" />
          <stop offset=".22" stopColor="#f7f9fb" stopOpacity=".86" />
          <stop offset=".6" stopColor="#e3e7ec" stopOpacity=".8" />
          <stop offset="1" stopColor="#aeb5bf" stopOpacity=".94" />
        </linearGradient>
        <linearGradient id="bin-inside" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7f8792" />
          <stop offset="1" stopColor="#a9b0ba" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="20" rx="35" ry="8.5" fill="url(#bin-inside)" />
      {full && (
        <g stroke="#b9c0ca" strokeWidth=".9" strokeLinejoin="round">
          <path d="M22 21l5-12 12-4 9 6 2 13-15 4z" fill="#fff" />
          <path d="M27 9l7 7 14-5M34 16l1 12" fill="none" />
          <path d="M46 24l3-14 13-5 12 7 4 9-12 7z" fill="#f2f5f8" />
          <path d="M49 10l10 6 15-4M59 16l6 11" fill="none" />
          <path d="M37 25l5-10 12 1 5 10-10 4z" fill="#fff" />
        </g>
      )}
      {/* The front of the bin, below its rim. */}
      <path d="M15 20c0 4.7 15.7 8.5 35 8.5S85 24.7 85 20l-7.5 67c-.6 5-12.5 9-27.5 9s-26.9-4-27.5-9z" fill="url(#bin-body)" />
      <g stroke="#8f98a4" strokeOpacity=".42" strokeWidth="1.6" strokeLinecap="round">
        <path d="M27 36l5 50M38.5 38.5l2.5 51M50 39v51M61.5 38.5l-2.5 51M73 36l-5 50" />
      </g>
      <ellipse cx="50" cy="20" rx="35" ry="8.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeOpacity={full ? 0 : 0.95} />
      <path d="M15 20c0 4.7 15.7 8.5 35 8.5S85 24.7 85 20" fill="none" stroke="#fff" strokeWidth="2.6" />
    </svg>
  );
}
