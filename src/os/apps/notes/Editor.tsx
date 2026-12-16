"use client";

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { I } from "../../icons";
import { Drop } from "../../ui";
import { clean, isOwners, saveNote, type Note } from "./store";
import { t } from "@/lib/i18n";

/** Still the only way to format what is being typed and keep the browser's own undo. */
const exec = (command: string, value?: string) => document.execCommand(command, false, value);

/** The list item the caret is in, if it is in a list. */
const itemAtCaret = () => {
  const node = document.getSelection()?.anchorNode;
  return (node instanceof Element ? node : node?.parentElement)?.closest(".note-text li");
};

function setBlock(tag: "h1" | "h2" | "p") {
  const li = itemAtCaret();
  if (li) exec(li.parentElement!.tagName === "OL" ? "insertOrderedList" : "insertUnorderedList");
  exec("formatBlock", tag);
}

function toggleChecklist() {
  const list = itemAtCaret()?.parentElement;
  if (list?.tagName === "UL" && list.classList.contains("todo")) {
    for (const li of list.children) li.removeAttribute("data-done");
    exec("insertUnorderedList");
    return;
  }
  if (list?.tagName !== "UL") exec("insertUnorderedList");
  const made = itemAtCaret()?.parentElement;
  made?.classList.add("todo");
  // The class alone is no edit to the browser, and edits are what gets saved.
  made?.dispatchEvent(new InputEvent("input", { bubbles: true }));
}

const STYLES: { readonly label: string; className: string; run: () => void }[] = [
  { get label() { return t("Title", "Judul"); }, className: "text-[19px] font-bold", run: () => setBlock("h1") },
  { get label() { return t("Heading", "Subjudul"); }, className: "text-[15px] font-bold", run: () => setBlock("h2") },
  { get label() { return t("Body", "Isi"); }, className: "text-[13px]", run: () => setBlock("p") },
  { get label() { return t("• Bulleted List", "• Daftar Berpoin"); }, className: "text-[13px]", run: () => exec("insertUnorderedList") },
  { get label() { return t("1. Numbered List", "1. Daftar Bernomor"); }, className: "text-[13px]", run: () => exec("insertOrderedList") },
];

const MARKS = [
  { get label() { return t("Bold", "Tebal"); }, command: "bold", glyph: <b>B</b> },
  { get label() { return t("Italic", "Miring"); }, command: "italic", glyph: <i className="font-serif">I</i> },
  { get label() { return t("Underline", "Garis Bawah"); }, command: "underline", glyph: <u>U</u> },
  { get label() { return t("Strikethrough", "Coret"); }, command: "strikeThrough", glyph: <s>S</s> },
];

export function NoteButton({ label, onClick, disabled, active, children }: { label: string; onClick: () => void; disabled?: boolean; active?: boolean; children: ReactNode }) {
  return (
    <button
      aria-label={label}
      title={label}
      disabled={disabled}
      aria-pressed={active}
      // The caret stays in the note.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`grid h-7 min-w-8 shrink-0 place-items-center rounded-full px-1.5 text-[14px] disabled:opacity-30 pointer-coarse:h-9 pointer-coarse:min-w-10 ${active ? "bg-black/[.09] text-fg dark:bg-white/[.14]" : "text-muted enabled:hover:bg-hover enabled:hover:text-fg"}`}
    >
      {children}
    </button>
  );
}

