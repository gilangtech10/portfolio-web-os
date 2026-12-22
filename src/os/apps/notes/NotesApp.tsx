"use client";

import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { profile } from "@/content/profile";
import { askFirst } from "../../Alert";
import { ContextMenu, type MenuItem } from "../../ContextMenu";
import { useMediaQuery, useNow } from "../../hooks";
import { AppIcon, I } from "../../icons";
import { useLift, type LiftAction } from "../../mobile/Lift";
import { SearchField } from "../../mobile/List";
import { SwipeRow, type SwipeAction } from "../../mobile/SwipeRow";
import { Sidebar, SidebarItem, SidebarSection } from "../../ui";
import { FormatButtons, NoteButton, NoteEditor } from "./Editor";
import { KEEP_DAYS, deleteNote, eraseNote, findNote, isOwners, newNote, notesIn, openNote, openNoteWindow, recoverNote, showFolder, togglePin, useNotes, type Folder, type Note } from "./store";
import { dayFirstLocale, locale, t } from "@/lib/i18n";

const FOLDERS: Record<Folder, { readonly name: string; icon: ReactNode }> = {
  all: { get name() { return t("All Notes", "Semua Catatan"); }, icon: <I.folder size={15} /> },
  owner: { get name() { return t(`From ${profile.firstName}`, `Dari ${profile.firstName}`); }, icon: <I.person size={15} /> },
  mine: { get name() { return t("My Notes", "Catatan Saya"); }, icon: <I.compose size={14} /> },
  deleted: { get name() { return t("Recently Deleted", "Baru Dihapus"); }, icon: <I.trash size={15} /> },
};

const DAY = 86_400_000;
const midnight = (ms: number) => new Date(ms).setHours(0, 0, 0, 0);

function groupOf(n: Note, now: number) {
  if (n.pinned) return t("Pinned", "Disematkan");
  const days = Math.round((midnight(now) - midnight(n.at)) / DAY);
  return days <= 0 ? t("Today", "Hari Ini") : days === 1 ? t("Yesterday", "Kemarin") : days <= 7 ? t("Previous 7 Days", "7 Hari Terakhir") : days <= 30 ? t("Previous 30 Days", "30 Hari Terakhir") : t("Earlier", "Sebelumnya");
}

function when(n: Note, now: number) {
  if (!n.at) return profile.firstName;
  const at = new Date(n.at);
  return midnight(n.at) === midnight(now) ? at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : at.toLocaleDateString(dayFirstLocale(), { day: "2-digit", month: "2-digit", year: "2-digit" });
}

const eraseFirst = (n: Note) =>
  askFirst({
    title: t(`Are you sure you want to delete “${n.title || "New Note"}”?`, `Yakin ingin menghapus “${n.title || "Catatan Baru"}”?`),
    body: t("This note will be deleted for good. You can't undo this.", "Catatan ini akan dihapus permanen dan tidak bisa dikembalikan."),
    confirm: t("Delete", "Hapus"),
    icon: <AppIcon app="notes" size={56} />,
    run: () => eraseNote(n.id),
  });

/** A note in the phone's list: hold it or swipe it to pin or delete it. The owner's own notes stay as they are. */
function PhoneNoteRow({ n, children }: { n: Note; children: (hold: ReturnType<typeof useLift>) => ReactNode }) {
  const mine = !isOwners(n.id);
  const pin = { label: n.pinned ? t("Unpin", "Lepas") : t("Pin", "Sematkan"), icon: <I.pushpin size={19} />, run: () => togglePin(n) };
  const recover = { label: t("Recover", "Pulihkan"), icon: <I.reply size={19} />, run: () => recoverNote(n.id) };
  const drop = { label: t("Delete", "Hapus"), icon: <I.trash size={19} />, run: () => (n.deleted ? eraseFirst(n) : deleteNote(n.id)) };
  const hold = useLift((): LiftAction[] => [
    { label: t("Open", "Buka"), icon: <I.eye size={18} />, run: () => openNoteWindow(n.id) },
    ...(mine ? [n.deleted ? recover : pin, { ...drop, danger: true }] : []),
  ]);
  if (!mine) return children(hold);
  const actions: SwipeAction[] = n.deleted
    ? [{ ...recover, color: "#0a84ff", removes: true }, { ...drop, color: "#ff3b30" }]
    : [{ ...pin, color: "#ff9f0a" }, { ...drop, color: "#ff3b30", removes: true }];
  return <SwipeRow trailing={actions}>{children(hold)}</SwipeRow>;
}

