"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { projects } from "@/content/projects";
import { MENUBAR_H, dockSpace, openFrom, useOS, useSettings, wallpapers } from "./store";
import { openUrl } from "./apps/browser/store";
import { ContextMenu, type MenuItem } from "./ContextMenu";
import { FileIcon } from "./finder/FileIcon";
import { AppFolderPanel } from "./AppFolder";
import { appFolders, folders, getInfo, openFile, openProject, resumeFile, toggleQuickLook, useAppFolder, type FileItem } from "./finder/files";
import { flyToTrash, markTrash, moveToTrash, overTrash, restoreErased } from "./finder/trash";
import { useViewport } from "./hooks";
import { perLang, t } from "@/lib/i18n";

const CELL_W = 108;
const CELL_H = 106;
const ICON_W = 100;
const ICON_H = 98;
const ART = 62;

/** What lies on the desktop, the resume first, then the projects and every app in folders, less what the visitor threw away. */
const everything: FileItem[] = perLang(() => [resumeFile, ...folders, ...appFolders]);

type Place = { x: number; y: number };

/** From the top right, down and then to the left, as a Mac fills its desktop. The apps start a column of their own. */
function columns(items: FileItem[], vw: number, vh: number): Record<string, Place> {
  const perCol = Math.max(1, Math.floor((vh - MENUBAR_H - 12 - dockSpace()) / CELL_H));
  const places: Record<string, Place> = {};
  let first = 0;
  for (const group of [items.filter((it) => it.type !== "apps"), items.filter((it) => it.type === "apps")]) {
    group.forEach((it, i) => {
      places[it.id] = { x: vw - 12 - ICON_W - (first + Math.floor(i / perCol)) * CELL_W, y: MENUBAR_H + 12 + (i % perCol) * CELL_H };
    });
    first += Math.ceil(group.length / perCol);
  }
  return places;
}

const overlaps = (a: Place, b: Place) => Math.abs(a.x - b.x) < ICON_W && Math.abs(a.y - b.y) < ICON_H;

/** Where each file is: where the visitor put it, or else the first free place in the columns. */
function arrange(items: FileItem[], saved: Record<string, Place>, vw: number, vh: number): Record<string, Place> {
  const tidy = columns(items, vw, vh);
  const places: Record<string, Place> = {};
  for (const { id } of items) {
    const p = saved[id];
    // Never out of reach, also when the browser is smaller than when the icon was put there.
    if (p) places[id] = { x: Math.min(p.x, vw - ICON_W), y: Math.max(MENUBAR_H, Math.min(p.y, vh - ICON_H)) };
  }
  if (!Object.keys(places).length) return tidy;
  for (const { id } of items) {
    places[id] ??= Object.values(tidy).find((cell) => !Object.values(places).some((p) => overlaps(p, cell))) ?? tidy[id];
  }
  return places;
}

const middle = (p: Place) => ({ x: p.x + ICON_W / 2, y: p.y + 34 });
const openAt = (it: FileItem, p: Place) => openFrom(middle(p), () => openFile(it));

type Menu = { x: number; y: number; target?: FileItem } | null;