/** Aa and the checklist button. They work on the note that has the caret. */
export function FormatButtons({ disabled }: { disabled: boolean }) {
  const [open, setOpen] = useState(false);
  const [marks, setMarks] = useState<string[]>([]);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const read = () => setMarks(MARKS.filter((m) => document.queryCommandState(m.command)).map((m) => m.command));
    const away = (e: Event) => !root.current?.contains(e.target as Node) && setOpen(false);
    read();
    document.addEventListener("selectionchange", read);
    window.addEventListener("pointerdown", away);
    return () => {
      document.removeEventListener("selectionchange", read);
      window.removeEventListener("pointerdown", away);
    };
  }, [open]);

  return (
    <div ref={root} className="capsule relative flex shrink-0">
      <NoteButton label="Format" disabled={disabled} active={open} onClick={() => setOpen(!open)}>
        <span className="font-medium">Aa</span>
      </NoteButton>
      <NoteButton label="Checklist" disabled={disabled} onClick={toggleChecklist}>
        <I.checklist size={17} />
      </NoteButton>
      <Drop show={open && !disabled} className="absolute top-full left-0 z-30 mt-1.5">
        <div className="glass panel w-48 p-1.5 text-fg">
          <div className="mb-1 grid grid-cols-4 gap-1 border-b border-line pb-1.5">
            {MARKS.map((m) => (
              <NoteButton
                key={m.command}
                label={m.label}
                active={marks.includes(m.command)}
                onClick={() => {
                  exec(m.command);
                  setMarks((on) => (on.includes(m.command) ? on.filter((c) => c !== m.command) : [...on, m.command]));
                }}
              >
                {m.glyph}
              </NoteButton>
            ))}
          </div>
          {STYLES.map((s) => (
            <button
              key={s.label}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                s.run();
                setOpen(false);
              }}
              className={`block w-full rounded-lg px-2.5 py-1 text-left hover:bg-accent hover:text-accent-ink ${s.className}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </Drop>
    </div>
  );
}

/** The text of one note. The browser edits it in place; it is saved shortly after each change. */
export function NoteEditor({ note, focus }: { note: Note; focus?: boolean }) {
  const text = useRef<HTMLDivElement>(null);
  const pending = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fixed = isOwners(note.id) || !!note.deleted;

  // The note can also be changed in its own window: follow that, but never under the caret.
  useLayoutEffect(() => {
    const el = text.current!;
    if (document.activeElement !== el && pending.current === undefined) el.innerHTML = clean(note.html);
  }, [note.html]);

  // Nothing that was typed gets lost when the note is put away.
  useLayoutEffect(() => {
    const el = text.current!;
    const flush = () => {
      if (pending.current === undefined) return;
      clearTimeout(pending.current);
      pending.current = undefined;
      saveNote(note.id, el);
    };
    window.addEventListener("pagehide", flush);
    el.addEventListener("blur", flush);
    return () => {
      flush();
      window.removeEventListener("pagehide", flush);
      el.removeEventListener("blur", flush);
    };
  }, [note.id]);

  useEffect(() => {
    if (focus) text.current?.focus({ preventScroll: true });
  }, [focus]);

  function changed() {
    const el = text.current!;
    // Everything deleted: start again with a title.
    if (!el.firstElementChild && !el.textContent) {
      el.innerHTML = "<h1><br></h1>";
      document.getSelection()?.collapse(el.firstChild, 0);
    }
    clearTimeout(pending.current);
    pending.current = setTimeout(() => {
      pending.current = undefined;
      saveNote(note.id, el);
    }, 300);
  }

  /** A press on the circle in front of a checklist item ticks it. */
  function tick(e: MouseEvent) {
    const li = (e.target as HTMLElement).closest<HTMLElement>("ul.todo > li");
    if (fixed || !li || e.clientX > li.getBoundingClientRect().left + 26) return;
    e.preventDefault();
    li.toggleAttribute("data-done");
    changed();
  }

  return (
    <div
      ref={text}
      contentEditable={!fixed}
      suppressContentEditableWarning
      role="textbox"
      aria-multiline
      aria-readonly={fixed}
      aria-label={note.title || t("New Note", "Catatan Baru")}
      spellCheck={false}
      className="note-text selectable min-h-[60%] outline-none"
      onMouseDown={tick}
      onFocus={() => exec("defaultParagraphSeparator", "p")}
      onInput={(e) => {
        // The next item of a checklist starts unticked.
        if ((e.nativeEvent as InputEvent).inputType === "insertParagraph") itemAtCaret()?.removeAttribute("data-done");
        changed();
      }}
      onPaste={(e) => {
        e.preventDefault();
        exec("insertText", e.clipboardData.getData("text/plain"));
      }}
      onDrop={(e) => e.preventDefault()}
    />
  );
}