function NoteList({ notes, selected, onPick, onMenu, now, phone }: { notes: Note[]; selected?: string; onPick: (n: Note) => void; onMenu?: (at: { x: number; y: number }, n: Note) => void; now: number; phone?: boolean }) {
  const groups = [...new Set(notes.map((n) => groupOf(n, now)))];
  return groups.map((g) => (
    <section key={g} className="mb-3">
      <h3 className="px-2.5 pb-1 text-[12px] font-bold text-muted max-md:text-[17px] max-md:text-fg">{g}</h3>
      <div className="max-md:overflow-hidden max-md:rounded-[22px] max-md:bg-(--cell)">
        {notes
          .filter((n) => groupOf(n, now) === g)
          .map((n) => {
            const row = (hold?: ReturnType<typeof useLift>) => (
            <button
              key={n.id}
              aria-current={n.id === selected || undefined}
              onClick={() => onPick(n)}
              onDoubleClick={() => selected && openNoteWindow(n.id)}
              onContextMenu={(e) => {
                if (!onMenu) return;
                e.preventDefault();
                e.stopPropagation();
                onMenu({ x: e.clientX, y: e.clientY }, n);
              }}
              {...hold}
              className={`no-callout block w-full px-3 py-2 text-left max-md:border-b max-md:border-line max-md:py-2.5 max-md:last:border-0 max-md:active:bg-hover md:rounded-lg ${n.id === selected ? "bg-[#f5b700]/35" : "md:hover:bg-hover"}`}
            >
              <div className="truncate text-[13px] font-semibold text-fg max-md:text-[16px]">{n.title || t("New Note", "Catatan Baru")}</div>
              <div className="mt-0.5 flex gap-1.5 text-[12px] max-md:text-[14px]">
                <span className="shrink-0 text-fg/80">{when(n, now)}</span>
                <span className="truncate text-muted">{n.snippet || t("No additional text", "Tidak ada teks tambahan")}</span>
              </div>
            </button>
            );
            return phone ? <PhoneNoteRow key={n.id} n={n}>{row}</PhoneNoteRow> : row();
          })}
      </div>
    </section>
  ));
}

/** The tools above a note, and the note. `children`: more tools. */
function NoteView({ note, focus, children }: { note: Note; focus?: boolean; children?: ReactNode }) {
  const owners = isOwners(note.id);
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      <div data-titlebar className="flex h-13 shrink-0 items-center gap-2 px-3">
        {note.deleted ? (
          <button onClick={() => recoverNote(note.id)} className="capsule px-3 py-1 text-[12.5px] font-medium text-fg hover:bg-hover">
            Recover
          </button>
        ) : (
          <FormatButtons disabled={owners} />
        )}
        <div className="min-w-0 flex-1" />
        {children}
        {!owners && (
          <div className="capsule flex shrink-0">
            {!note.deleted && (
              <NoteButton label={note.pinned ? t("Unpin Note", "Lepas Sematan") : t("Pin Note", "Sematkan Catatan")} active={!!note.pinned} onClick={() => togglePin(note)}>
                <I.pushpin size={16} />
              </NoteButton>
            )}
            <NoteButton label={note.deleted ? t("Delete for Good", "Hapus Permanen") : t("Delete Note", "Hapus Catatan")} onClick={() => (note.deleted ? eraseFirst(note) : deleteNote(note.id))}>
              <I.trash size={16} />
            </NoteButton>
          </div>
        )}
      </div>
      <div className="os-scroll min-h-0 flex-1 px-7 pb-10 max-md:px-5">
        <p className="pt-1 pb-3 text-center text-[11.5px] text-faint">
          {owners ? t(`A note from ${profile.name} · View only`, `Catatan dari ${profile.name} · Hanya baca`) : new Date(note.at).toLocaleString(locale(), { dateStyle: "long", timeStyle: "short" })}
        </p>
        <NoteEditor key={note.id} note={note} focus={focus} />
      </div>
    </div>
  );
}