export function DesktopIcons() {
  const saved = useSettings((s) => s.iconPositions);
  const update = useSettings((s) => s.update);
  const bright = useSettings((s) => wallpapers.find((w) => w.id === s.wallpaper)?.tone === "light");
  const { vw, vh } = useViewport();
  const trash = useSettings((s) => s.trash);
  const erased = useSettings((s) => s.erased);
  const desktopItems = everything.filter((it) => !trash.includes(it.id) && !erased.includes(it.id));
  const places = arrange(desktopItems, saved, vw, vh);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [drag, setDrag] = useState<{ ids: string[]; dx: number; dy: number } | null>(null);
  const [marquee, setMarquee] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const [menu, setMenu] = useState<Menu>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  const rootRef = useRef<HTMLDivElement>(null);

  const posOf = (id: string) => places[id];
  const openApps = useAppFolder((s) => s.id);
  const toggled = useRef(0);
  const openItem = (it: FileItem) => {
    if (it.type !== "apps") return openAt(it, posOf(it.id));
    // One click is enough, so the second of a double-click must not shut it again.
    const now = performance.now();
    if (now - toggled.current < 400) return;
    toggled.current = now;
    useAppFolder.setState({ id: openApps === it.id ? null : it.id });
  };

  const iconOf = (id: string) => rootRef.current?.querySelector<HTMLElement>(`[data-icon="${CSS.escape(id)}"]`);
  function throwAway(ids: string[]) {
    ids.forEach((id) => flyToTrash(iconOf(id)));
    moveToTrash(ids);
    setSelected(new Set());
  }

  // Keys for the selected files, while no window has the focus.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !selected.size || useOS.getState().focusedId) return;
      if ((document.activeElement as HTMLElement | null)?.closest("input,textarea,[role=dialog],[role=toolbar],header")) return;
      const files = desktopItems.filter((it) => selected.has(it.id));
      if (e.key === "Enter") files.forEach(openItem);
      else if (e.key === " ") toggleQuickLook(files[0].id, middle(posOf(files[0].id)));
      else if (e.key === "i" && (e.metaKey || e.ctrlKey)) files.forEach(getInfo);
      else if (e.key === "Delete" || (e.key === "Backspace" && e.metaKey)) throwAway(files.map((f) => f.id));
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  function onIconDown(e: RPointerEvent, it: FileItem) {
    if (e.button !== 0) return;
    e.stopPropagation();
    useOS.getState().blur();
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
      // A finger is never quite still.
      if (!moved && Math.hypot(dx, dy) < (ev.pointerType === "touch" ? 10 : 4)) return;
      moved = true;
      setDrag({ ids, dx, dy });
      markTrash(overTrash(ev.clientX, ev.clientY));
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      setDrag(null);
      markTrash(false);
      if (ev.type === "pointercancel") return;
      if (!moved) {
        // Files open with a tap on tablets; a folder of apps always, like a stack on a Mac.
        if (ev.pointerType === "touch" || (it.type === "apps" && !(ev.shiftKey || ev.metaKey || ev.ctrlKey))) openItem(it);
        return;
      }
      if (overTrash(ev.clientX, ev.clientY)) return throwAway(ids);
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      const next = { ...saved, ...places };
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
    window.addEventListener("pointercancel", up);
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
      window.removeEventListener("pointercancel", up);
      setMarquee(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  const sortByName = () => update({ iconPositions: columns([...desktopItems].sort((a, b) => a.name.localeCompare(b.name)), vw, vh) });

  const s = useSettings.getState();
  const os = useOS.getState();
  const menuItems: MenuItem[] = menu?.target
    ? [
        { label: t("Open", "Buka"), onClick: () => openItem(menu.target!) },
        ...(menu.target.type === "folder" ? [{ label: t("Open Case Study", "Buka Studi Kasus"), onClick: () => openProject(menu.target!.project!.slug) }] : []),
        ...(menu.target.href ? [{ label: t("Open in Browser", "Buka di Browser"), onClick: () => openUrl(menu.target!.href!) }] : []),
        "sep",
        { label: t("Get Info", "Lihat Info"), onClick: () => getInfo(menu.target!) },
        { label: "Quick Look", onClick: () => toggleQuickLook(menu.target!.id, middle(posOf(menu.target!.id))) },
        "sep",
        { label: t("Move to Trash", "Pindahkan ke Sampah"), onClick: () => throwAway([menu.target!.id]) },
        "sep",
        { label: t("Clean Up Desktop", "Rapikan Desktop"), onClick: () => update({ iconPositions: {} }) },
      ]
    : [
        { label: t("New Message", "Pesan Baru"), onClick: () => os.open("mail", "compose:") },
        { label: t("New Terminal Window", "Window Terminal Baru"), onClick: () => os.open("terminal") },
        "sep",
        { label: t("Change Desktop Background…", "Ganti Wallpaper…"), onClick: () => os.open("settings", "wallpaper") },
        {
          label: t("Next Wallpaper", "Wallpaper Berikutnya"),
          onClick: () => {
            const i = wallpapers.findIndex((w) => w.id === s.wallpaper);
            s.update({ wallpaper: wallpapers[(i + 1) % wallpapers.length].id });
          },
        },
        { label: s.showWidgets ? t("Hide Widgets", "Sembunyikan Widget") : t("Show Widgets", "Tampilkan Widget"), onClick: () => s.update({ showWidgets: !s.showWidgets }) },
        { label: t("Edit Widgets…", "Edit Widget…"), onClick: () => os.open("settings", "widgets") },
        "sep",
        { label: t("Clean Up", "Rapikan"), onClick: () => update({ iconPositions: {} }) },
        { label: t("Sort by Name", "Urutkan berdasarkan Nama"), onClick: sortByName },
        ...(erased.length ? [{ label: t("Restore Erased Files", "Kembalikan File yang Dihapus"), onClick: restoreErased }] : []),
        "sep",
        { label: t("Open All Projects", "Buka Semua Proyek"), onClick: () => projects.forEach((p) => openProject(p.slug)) },
      ];

  return (
    <div
      ref={rootRef}
      className="absolute inset-0 touch-none"
      onPointerDown={onBackgroundDown}
      onContextMenu={(e) => {
        e.preventDefault();
        setMenu({ x: e.clientX, y: e.clientY });
      }}
    >
      {desktopItems.map((it) => {
        const p = posOf(it.id);
        const sel = selected.has(it.id);
        const off = drag?.ids.includes(it.id) ? { x: drag.dx, y: drag.dy } : { x: 0, y: 0 };
        return (
          <button
            key={it.id}
            data-icon={it.id}
            aria-label={t(`Open ${it.name}`, `Buka ${it.name}`)}
            onPointerDown={(e) => onIconDown(e, it)}
            onDoubleClick={() => it.type !== "apps" && openItem(it)}
            aria-expanded={it.type === "apps" ? openApps === it.id : undefined}
            // Reached with the Tab key: selected, so Enter, Space and ⌘I work on it.
            onFocus={(e) => e.target.matches(":focus-visible") && setSelected(new Set([it.id]))}
            // A click without a pointer comes from a screen reader.
            onClick={(e) => e.detail === 0 && openItem(it)}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setSelected(new Set([it.id]));
              setMenu({ x: e.clientX, y: e.clientY, target: it });
            }}
            className={`group no-callout absolute flex cursor-pointer touch-none flex-col items-center gap-0.5 rounded-lg outline-none ${drag?.ids.includes(it.id) ? "pointer-events-none z-[850] opacity-80" : "transition-[left,top] duration-300"}`}
            style={{ left: p.x + off.x, top: p.y + off.y, width: ICON_W, height: ICON_H }}
          >
            <span className={`rounded-lg p-1.5 transition-colors duration-150 ${sel ? "bg-black/25 shadow-[inset_0_0_0_1px_rgba(255,255,255,.28)]" : bright ? "group-hover:bg-black/10" : "group-hover:bg-white/20"}`}>
              <FileIcon item={it} size={ART} />
            </span>
            <span
              className={`line-clamp-2 max-w-full shrink-0 rounded-[4px] px-1.5 text-center text-[12px] leading-[1.3] font-semibold [overflow-wrap:anywhere] ${sel ? "bg-accent text-accent-ink" : bright ? "text-[#1d1d1f] [text-shadow:0_0_4px_rgba(255,255,255,.7)]" : "text-white [text-shadow:0_1px_3px_rgba(0,0,0,.8)]"}`}
            >
              {it.name}
            </span>
            {/* One click only selects a file, as on a Mac, so the pointer gets told how to open it. */}
            {!drag && !menu && !openApps && (
              <span
                aria-hidden
                className={`pointer-events-none absolute top-6 z-10 hidden rounded-md bg-[rgba(30,30,32,.92)] px-2.5 py-1 text-[12px] whitespace-nowrap text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-hover:delay-300 pointer-fine:block ${p.x > vw / 2 ? "right-full mr-1" : "left-full ml-1"}`}
              >
                {it.type === "apps" ? t("Click to open", "Klik untuk membuka") : t("Double-click to open", "Klik dua kali untuk membuka")}
              </span>
            )}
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

      <AppFolderPanel at={openApps ? places[openApps] : undefined} iconWidth={ICON_W} />
      <ContextMenu at={menu} items={menuItems} onClose={closeMenu} />
    </div>
  );
}
