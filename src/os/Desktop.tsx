"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { projects } from "@/content/projects";
import { articles } from "@/content/journal";
import { profile } from "@/content/profile";
import { ProjectCover } from "@/components/ProjectCover";
import { MENUBAR_H, openFrom, useOS, useSettings, wallpapers } from "./store";
import type { AppId } from "./meta";
import { AppIcon } from "./icons";
import { openProject } from "./apps/ProjectsApp";
import { openArticle } from "./apps/JournalApp";
import { openUrl } from "./apps/browser/store";
import { Drop, confirmPick } from "./ui";

type IconKind = { type: "project"; slug: string } | { type: "article"; slug: string } | { type: "app"; app: AppId } | { type: "pdf" };
interface DesktopItem {
  id: string;
  label: string;
  section: 0 | 1 | 2;
  kind: IconKind;
  href?: string;
}

const SECTIONS = ["Selected work", "Field notes", "Desktop tools"];
const CELL_W = 112;
const CELL_H = 104;
const LEFT = 36;
const ICON_W = 96;
const ICON_H = 92;

export const desktopItems: DesktopItem[] = [
  ...projects.map((p) => ({ id: `p:${p.slug}`, label: p.name, section: 0 as const, kind: { type: "project" as const, slug: p.slug }, href: `/work/${p.slug}` })),
  ...articles.slice(0, 3).map((a) => ({
    id: `a:${a.slug}`,
    label: `${{ "shipping-api-stopped-answering": "biteship-fix", "safety-gates-trucking-erp": "safety-gates", "headless-commerce-thesis": "thesis-notes" }[a.slug] ?? a.slug}.md`,
    section: 1 as const,
    kind: { type: "article" as const, slug: a.slug },
    href: `/journal/${a.slug}`,
  })),
  { id: "app:about", label: "About Me", section: 2, kind: { type: "app", app: "about" }, href: "/about" },
  { id: "pdf:resume", label: "Résumé.pdf", section: 2, kind: { type: "pdf" }, href: profile.resumePdf },
  { id: "app:research", label: "Research", section: 2, kind: { type: "app", app: "research" }, href: "/research" },
  { id: "app:certificates", label: "Certificates", section: 2, kind: { type: "app", app: "certificates" }, href: "/certificates" },
  { id: "app:mail", label: "Mail", section: 2, kind: { type: "app", app: "mail" } },
  { id: "app:terminal", label: "Terminal", section: 2, kind: { type: "app", app: "terminal" } },
  { id: "app:settings", label: "Settings", section: 2, kind: { type: "app", app: "settings" } },
];

/** Curated layout: three labelled rows, like the reference desktop. */
function curatedLayout() {
  const pos: Record<string, { x: number; y: number }> = {};
  const headers: { label: string; index: number; y: number }[] = [];
  let y = MENUBAR_H + 34;
  SECTIONS.forEach((label, s) => {
    headers.push({ label, index: s, y });
    y += 30;
    desktopItems
      .filter((it) => it.section === s)
      .forEach((it, i) => {
        pos[it.id] = { x: LEFT + i * CELL_W, y };
      });
    y += CELL_H + 18;
  });
  return { pos, headers };
}

function openDesktopItem(it: DesktopItem, at: { x: number; y: number }) {
  const { kind } = it;
  openFrom({ x: at.x + ICON_W / 2, y: at.y + 34 }, () => {
    if (kind.type === "project") openProject(kind.slug);
    else if (kind.type === "article") openArticle(kind.slug);
    else if (kind.type === "pdf") window.open(profile.resumePdf, "_blank", "noopener");
    else useOS.getState().open(kind.app);
  });
}

function IconArt({ it, selected }: { it: DesktopItem; selected: boolean }) {
  const ring = selected ? "ring-2 ring-white/70 bg-black/25" : "";
  if (it.kind.type === "project") {
    const p = projects.find((x) => x.slug === (it.kind as { slug: string }).slug)!;
    return (
      <span className={`block rounded-md p-1 ${ring}`}>
        <span className="block w-[78px] overflow-hidden rounded-[4px] border-2 border-white shadow-[0_4px_12px_rgba(0,0,0,.35)]">
          <ProjectCover project={p} index={projects.indexOf(p) + 1} variant="thumb" />
        </span>
      </span>
    );
  }
  if (it.kind.type === "article" || it.kind.type === "pdf") {
    return (
      <span className={`block rounded-md p-1 ${ring}`}>
        <span className="relative block h-[54px] w-[44px] rounded-[3px] bg-white shadow-[0_4px_12px_rgba(0,0,0,.35)]">
          <span className="absolute top-0 right-0 size-3 rounded-bl-[3px] bg-[#e5e5ea]" />
          {[14, 21, 28, 35].map((t) => (
            <span key={t} className="absolute left-2 h-[2.5px] rounded bg-[#c7c7cc]" style={{ top: t, width: t === 35 ? 16 : 26 }} />
          ))}
          <span className={`absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-[3px] px-1 font-mono text-[7px] font-bold text-white ${it.kind.type === "pdf" ? "bg-[#e6452e]" : "bg-[#3a3a3c]"}`}>
            {it.kind.type === "pdf" ? "PDF" : "MD"}
          </span>
        </span>
      </span>
    );
  }
  return (
    <span className={`block rounded-[14px] p-1 ${ring}`}>
      <AppIcon app={it.kind.app} size={52} />
    </span>
  );
}