const DeletedHint = () => <p className="px-3 pb-3 text-[12px] leading-snug text-muted">Deleted notes are kept here for {KEEP_DAYS} days.</p>;

/** On a phone: the list first, and each note on a screen of its own. */
function PhoneNotes() {
  const s = useNotes();
  const [q, setQ] = useState("");
  const now = useNow(60_000)?.getTime() ?? 0;
  const bin = s.folder === "deleted";
  // A new note that was left blank has no place in the list.
  const list = notesIn(s, bin ? "deleted" : "all", q).filter((n) => n.title || n.snippet);
  const gone = notesIn(s, "deleted").length;
  return (
    <div className="h-full">
      <div className="os-scroll h-full px-4 pb-28">
        <h2 className="px-1 text-[34px] leading-tight font-bold tracking-tight text-fg">{bin ? t("Recently Deleted", "Baru Dihapus") : t("Notes", "Catatan")}</h2>
        <div className="pt-2">
          <SearchField value={q} onChange={setQ} label={t("Search notes", "Cari catatan")} />
        </div>
        {bin && <DeletedHint />}
        <NoteList phone notes={list} now={now} onPick={(n) => openNoteWindow(n.id)} />
        {!list.length && <p className="p-8 text-center text-sm text-muted">{t("No notes", "Tidak ada catatan")}</p>}
        {(gone > 0 || bin) && (
          <button onClick={() => showFolder(bin ? "all" : "deleted")} className="flex w-full items-center gap-2.5 rounded-[22px] bg-(--cell) px-4 py-3 text-[16px] text-fg active:bg-hover">
            <span className="text-[#d99a00]">{bin ? <I.folder size={19} /> : <I.trash size={19} />}</span>
            <span className="flex-1 text-left">{bin ? t("All Notes", "Semua Catatan") : t("Recently Deleted", "Baru Dihapus")}</span>
            {!bin && <span className="text-muted">{gone}</span>}
            <I.chevronRight size={16} className="text-faint" />
          </button>
        )}
      </div>
      <button
        aria-label={t("New Note", "Catatan Baru")}
        onClick={() => openNoteWindow(newNote())}
        className="capsule absolute right-5 bottom-[max(34px,calc(env(safe-area-inset-bottom)+20px))] grid size-13 place-items-center text-[#d99a00] active:opacity-60"
      >
        <I.compose size={22} />
      </button>
    </div>
  );
}

