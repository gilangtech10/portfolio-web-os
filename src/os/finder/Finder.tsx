"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { github } from "@/content/activity";
import { profile } from "@/content/profile";
import { STATUS_COLOR, projects, statusLabel } from "@/content/projects";
import type { ProjectStatus } from "@/content/types";
import { openUrl } from "../apps/browser/store";
import { ContextMenu, type MenuItem } from "../ContextMenu";
import { I } from "../icons";
import { useSettings, type Win } from "../store";
import { Sidebar, SidebarItem, SidebarSection } from "../ui";
import { FileIcon } from "./FileIcon";
import { PreviewPane } from "./Preview";
import { TrashGlyph, emptyTrash, putBack } from "./trash";
import { filesIn, folders, getFile, getInfo, notes, openFile, openProject, resumeFile, tagOf, toggleQuickLook, useQuickLook, type FileItem } from "./files";
import { getLang, t } from "@/lib/i18n";

const statuses = [...new Set(projects.map((p) => p.status))];
const documents = () => [resumeFile, ...notes];

/** A place: "projects", "documents" or a tag such as "tag:Staging" in the sidebar, or "trash" from the Dock. */
const placeLabel = (place: string): string | undefined =>
  ({ projects: t("Projects", "Proyek"), documents: t("Documents", "Dokumen"), trash: t("Trash", "Sampah") })[place];
const placeName = (place: string) => placeLabel(place) ?? statusLabel(place.slice(4) as ProjectStatus);

const trashed = () => useSettings.getState().trash.flatMap((id) => getFile(id) ?? []);

function itemsAt(place: string, q: string) {
  if (q) {
    const has = (f: FileItem) =>
      [f.name, f.project?.tagline, f.project?.category, ...(f.project?.stack ?? []), f.article?.title, ...(f.article?.tags ?? [])].join(" ").toLowerCase().includes(q.toLowerCase());
    return [...folders, ...documents()].filter(has);
  }
  if (place === "projects") return folders;
  if (place === "documents") return documents();
  if (place === "trash") return trashed();
  return folders.filter((f) => `tag:${f.project!.status}` === place);
}

/** Where the window is: a place, what is selected there, and whether that folder has been entered. */
interface Spot {
  place: string;
  picked: string | null;
  inside: boolean;
}

const VIEWS = [
  { id: "icons", get label() { return t("Icons", "Ikon"); }, icon: <I.grid size={15} /> },
  { id: "list", get label() { return t("List", "Daftar"); }, icon: <I.list size={15} /> },
  { id: "columns", get label() { return t("Columns", "Kolom"); }, icon: <I.columns size={15} /> },
] as const;

/** Scrolls a file into view inside its own list only: scrollIntoView could move the desktop as well. */
function reveal(el: HTMLElement | null | undefined) {
  const box = el?.closest<HTMLElement>("[data-files]");
  if (!el || !box) return;
  const a = el.getBoundingClientRect();
  const b = box.getBoundingClientRect();
  if (a.top < b.top + 28) box.scrollTop -= b.top + 28 - a.top;
  else if (a.bottom > b.bottom - 6) box.scrollTop += a.bottom - b.bottom + 6;
}

function ToolButton({ label, onClick, disabled, active, children, className = "w-8" }: { label: string; onClick: () => void; disabled?: boolean; active?: boolean; children: ReactNode; className?: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`grid h-7 shrink-0 place-items-center rounded-full transition disabled:opacity-30 ${active ? "bg-black/[.09] text-fg dark:bg-white/[.14]" : "text-muted enabled:hover:bg-hover enabled:hover:text-fg"} ${className}`}
    >
      {children}
    </button>
  );
}

/** `on`: on a selected row, where a blue dot needs an edge. */
const Dot = ({ color, on }: { color?: string; on?: boolean }) => (color ? <span className={`inline-block size-2 shrink-0 rounded-full ${on ? "ring-1 ring-white/90" : ""}`} style={{ background: color }} /> : null);

