import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { seedNotes } from "@/content/notes";
import { useOS } from "../../store";
import { perLang, t } from "@/lib/i18n";

export interface Note {
  id: string;
  /** Only the tags in KEEP, see clean(). */
  html: string;
  title: string;
  snippet: string;
  /** Last changed (ms); 0 for the owner's notes. */
  at: number;
  pinned?: boolean;
  /** When it was thrown away (ms). */
  deleted?: number;
}

export type Folder = "all" | "owner" | "mine" | "deleted";

interface NotesState {
  /** The visitor's own notes, kept on this device. */
  mine: Note[];
  folder: Folder;
  openId: string;
}

const DAY = 86_400_000;
export const KEEP_DAYS = 30;

const ownerNotes: Note[] = perLang(() => seedNotes.map((n) => ({ ...n, at: 0, pinned: true })));
export const isOwners = (id: string) => ownerNotes.some((n) => n.id === id);

export const useNotes = create<NotesState>()(
  persist((): NotesState => ({ mine: [], folder: "all", openId: ownerNotes[0].id }), {
    name: "gilang-notes",
    storage: createJSONStorage(() => localStorage),
    partialize: ({ mine }) => ({ mine }),
    // A note written before this device's notes were read stays.
    merge: (saved, now) => {
      const stored = (saved as { mine?: Note[] } | undefined)?.mine ?? [];
      const kept = stored.filter((n) => !blank(n) && !(n.deleted && Date.now() - n.deleted > KEEP_DAYS * DAY));
      return { ...now, mine: [...now.mine, ...kept.filter((n) => !now.mine.some((m) => m.id === n.id))] };
    },
    skipHydration: true,
  }),
);

const set = useNotes.setState;
function blank(n: Note) {
  return !n.title && !n.snippet;
}

if (typeof window !== "undefined") void useNotes.persist.rehydrate();

export const findNote = (s: NotesState, id: string | undefined) => ownerNotes.find((n) => n.id === id) ?? s.mine.find((n) => n.id === id);

export function notesIn(s: NotesState, folder: Folder, q = "") {
  const all = folder === "owner" ? ownerNotes : folder === "all" ? [...ownerNotes, ...s.mine] : s.mine;
  const find = q.trim().toLowerCase();
  return all
    .filter((n) => !!n.deleted === (folder === "deleted"))
    .filter((n) => !find || `${n.title} ${n.html.replace(/<[^>]+>/g, " ")}`.toLowerCase().includes(find))
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.at - a.at);
}

/** A note that was never written in doesn't stay. */
const dropBlank = (s: NotesState, except: string) => s.mine.filter((n) => n.id === except || !blank(n));

export const openNote = (id: string) => set((s) => ({ openId: id, mine: dropBlank(s, id) }));

export function showFolder(folder: Folder) {
  set((s) => ({ folder, openId: notesIn(s, folder)[0]?.id ?? "" }));
}

export function newNote() {
  const note: Note = { id: Date.now().toString(36), html: "<h1><br></h1>", title: "", snippet: "", at: Date.now() };
  set((s) => ({ folder: s.folder === "mine" ? "mine" : "all", openId: note.id, mine: [note, ...dropBlank(s, "")] }));
  return note.id;
}

const change = (id: string, patch: Partial<Note>) => set((s) => ({ mine: s.mine.map((n) => (n.id === id ? { ...n, ...patch } : n)) }));

/** Saves what is in the editor. */
export function saveNote(id: string, el: HTMLElement) {
  const lines = el.innerText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  change(id, { html: clean(el.innerHTML), title: (lines[0] ?? "").slice(0, 120), snippet: (lines[1] ?? "").slice(0, 160), at: Date.now() });
}

export const togglePin = (n: Note) => change(n.id, { pinned: !n.pinned });

/** Takes a note out of the list, opens the one next to it and closes its own window. */
function leave(id: string, next: () => void) {
  const before = useNotes.getState();
  const list = notesIn(before, before.folder);
  const i = list.findIndex((n) => n.id === id);
  next();
  if (before.openId === id) set({ openId: (list[i + 1] ?? list[i - 1])?.id ?? "" });
  useOS.getState().close(`note:${id}`);
}

export const deleteNote = (id: string) => leave(id, () => change(id, { deleted: Date.now(), pinned: false }));
export const recoverNote = (id: string) => leave(id, () => change(id, { deleted: undefined }));
export const eraseNote = (id: string) => leave(id, () => set((s) => ({ mine: s.mine.filter((n) => n.id !== id) })));

/** A note in a window of its own; on the phone, on a screen of its own. */
export const openNoteWindow = (id: string) => useOS.getState().open("note", id, findNote(useNotes.getState(), id)?.title || t("New Note", "Catatan Baru"));

/* ───────────────────────── What a note may contain ───────────────────────── */

const KEEP = new Set(["H1", "H2", "P", "DIV", "BR", "B", "STRONG", "I", "EM", "U", "S", "STRIKE", "UL", "OL", "LI"]);

/** Plain formatting only: every other tag and attribute goes. */
export function clean(html: string) {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  for (const el of [...body.querySelectorAll("*")].reverse()) {
    // Chrome makes a list inside the paragraph, which leaves empty ones around it. (An empty line has a <br>.)
    if (/^(SCRIPT|STYLE|TEMPLATE|IFRAME)$/i.test(el.tagName) || (el.tagName === "P" && !el.hasChildNodes())) el.remove();
    else if (!KEEP.has(el.tagName)) el.replaceWith(...el.childNodes);
    else {
      const todo = el.tagName === "UL" && el.classList.contains("todo");
      const done = el.tagName === "LI" && el.hasAttribute("data-done");
      for (const { name } of [...el.attributes]) el.removeAttribute(name);
      if (todo) el.className = "todo";
      if (done) el.setAttribute("data-done", "");
    }
  }
  return body.innerHTML;
}