function DesktopNotes() {
  const s = useNotes();
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState<{ x: number; y: number; note: Note } | null>(null);
  const now = useNow(60_000)?.getTime() ?? 0;
  const list = notesIn(s, s.folder, q);
  const found = findNote(s, s.openId);
  const note = found && (!q || list.includes(found)) ? found : list[0];
  const write = () => {
    setQ("");
    newNote();
  };
  const count = (f: Folder) => notesIn(s, f).length;
  const folder = (f: Folder) => <SidebarItem key={f} active={s.folder === f} onClick={() => showFolder(f)} icon={FOLDERS[f].icon} label={FOLDERS[f].name} count={count(f)} />;

  const menuItems: MenuItem[] = menu ? [{ label: t("Open in New Window", "Buka di Window Baru"), onClick: () => openNoteWindow(menu.note.id) }] : [];
  if (menu?.note.deleted) menuItems.push("sep", { label: t("Recover", "Pulihkan"), onClick: () => recoverNote(menu.note.id) }, { label: t("Delete…", "Hapus…"), onClick: () => eraseFirst(menu.note) });
  else if (menu && !isOwners(menu.note.id)) menuItems.push("sep", { label: menu.note.pinned ? t("Unpin Note", "Lepas Sematan") : t("Pin Note", "Sematkan Catatan"), onClick: () => togglePin(menu.note) }, { label: t("Delete", "Hapus"), onClick: () => deleteNote(menu.note.id) });

  return (
    <div className="@container flex h-full">
      <Sidebar className="max-w-[176px] pt-0! @max-3xl:hidden">
        <div data-titlebar className="-mx-2 -mb-4 h-11 shrink-0" />
        <SidebarSection title={t("On This Device", "Di Perangkat Ini")}>
          {(["all", "owner", "mine"] as const).map(folder)}
          {(count("deleted") > 0 || s.folder === "deleted") && folder("deleted")}
        </SidebarSection>
        <p className="mt-auto px-2 text-[11px] leading-relaxed text-muted">{t("Your notes stay in this browser. Nobody else can read them.", "Catatan Anda tetap di browser ini. Tidak ada orang lain yang bisa membacanya.")}</p>
      </Sidebar>

      <div className="flex w-64 shrink-0 flex-col border-r border-line @max-2xl:w-52">
        <div data-titlebar className="flex h-13 shrink-0 items-center gap-2 px-4 @max-3xl:pl-23 @max-3xl:pointer-coarse:pl-28">
          <div className="min-w-0 flex-1">
            <div className="truncate text-[14px] leading-tight font-bold text-fg">{FOLDERS[s.folder].name}</div>
            <div className="text-[11px] text-muted">
              {list.length} {list.length === 1 ? "note" : "notes"}
            </div>
          </div>
        </div>
        <div className="os-scroll min-h-0 flex-1 px-2 pb-3">
          {s.folder === "deleted" && <DeletedHint />}
          <NoteList notes={list} now={now} selected={note?.id} onPick={(n) => openNote(n.id)} onMenu={(at, n) => setMenu({ ...at, note: n })} />
          {!list.length && <p className="p-6 text-center text-[12.5px] text-muted">{q ? t(`Nothing matches “${q}”.`, `Tidak ada yang cocok dengan “${q}”.`) : t("No notes", "Tidak ada catatan")}</p>}
        </div>
      </div>

      {note ? (
        // A new note is ready to be typed in.
        <NoteView note={note} focus={!note.title && !note.snippet}>
          <div className="capsule flex shrink-0">
            <NoteButton label={t("New Note", "Catatan Baru")} onClick={write}>
              <I.compose size={15} />
            </NoteButton>
          </div>
          <label className="capsule order-last flex h-7 w-36 min-w-16 shrink items-center gap-1.5 px-2.5 text-muted focus-within:outline-2 focus-within:outline-accent">
            <I.search size={13} className="shrink-0" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search", "Cari")} aria-label={t("Search notes", "Cari catatan")} className="w-full min-w-0 bg-transparent text-[12.5px] text-fg outline-none placeholder:text-faint" />
          </label>
        </NoteView>
      ) : (
        <div className="flex min-w-0 flex-1 flex-col">
          <div data-titlebar className="h-13 shrink-0" />
          <div className="grid flex-1 place-content-center justify-items-center gap-3 text-[13px] text-muted">
            {q ? t("No note selected", "Tidak ada catatan dipilih") : s.folder === "deleted" ? t("Nothing was deleted", "Tidak ada yang dihapus") : t("You have no notes yet", "Anda belum punya catatan")}
            {(q || s.folder !== "deleted") && (
              <button onClick={q ? () => setQ("") : write} className="capsule px-3 py-1 text-[12.5px] font-medium text-fg hover:bg-hover">
                {q ? t("Clear Search", "Hapus Pencarian") : t("New Note", "Catatan Baru")}
              </button>
            )}
          </div>
        </div>
      )}

      {createPortal(<ContextMenu at={menu} items={menuItems} onClose={() => setMenu(null)} />, document.querySelector(".os-root") ?? document.body)}
    </div>
  );
}

export function NotesApp() {
  const phone = useMediaQuery("(max-width: 767px)");
  return phone ? <PhoneNotes /> : <DesktopNotes />;
}

/** One note in its own window. */
export function NoteWindow({ id }: { id: string }) {
  const note = useNotes((s) => findNote(s, id));
  if (!note) return <p className="p-8 text-[13px] text-muted">{t("This note was deleted.", "Catatan ini sudah dihapus.")}</p>;
  return <NoteView note={note} focus={!note.title && !note.snippet} />;
}