type Menu = { x: number; y: number; target?: DesktopItem } | null;

export function DesktopIcons() {
  const saved = useSettings((s) => s.iconPositions);
  const update = useSettings((s) => s.update);
  const { pos: curated, headers } = useMemo(() => curatedLayout(), []);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [drag, setDrag] = useState<{ ids: string[]; dx: number; dy: number } | null>(null);
  const [marquee, setMarquee] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const [menu, setMenu] = useState<Menu>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const custom = Object.keys(saved).length > 0;
  const posOf = (id: string) => saved[id] ?? curated[id];
  const openItem = (it: DesktopItem) => openDesktopItem(it, posOf(it.id));

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
    };
  }, [menu]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || !selected.size) return;
      if ((document.activeElement as HTMLElement | null)?.closest("input,textarea,[role=dialog]")) return;
      desktopItems.filter((it) => selected.has(it.id)).forEach((it) => openDesktopItem(it, saved[it.id] ?? curated[it.id]));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [selected, saved, curated]);

  function onIconDown(e: RPointerEvent, it: DesktopItem) {
    if (e.button !== 0) return;
    e.stopPropagation();
    let sel = selected;
    if (e.shiftKey || e.metaKey || e.ctrlKey) {
      sel = new Set(selected);
      if (sel.has(it.id)) sel.delete(it.id);
      else sel.add(it.id);
    } else if (!selected.has(it.id)) {
      sel = new Set([it.id]);
    }
    setSelected(sel);
    const ids = [...sel].filter((id) => id === it.id || sel.has(id));
    const sx = e.clientX;
    const sy = e.clientY;
    let moved = false;
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      setDrag({ ids, dx, dy });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDrag(null);
      if (!moved) {
        if (ev.pointerType === "touch") openItem(it); // tap-to-open on tablets
        return;
      }
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      const next = { ...Object.fromEntries(desktopItems.map((d) => [d.id, posOf(d.id)])) };
      for (const id of ids) {
        const p = posOf(id);
        next[id] = {
          x: Math.round(Math.min(Math.max(p.x + dx, 0), window.innerWidth - ICON_W) / 8) * 8,
          y: Math.round(Math.min(Math.max(p.y + dy, MENUBAR_H + 4), window.innerHeight - ICON_H - 90) / 8) * 8,
        };
      }
      update({ iconPositions: next });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  function onBackgroundDown(e: RPointerEvent) {
    if (e.button !== 0 || e.target !== e.currentTarget) return;
    setSelected(new Set());
    useOS.getState().blur();
    const x0 = e.clientX;
    const y0 = e.clientY;
    const move = (ev: PointerEvent) => {
      const m = { x0, y0, x1: ev.clientX, y1: ev.clientY };
      setMarquee(m);
      const [l, r] = [Math.min(m.x0, m.x1), Math.max(m.x0, m.x1)];
      const [t, b] = [Math.min(m.y0, m.y1), Math.max(m.y0, m.y1)];
      setSelected(
        new Set(
          desktopItems
            .filter((it) => {
              const p = posOf(it.id);
              return p.x < r && p.x + ICON_W > l && p.y < b && p.y + ICON_H > t;
            })
            .map((it) => it.id),
        ),
      );
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setMarquee(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  function sortByName() {
    const sorted = [...desktopItems].sort((a, b) => a.label.localeCompare(b.label));
    const perCol = Math.max(1, Math.floor((window.innerHeight - MENUBAR_H - 120) / CELL_H));
    update({ iconPositions: Object.fromEntries(sorted.map((it, i) => [it.id, { x: LEFT + Math.floor(i / perCol) * CELL_W, y: MENUBAR_H + 24 + (i % perCol) * CELL_H }])) });
  }

  function scatter() {
    const w = Math.max(400, window.innerWidth * 0.62);
    const h = window.innerHeight - MENUBAR_H - 220;
    update({ iconPositions: Object.fromEntries(desktopItems.map((it) => [it.id, { x: Math.round(30 + Math.random() * (w - ICON_W)), y: Math.round(MENUBAR_H + 20 + Math.random() * h) }])) });
  }

  const s = useSettings.getState();
  const os = useOS.getState();
  type MI = { label: string; onClick: () => void } | "sep";
  const menuItems: MI[] = menu?.target
    ? [
        { label: "Open", onClick: () => openItem(menu.target!) },
        ...(menu.target.href ? [{ label: "Open in Browser", onClick: () => openUrl(menu.target!.href!) }] : []),
        "sep",
        { label: "Clean Up Desktop", onClick: () => update({ iconPositions: {} }) },
      ]
    : [
        { label: "New Message", onClick: () => os.open("mail", "compose:") },
        { label: "New Terminal Window", onClick: () => os.open("terminal") },
        "sep",
        { label: "Change Desktop Background…", onClick: () => os.open("settings") },
        {
          label: "Next Wallpaper",
          onClick: () => {
            const i = wallpapers.findIndex((w) => w.id === s.wallpaper);
            s.update({ wallpaper: wallpapers[(i + 1) % wallpapers.length].id });
          },
        },
        { label: s.showWidgets ? "Hide Widgets" : "Show Widgets", onClick: () => s.update({ showWidgets: !s.showWidgets }) },
        "sep",
        { label: "Clean Up (Curated)", onClick: () => update({ iconPositions: {} }) },
        { label: "Sort by Name", onClick: sortByName },
        { label: "Scatter on Desktop", onClick: scatter },
        "sep",
        { label: "Open All Projects", onClick: () => projects.forEach((p) => openProject(p.slug)) },
      ];

  return (
    <div
      ref={rootRef}
      className="absolute inset-0"
      onPointerDown={onBackgroundDown}
      onContextMenu={(e) => {
        e.preventDefault();
        setMenu({ x: Math.min(e.clientX, window.innerWidth - 240), y: Math.min(e.clientY, window.innerHeight - 330) });
      }}
    >
      {!custom &&
        headers.map((h) => (
          <div key={h.label} className="pointer-events-none absolute flex items-center gap-2 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-white/90 [text-shadow:0_1px_2px_rgba(0,0,0,.5)]" style={{ left: LEFT + 12, top: h.y }}>
            <span className="text-white/55">{String(h.index + 1).padStart(2, "0")}</span>
            {h.label.toUpperCase()}
            <span className="ml-1 h-px w-10 bg-white/50" />
          </div>
        ))}

      {desktopItems.map((it) => {
        const p = posOf(it.id);
        const sel = selected.has(it.id);
        const off = drag?.ids.includes(it.id) ? { x: drag.dx, y: drag.dy } : { x: 0, y: 0 };
        return (
          <button
            key={it.id}
            aria-label={`Open ${it.label}`}
            onPointerDown={(e) => onIconDown(e, it)}
            onDoubleClick={() => openItem(it)}
            onKeyDown={(e) => e.key === "Enter" && openItem(it)}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setSelected(new Set([it.id]));
              setMenu({ x: Math.min(e.clientX, window.innerWidth - 240), y: Math.min(e.clientY, window.innerHeight - 160), target: it });
            }}
            className={`absolute flex flex-col items-center gap-1 rounded-lg outline-none ${drag?.ids.includes(it.id) ? "z-10 opacity-80" : "transition-[left,top] duration-300"}`}
            style={{ left: p.x + off.x, top: p.y + off.y, width: ICON_W, height: ICON_H }}
          >
            <span className="flex h-[62px] items-end">
              <IconArt it={it} selected={sel} />
            </span>
            <span
              className={`line-clamp-2 max-w-full rounded-[4px] px-1.5 text-center text-[11.5px] leading-[1.25] font-semibold [overflow-wrap:anywhere] ${sel ? "bg-accent text-white" : "text-white [text-shadow:0_1px_3px_rgba(0,0,0,.8)]"}`}
            >
              {it.label}
            </span>
          </button>
        );
      })}

      {marquee && (
        <div
          className="pointer-events-none absolute border border-white/60 bg-white/15"
          style={{
            left: Math.min(marquee.x0, marquee.x1),
            top: Math.min(marquee.y0, marquee.y1),
            width: Math.abs(marquee.x1 - marquee.x0),
            height: Math.abs(marquee.y1 - marquee.y0),
          }}
        />
      )}

      <Drop show={!!menu} className="absolute top-0 left-0 z-[700]">
        {menu && (
          <div
            className="glass absolute w-max min-w-56 rounded-lg border border-line bg-menu p-1 text-[13px] text-fg shadow-[0_10px_40px_rgba(0,0,0,.3)]"
            style={{ left: menu.x, top: menu.y }}
            onPointerDown={(e) => e.stopPropagation()}
            role="menu"
          >
            {menuItems.map((m, i) =>
              m === "sep" ? (
                <div key={i} className="mx-2 my-1 h-px bg-line" />
              ) : (
                <button
                  key={i}
                  role="menuitem"
                  onClick={(e) =>
                    confirmPick(e.currentTarget, () => {
                      setMenu(null);
                      m.onClick();
                    })
                  }
                  className="block w-full rounded-[5px] px-3 py-[3px] text-left hover:bg-accent hover:text-accent-ink"
                >
                  {m.label}
                </button>
              ),
            )}
          </div>
        )}
      </Drop>
    </div>
  );
}
