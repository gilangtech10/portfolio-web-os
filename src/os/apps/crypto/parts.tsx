"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { prefersLessMotion } from "../../hooks";
import { I } from "../../icons";
import { haptic } from "../../mobile/gesture";
import { letter, type Mode, type Step } from "./letters";
import type { Tool } from "./tools";
import { t } from "@/lib/i18n";

export const MAX_TEXT = 2000;

/* ───────────────────────── Surfaces ───────────────────────── */

export function Panel({ title, side, children, className = "" }: { title?: ReactNode; side?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[22px] bg-(--cell) p-4 shadow-[0_1px_3px_rgba(0,0,0,.05)] ${className}`}>
      {(title || side) && (
        <div className="mb-3 flex min-h-8 items-center justify-between gap-3">
          <h3 className="text-[15px] font-semibold text-fg">{title}</h3>
          {side}
        </div>
      )}
      {children}
    </section>
  );
}

export const Note = ({ children }: { children: ReactNode }) => <p className="text-[14px] leading-relaxed text-muted">{children}</p>;

/** The glyph of a tool on its own colours: the card in the list, and the top of its page. */
export const Glyph = ({ tool, className = "" }: { tool: Tool; className?: string }) => (
  <span aria-hidden className={`grid place-items-center font-mono font-extrabold tracking-tight text-white ${className}`} style={{ background: `linear-gradient(145deg, ${tool.colors[0]}, ${tool.colors[1]})` }}>
    {tool.glyph}
  </span>
);

const VERDICT = () => [t("Broken in seconds", "Pecah dalam detik"), t("Broken by hand or computer", "Bisa dipecahkan"), t("Weak", "Lemah"), t("Safe, with large numbers", "Aman, dengan angka besar"), t("Safe today", "Aman saat ini")];

export function ToolHead({ tool }: { tool: Tool }) {
  return (
    <header className="relative overflow-hidden rounded-[26px] p-5 text-white shadow-[0_10px_30px_rgba(0,0,0,.18)]" style={{ background: `linear-gradient(145deg, ${tool.colors[0]}, ${tool.colors[1]})` }}>
      <span aria-hidden className="absolute -right-3 -bottom-8 font-mono text-[104px] leading-none font-extrabold tracking-tighter opacity-15">
        {tool.glyph}
      </span>
      <p className="text-[13px] font-semibold opacity-80">{tool.tag}</p>
      <h2 className="text-[30px] leading-tight font-bold tracking-tight">{tool.name}</h2>
      <p className="mt-1.5 max-w-[52ch] text-[15px] leading-snug opacity-90">{tool.about}</p>
      {tool.strength !== undefined && (
        <div className="mt-3.5 flex items-center gap-2.5 text-[13px] font-semibold">
          <span className="flex gap-1" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`h-1.5 w-6 rounded-full ${i < tool.strength! ? "bg-white" : "bg-white/30"}`} />
            ))}
          </span>
          {VERDICT()[tool.strength]}
        </div>
      )}
    </header>
  );
}

/* ───────────────────────── Controls: at least 44px to the finger ───────────────────────── */

export function Round({ label, onClick, disabled, on, children }: { label: string; onClick: () => void; disabled?: boolean; on?: boolean; children: ReactNode }) {
  return (
    <button aria-label={label} title={label} aria-pressed={on} onClick={onClick} disabled={disabled} className={`grid size-11 shrink-0 place-items-center rounded-full transition active:scale-90 disabled:opacity-35 md:size-9 ${on ? "bg-accent text-accent-ink" : "bg-black/[.06] text-fg enabled:hover:bg-black/10 dark:bg-white/12 dark:enabled:hover:bg-white/20"}`}>
      {children}
    </button>
  );
}

export function Big({ children, onClick, disabled, quiet, type = "button" }: { children: ReactNode; onClick?: () => void; disabled?: boolean; quiet?: boolean; type?: "button" | "submit" }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full px-5 text-[16px] font-semibold whitespace-nowrap transition active:scale-[.98] disabled:opacity-40 md:h-10 md:text-[14px] ${quiet ? "bg-black/[.06] text-fg dark:bg-white/12" : "bg-accent text-accent-ink"}`}>
      {children}
    </button>
  );
}