/** The work as a Finder window: folders to walk through, with a preview next to them. */
export function Finder({ win }: { win: Win }) {
  const view = useSettings((s) => s.finderView);
  const spotFor = (payload?: string): Spot => {
    if (payload === "trash") return { place: "trash", picked: null, inside: false };
    const folder = getFile(payload);
    return folder?.type === "folder" ? { place: "projects", picked: folder.id, inside: view !== "columns" } : { place: "projects", picked: folders[0].id, inside: false };
  };
  const [trail, setTrail] = useState(() => ({ spots: [spotFor(win.payload)], at: 0 }));
  /** What is selected inside the folder. */
  const [sub, setSub] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState<{ x: number; y: number; item: FileItem } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);

  const spot = trail.spots[trail.at];
  const replace = (next: Partial<Spot>) => setTrail((t) => ({ ...t, spots: t.spots.map((s, i) => (i === t.at ? { ...s, ...next } : s)) }));
  const go = (next: Spot) => {
    setTrail((t) => ({ spots: [...t.spots.slice(0, t.at + 1), next], at: t.at + 1 }));
    setSub(null);
    setQ("");
  };
  const step = (by: number) => {
    setTrail((t) => ({ ...t, at: t.at + by }));
    setSub(null);
    setQ("");
  };

  // Opened again with a folder, from the desktop for example: go there.
  const [seenNonce, setSeenNonce] = useState(win.nonce);
  if (seenNonce !== win.nonce) {
    setSeenNonce(win.nonce);
    if (win.payload) go(spotFor(win.payload));
  }

  // The arrow keys work from the start, as they do in a new Finder window.
  useEffect(() => area.current?.focus({ preventScroll: true }), []);

  useSettings((s) => s.trash); // What itemsAt("trash") reads: draw again when it changes.
  const items = itemsAt(spot.place, q);
  const inTrash = spot.place === "trash" && !q;
  const picked = items.find((f) => f.id === spot.picked);
  const files = picked ? filesIn(picked.id) : [];
  const inside = spot.inside && files.length > 0;
  const chosen = inside ? files.find((f) => f.id === sub) : undefined;
  const target = chosen ?? (inside && view !== "columns" ? undefined : picked);
  // Inside a folder, the icon and list views show only what is in it.
  const shown = inside ? files : items;
  const selectedId = inside ? chosen?.id : picked?.id;

  const domId = (id: string) => `${win.id}-${id}`.replace(/\s/g, "_");
  const nodeOf = (id: string) => root.current?.querySelector<HTMLElement>(`[data-file="${CSS.escape(id)}"]`);
  const middleOf = (id: string) => {
    const r = nodeOf(id)?.getBoundingClientRect();
    return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  function select(f: FileItem, within: boolean) {
    setSub(within ? f.id : null);
    replace(within ? { inside: true } : { picked: f.id, inside: false });
    useQuickLook.getState().follow(f.id, middleOf(f.id));
  }

  function open(f: FileItem) {
    if (f.type !== "folder") openFile(f);
    else if (view === "columns") openProject(f.project!.slug);
    else {
      useQuickLook.getState().close();
      go({ place: spot.place, picked: f.id, inside: true });
    }
  }

  const leave = () => {
    if (inside && view !== "columns") go({ ...spot, inside: false });
  };
  const look = (f: FileItem) => toggleQuickLook(f.id, middleOf(f.id));

  function onKey(e: KeyboardEvent) {
    if (e.ctrlKey && e.key.startsWith("Arrow")) return; // Mission Control
    const move = (by: number) => {
      const i = shown.findIndex((f) => f.id === selectedId);
      const f = shown[i < 0 ? 0 : Math.max(0, Math.min(shown.length - 1, i + by))];
      if (!f) return;
      select(f, inside);
      requestAnimationFrame(() => reveal(nodeOf(f.id)));
    };
    const perRow = () => {
      const tops = shown.map((f) => nodeOf(f.id)?.offsetTop);
      return Math.max(1, tops.filter((t) => t === tops[0]).length);
    };
    const icons = view === "icons";
    const keys: Record<string, (() => void) | false | undefined> = {
      ArrowDown: () => move(icons ? perRow() : 1),
      ArrowUp: e.metaKey ? leave : () => move(icons ? -perRow() : -1),
      ArrowRight: icons ? () => move(1) : view === "columns" && !inside && files.length > 0 && (() => select(files[0], true)),
      ArrowLeft: icons ? () => move(-1) : view === "columns" && inside && (() => select(picked!, false)),
      Enter: target && (() => open(target)),
      " ": target && (() => look(target)),
      Backspace: leave,
      i: (e.metaKey || e.ctrlKey) && target && (() => getInfo(target)),
    };
    const run = keys[e.key];
    if (!run) return;
    e.preventDefault();
    run();
  }

  /** What a file has in common in every view. */
  const fileProps = (f: FileItem, within: boolean) => ({
    "data-file": f.id,
    role: "option",
    id: domId(f.id),
    "aria-selected": f.id === (within ? chosen?.id : picked?.id),
    onClick: (e: MouseEvent) => {
      select(f, within);
      // A finger doesn't double-click.
      if ((e.nativeEvent as PointerEvent).pointerType === "touch" && view !== "columns") open(f);
    },
    onDoubleClick: () => open(f),
    onContextMenu: (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      select(f, within);
      setMenu({ x: e.clientX, y: e.clientY, item: f });
    },
  });

  const menuItems: MenuItem[] = menu
    ? [
        { label: t("Open", "Buka"), onClick: () => open(menu.item) },
        ...(menu.item.type === "folder" && view !== "columns" ? [{ label: t("Open Case Study", "Buka Studi Kasus"), onClick: () => openProject(menu.item.project!.slug) }] : []),
        ...(menu.item.href ? [{ label: t("Open in Browser", "Buka di Browser"), onClick: () => openUrl(menu.item.href!) }] : []),
        "sep",
        { label: t("Get Info", "Lihat Info"), onClick: () => getInfo(menu.item) },
        { label: "Quick Look", onClick: () => look(menu.item) },
        ...(inTrash && !inside ? (["sep", { label: t("Put Back", "Kembalikan"), onClick: () => putBack([menu.item.id]) }, { label: t("Empty Trash…", "Kosongkan Sampah…"), onClick: emptyTrash }] as MenuItem[]) : []),
      ]
    : [];

  const column = (list: FileItem[], within: boolean, label: string) => {
    const active = within === inside;
    return (
      <div data-files role="group" aria-label={label} className="os-scroll w-[206px] shrink-0 @max-4xl:w-[168px] border-r border-line p-1.5">
        {list.map((f) => {
          const on = f.id === (within ? chosen?.id : picked?.id);
          return (
            <div
              key={f.id}
              {...fileProps(f, within)}
              className={`flex h-[26px] items-center gap-2 rounded-lg px-2 text-[13px] pointer-coarse:h-9 ${on ? (active ? "bg-accent text-accent-ink" : "bg-black/[.09] text-fg dark:bg-white/[.13]") : "text-fg"}`}
            >
              <FileIcon item={f} size={18} />
              <span className="min-w-0 flex-1 truncate">{f.name}</span>
              <Dot color={tagOf(f)} on={on && active} />
              {f.type === "folder" && <I.chevronRight size={12} strokeWidth={2.4} className={on && active ? "" : "text-faint"} />}
            </div>
          );
        })}
      </div>
    );
  };

  const title = q ? t("Search", "Cari") : inside && view !== "columns" ? picked!.name : placeName(spot.place);
  const path = [profile.osName, q ? t("Search", "Cari") : (placeLabel(spot.place) ?? t("Projects", "Proyek")), ...(picked && (inside || view === "columns") ? [picked.name] : []), ...(chosen ? [chosen.name] : [])];
  const place = (id: string) => ({ active: !q && spot.place === id, onClick: () => go({ place: id, picked: itemsAt(id, "")[0]?.id ?? null, inside: false }) });
  const listCols = "grid-cols-[minmax(0,1fr)_130px_140px_56px] @max-xl:grid-cols-[minmax(0,1fr)_120px]";

  return (
    <div ref={root} className="@container flex h-full">
      <Sidebar className="max-w-[176px] pt-0! @max-2xl:hidden">
        <div data-titlebar className="-mx-2 -mb-4 h-11 shrink-0" />
        <SidebarSection title={t("Favorites", "Favorit")}>
          <SidebarItem {...place("projects")} icon={<I.folder size={15} />} label={t("Projects", "Proyek")} />
          <SidebarItem {...place("documents")} icon={<I.file size={15} />} label={t("Documents", "Dokumen")} />
        </SidebarSection>
        <SidebarSection title={t("Locations", "Lokasi")}>
          <SidebarItem icon={<I.github size={15} />} label="GitHub" onClick={() => openUrl(github.url, "GitHub")} />
          <SidebarItem icon={<I.globe size={15} />} label={t("Work on the web", "Portofolio di web")} onClick={() => openUrl("/work")} />
        </SidebarSection>
        <SidebarSection title={t("Tags", "Tag")}>
          {statuses.map((s) => (
            <SidebarItem
              key={s}
              {...place(`tag:${s}`)}
              icon={
                <span className="grid size-[15px] place-items-center">
                  <span className="size-[10px] rounded-full" style={{ background: STATUS_COLOR[s] }} />
                </span>
              }
              label={statusLabel(s)}
            />
          ))}
        </SidebarSection>
      </Sidebar>

      <div className="flex min-w-0 flex-1 flex-col">
        <div data-titlebar className="flex h-13 shrink-0 items-center gap-2 px-3 @max-2xl:pl-23 @max-2xl:pointer-coarse:pl-28">
          <div className="capsule flex shrink-0">
            <ToolButton label={t("Back", "Kembali")} className="w-7" disabled={trail.at === 0} onClick={() => step(-1)}>
              <I.chevronLeft size={18} />
            </ToolButton>
            <ToolButton label={t("Forward", "Maju")} className="w-7" disabled={trail.at === trail.spots.length - 1} onClick={() => step(1)}>
              <I.chevronRight size={18} />
            </ToolButton>
          </div>
          <div className="min-w-0 flex-1 truncate pl-1 text-[15px] font-bold text-fg">{title}</div>
          <div className="capsule flex shrink-0" role="group" aria-label={t("View", "Tampilan")}>
            {VIEWS.map((v) => (
              <ToolButton key={v.id} label={v.label} active={view === v.id} onClick={() => useSettings.getState().update({ finderView: v.id })}>
                {v.icon}
              </ToolButton>
            ))}
          </div>
          <div className="capsule flex shrink-0 @max-xl:hidden">
            <ToolButton label={t("Quick Look (Space)", "Quick Look (Spasi)")} disabled={!target} onClick={() => target && look(target)}>
              <I.eye size={16} />
            </ToolButton>
            <ToolButton label={t("Get Info", "Lihat Info")} disabled={!target} onClick={() => target && getInfo(target)}>
              <I.info size={16} />
            </ToolButton>
          </div>
          <label className="capsule flex h-7 w-36 min-w-20 items-center gap-1.5 px-2.5 text-muted focus-within:outline-2 focus-within:outline-accent">
            <I.search size={13} className="shrink-0" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setSub(null);
                replace({ inside: false, picked: itemsAt(spot.place, e.target.value)[0]?.id ?? null });
              }}
              placeholder={t("Search", "Cari")}
              aria-label={t("Search files", "Cari file")}
              className="w-full min-w-0 bg-transparent text-[12.5px] text-fg outline-none placeholder:text-faint"
            />
          </label>
        </div>

        {inTrash && items.length > 0 && (
          <div className="flex h-9 shrink-0 items-center gap-2 border-t border-line px-3">
            <span className="min-w-0 flex-1 truncate text-[12px] text-muted">{t("Taken off the desktop. The originals are still in Projects, Documents and Launchpad.", "Sudah dihapus dari desktop. Aslinya masih ada di Proyek, Dokumen, dan Launchpad.")}</span>
            <button disabled={!picked} onClick={() => picked && putBack([picked.id])} className="capsule shrink-0 px-3 py-0.5 text-[12px] font-medium text-fg enabled:hover:bg-hover disabled:text-faint">
              {t("Put Back", "Kembalikan")}
            </button>
            <button onClick={emptyTrash} className="capsule shrink-0 px-3 py-0.5 text-[12px] font-medium text-fg hover:bg-hover">
              {t("Empty", "Kosongkan")}
            </button>
          </div>
        )}

        <div className="flex min-h-0 flex-1 overflow-x-auto border-t border-line">
          <div
            ref={area}
            role="listbox"
            aria-label={title}
            aria-activedescendant={selectedId && domId(selectedId)}
            tabIndex={0}
            onKeyDown={onKey}
            className={`flex min-h-0 outline-none ${view === "columns" ? "shrink-0" : "min-w-0 flex-1"}`}
          >
            {view === "columns" && items.length > 0 && (
              <>
                {column(items, false, title)}
                {files.length > 0 && column(files, true, picked!.name)}
              </>
            )}

            {view === "icons" && (
              <div data-files className="os-scroll grid min-w-0 flex-1 grid-cols-[repeat(auto-fill,minmax(124px,1fr))] content-start gap-x-2 gap-y-4 p-5">
                {shown.map((f) => {
                  const on = f.id === selectedId;
                  return (
                    <div key={f.id} {...fileProps(f, inside)} className="flex flex-col items-center gap-1 text-center">
                      <span className={`rounded-lg p-2 ${on ? "bg-black/[.08] dark:bg-white/[.12]" : ""}`}>
                        <FileIcon item={f} size={80} />
                      </span>
                      <span className={`line-clamp-2 max-w-full rounded-[4px] px-1.5 text-[12.5px] leading-[1.4] [overflow-wrap:anywhere] ${on ? "bg-accent text-accent-ink" : "text-fg"}`}>
                        <Dot color={tagOf(f)} on={on} /> {f.name}
                      </span>
                      {f.type === "folder" && <span className="text-[11px] text-muted">{t(`${filesIn(f.id).length} items`, `${filesIn(f.id).length} item`)}</span>}
                    </div>
                  );
                })}
              </div>
            )}

            {view === "list" && (
              <div data-files className="os-scroll min-w-0 flex-1 px-2.5 pb-2 text-[12.5px]">
                <div className={`sticky top-0 z-10 grid ${listCols} border-b border-line bg-win px-2 py-1.5 text-[11.5px] font-medium text-muted`} aria-hidden>
                  <span>{t("Name", "Nama")}</span>
                  <span>Status</span>
                  <span className="@max-xl:hidden">{t("Kind", "Jenis")}</span>
                  <span className="@max-xl:hidden">{t("Year", "Tahun")}</span>
                </div>
                {shown.map((f, i) => {
                  const on = f.id === selectedId;
                  const soft = on ? "" : "text-muted";
                  return (
                    <div
                      key={f.id}
                      {...fileProps(f, inside)}
                      className={`grid h-7 ${listCols} items-center rounded-lg px-2 ${on ? "bg-accent text-accent-ink" : i % 2 ? "bg-black/[.035] text-fg dark:bg-white/[.04]" : "text-fg"}`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <FileIcon item={f} size={18} />
                        <span className="truncate">{f.name}</span>
                      </span>
                      <span className={`flex items-center gap-1.5 ${soft}`}>
                        <Dot color={f.project && STATUS_COLOR[f.project.status]} on={on} />
                        {f.project ? statusLabel(f.project.status) : "--"}
                      </span>
                      <span className={`truncate @max-xl:hidden ${soft}`}>{f.kind}</span>
                      <span className={`tabular-nums @max-xl:hidden ${soft}`}>{f.project?.year ?? f.article?.date.slice(0, 4) ?? "--"}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {view === "columns" && target && (
            <div key={target.id} className="os-scroll min-w-[240px] flex-1">
              <PreviewPane item={target} />
            </div>
          )}
          {!items.length &&
            (inTrash ? (
              <div className="flex-1 self-center p-6 text-center text-[13px] text-muted">
                <div className="mx-auto mb-3 size-20 opacity-70">
                  <TrashGlyph />
                </div>
                The Trash is empty.
                <br />
                Drag something from the desktop onto it.
              </div>
            ) : (
              <p className="flex-1 self-center p-6 text-center text-[13px] text-muted">Nothing matches “{q}”.</p>
            ))}
        </div>

        <div className="flex h-6 shrink-0 items-center gap-2 border-t border-line px-3 text-[11px] text-muted">
          <div className="flex min-w-0 flex-1 items-center gap-1">
            {path.map((name, i) => (
              <span key={i} className="flex min-w-0 items-center gap-1">
                {i > 0 && <I.chevronRight size={9} strokeWidth={2.6} className="shrink-0 text-faint" />}
                <span className="truncate">{name}</span>
              </span>
            ))}
          </div>
          <span className="shrink-0 tabular-nums">
            {getLang() === "id" ? `${shown.length} item` : `${shown.length} ${shown.length === 1 ? "item" : "items"}`}
          </span>
        </div>
      </div>

      {/* Outside the window, which would cut it off. */}
      {createPortal(<ContextMenu at={menu} items={menuItems} onClose={() => setMenu(null)} />, document.querySelector(".os-root") ?? document.body)}
    </div>
  );
}