export function Choice<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex rounded-full bg-black/[.06] p-1 dark:bg-white/10">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={o.value === value}
          onClick={() => (haptic(5), onChange(o.value))}
          className={`h-9 min-w-0 flex-1 truncate rounded-full px-3 text-[14.5px] font-semibold transition md:h-8 md:text-[13px] ${o.value === value ? "bg-(--cell) text-fg shadow-[0_1px_4px_rgba(0,0,0,.16)] dark:bg-white/25" : "text-muted"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const Direction = ({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) => (
  <Choice
    label={t("Direction", "Arah")}
    value={mode}
    onChange={onChange}
    options={[
      { value: "encrypt", label: t("Encrypt", "Enkripsi") },
      { value: "decrypt", label: t("Decrypt", "Dekripsi") },
    ]}
  />
);

export function TextLine({ value, onChange, label, placeholder, type = "text", mono, side, max = 100 }: { value: string; onChange: (v: string) => void; label: string; placeholder?: string; type?: "text" | "password"; mono?: boolean; side?: ReactNode; max?: number }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-muted">{label}</span>
      <span className="flex h-12 items-center rounded-2xl bg-black/[.05] pr-1.5 pl-4 focus-within:ring-2 focus-within:ring-accent md:h-11 dark:bg-white/10">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          type={type}
          placeholder={placeholder}
          maxLength={max}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          data-1p-ignore
          data-lpignore="true"
          className={`min-w-0 flex-1 bg-transparent text-[16px] text-fg outline-none placeholder:text-faint ${mono ? "font-mono" : ""}`}
        />
        {side}
      </span>
    </label>
  );
}

export function Message({ title, value, onChange, placeholder, rows = 4 }: { title: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  const full = value.length >= MAX_TEXT;
  return (
    <Panel
      title={title}
      side={
        value ? (
          <span className="flex items-center gap-2">
            <span className={`text-[13px] tabular-nums ${full ? "text-[#ff3b30]" : "text-faint"}`}>{full ? t(`${MAX_TEXT} is the limit`, `Batasnya ${MAX_TEXT}`) : value.length}</span>
            <button onClick={() => onChange("")} aria-label={t("Clear", "Hapus")} className="-my-2 -mr-2 grid size-10 place-items-center text-faint active:opacity-50">
              <span className="grid size-[19px] place-items-center rounded-full bg-faint text-(--cell)">
                <I.x size={11} strokeWidth={3.2} />
              </span>
            </button>
          </span>
        ) : undefined
      }
    >
      <textarea value={value} onChange={(e) => onChange(e.target.value)} maxLength={MAX_TEXT} rows={rows} placeholder={placeholder ?? t("Type something…", "Ketik sesuatu…")} aria-label={title} spellCheck={false} className="os-scroll block w-full resize-none bg-transparent font-mono text-[16px] leading-relaxed text-fg outline-none placeholder:font-sans placeholder:text-faint md:text-[14px]" />
    </Panel>
  );
}

/* ───────────────────────── The result ───────────────────────── */

const NOISE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@";

/** A text that settles into place from left to right when it changes. Long ones, and for who wants less motion, are there at once. */
function useSettling(value: string) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const still = value.length > 400 || prefersLessMotion();
    const start = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      const done = still ? 1 : Math.min(1, (now - start) / 420);
      const upTo = Math.floor(value.length * done);
      setShown(value.slice(0, upTo) + value.slice(upTo).replace(/\S/g, () => NOISE[Math.floor(Math.random() * NOISE.length)]));
      if (done < 1) id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [value]);
  return shown;
}

export function useCopy() {
  const [copied, setCopied] = useState("");
  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(
      () => {
        haptic();
        setCopied(text);
        setTimeout(() => setCopied(""), 1800);
      },
      () => {},
    );
  return [copied, copy] as const;
}

export function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement("a"), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** What comes out, on a dark plate in both themes. `more`: other things to do with it. */
export function Result({ title, value, empty, error, more, file }: { title: string; value: string; empty: ReactNode; error?: string; more?: ReactNode; /** Offers to save it under this name. */ file?: string }) {
  const [copied, copy] = useCopy();
  const shown = useSettling(value);
  const done = !!value && copied === value;
  const button = "flex h-11 items-center gap-2 rounded-full bg-white/12 px-4 text-[14.5px] font-semibold text-white transition active:scale-95 active:bg-white/25 md:h-9 md:text-[13px]";
  return (
    <section className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(160deg,#2f3350,#15172a)] p-4 text-white shadow-[0_10px_28px_rgba(20,22,45,.28)]">
      <h3 className="mb-2 flex min-h-8 items-center gap-2 text-[15px] font-semibold text-white/75">
        <I.lock size={14} /> {title}
      </h3>
      <output aria-live="off" className="selectable os-scroll block max-h-64 min-h-[52px] font-mono text-[17px] leading-relaxed font-medium whitespace-pre-wrap [overflow-wrap:anywhere] md:text-[15px]">
        {error ? <span className="font-sans text-[15px] text-[#ff9b8f]">{error}</span> : value ? shown : <span className="font-sans text-[15px] font-normal text-white/50">{empty}</span>}
      </output>
      {value && !error && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => copy(value)} className={button}>
            {done ? <I.check size={16} strokeWidth={2.6} /> : <I.copy size={16} />} <span role="status">{done ? t("Copied", "Tersalin") : t("Copy", "Salin")}</span>
          </button>
          {file && (
            <button onClick={() => save(new Blob([value], { type: "text/plain" }), file)} className={button}>
              <I.download size={16} /> {t("Save", "Simpan")}
            </button>
          )}
          {more}
        </div>
      )}
    </section>
  );
}

export const resultButton = "flex h-11 items-center gap-2 rounded-full bg-[#e8703a] px-4 text-[14.5px] font-semibold text-white transition active:scale-95 active:opacity-80 md:h-9 md:text-[13px]";

/* ───────────────────────── Letter by letter ───────────────────────── */

const MOST = 160;

function explain(s: Step, mode: Mode, mirrored: boolean): string {
  if (s.shift === null) return s.char.trim() ? t(`“${s.char}” is not a letter, so it stays as it is.`, `“${s.char}” bukan huruf, jadi tetap apa adanya.`) : t("A space is not a letter, so it stays as it is.", "Spasi bukan huruf, jadi tetap apa adanya.");
  const [a, b] = [s.char.toUpperCase(), s.out.toUpperCase()];
  if (mirrored) return t(`${a} is ${s.from + 1} from the front. ${b} is ${s.from + 1} from the back.`, `${a} ada di urutan ${s.from + 1} dari depan. ${b} ada di urutan ${s.from + 1} dari belakang.`);
  const sum = mode === "encrypt" ? s.from + s.shift : s.from - s.shift;
  const wraps = sum > 25 ? t(`, past Z, so minus 26 is ${s.to}`, `, melewati Z, jadi dikurangi 26 menjadi ${s.to}`) : sum < 0 ? t(`, before A, so plus 26 is ${s.to}`, `, sebelum A, jadi ditambah 26 menjadi ${s.to}`) : "";
  const key = s.key ? t(` Keyword letter ${s.key} means ${s.shift}.`, ` Huruf kunci ${s.key} berarti ${s.shift}.`) : "";
  return `${t(`${a} is number ${s.from}, counting from 0.`, `${a} adalah nomor ${s.from}, dihitung dari 0.`)}${key} ${s.from} ${mode === "encrypt" ? "+" : "−"} ${s.shift} = ${sum}${wraps}. ${t("That is", "Itu huruf")} ${b}.`;
}

/** Every letter above what it turned into. Tap one, or let it play, to read how. `onLetter`: the one at hand. */
export function Letters({ steps, mode, mirrored = false, onLetter }: { steps: Step[]; mode: Mode; mirrored?: boolean; onLetter?: (s: Step | undefined) => void }) {
  const [picked, setPicked] = useState(0);
  const [playing, setPlaying] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const cells = steps.slice(0, MOST);
  const at = Math.min(picked, Math.max(0, cells.length - 1));
  const end = at >= cells.length - 1;
  const running = playing && !end;
  const step: Step | undefined = cells[at];
  const keyed = cells.some((s) => s.key);

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setPicked(at + 1), 650);
    return () => clearTimeout(timer);
  }, [running, at]);

  // Keeps the letter at hand in the middle of the row, without moving the page.
  useEffect(() => {
    const el = row.current?.children[at] as HTMLElement | undefined;
    if (el && row.current) row.current.scrollTo({ left: el.offsetLeft - row.current.offsetLeft - row.current.clientWidth / 2 + el.offsetWidth / 2, behavior: prefersLessMotion() ? "auto" : "smooth" });
  }, [at]);
  useEffect(() => onLetter?.(playing || picked ? step : undefined), [step, playing, picked, onLetter]);

  const pick = (n: number) => {
    setPlaying(false);
    setPicked(Math.max(0, Math.min(cells.length - 1, n)));
  };
  const onKey = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const to = Math.max(0, Math.min(cells.length - 1, at + by));
    pick(to);
    (row.current?.children[to] as HTMLElement | undefined)?.focus({ preventScroll: true });
  };

  if (!step) return null;
  return (
    <Panel
      title={t("Letter by letter", "Huruf demi huruf")}
      side={
        <Round
          label={running ? t("Pause", "Jeda") : t("Play", "Putar")}
          on={running}
          onClick={() => {
            if (end) setPicked(0);
            setPlaying(!running);
          }}
        >
          {running ? <I.pause size={16} /> : <I.play size={16} />}
        </Round>
      }
    >
      <div ref={row} role="group" aria-label={t("Letters", "Huruf")} onKeyDown={onKey} className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 py-1">
        {cells.map((s, i) => (
          <button
            key={i}
            tabIndex={i === at ? 0 : -1}
            aria-label={s.shift === null ? t(`${s.char.trim() || "space"}, unchanged`, `${s.char.trim() || "spasi"}, tidak berubah`) : t(`${s.char} becomes ${s.out}`, `${s.char} menjadi ${s.out}`)}
            aria-pressed={i === at}
            onClick={() => pick(i)}
            className={`flex w-10 shrink-0 flex-col items-center gap-0.5 rounded-xl py-2 font-mono text-[17px] leading-tight transition-colors duration-200 ${i === at ? "bg-accent text-accent-ink" : s.shift === null ? "text-faint" : "bg-black/[.05] text-fg dark:bg-white/10"}`}
          >
            <span className="opacity-75">{s.char.trim() || "·"}</span>
            {keyed && <span className={`text-[12px] font-semibold ${i === at ? "" : "text-accent"}`}>{s.key ?? "·"}</span>}
            <span className="font-bold">{s.out.trim() || "·"}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 min-h-[44px] text-[15px] leading-relaxed text-fg/85 md:text-[14px]" aria-live={running ? "off" : "polite"}>
        {explain(step, mode, mirrored)}
      </p>
      {steps.length > MOST && <p className="mt-1 text-[13px] text-muted">{t(`The first ${MOST} characters. The result has them all.`, `${MOST} karakter pertama. Hasilnya mencakup semuanya.`)}</p>}
    </Panel>
  );
}

export const alphabet = Array.from({ length: 26 }, (_, n) => letter(n));
