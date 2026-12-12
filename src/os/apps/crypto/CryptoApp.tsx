"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { getProject } from "@/content/projects";
import { openProject } from "../../finder/files";
import { I } from "../../icons";
import { Btn, Segmented, Sidebar, SidebarItem, SidebarSection } from "../../ui";
import { openUrl } from "../browser/store";
import { BLOCK, CipherError, ROUNDS, aesDecrypt, aesEncrypt, caesar, letter, lettersOf, resultOf, tryEveryShift, vigenere, type AesResult, type Block, type Mode, type Step } from "./ciphers";

type Algo = "caesar" | "vigenere" | "aes";

const ALGOS: { id: Algo; name: string; short: string; about: string }[] = [
  { id: "caesar", name: "Caesar", short: "Caesar", about: "Every letter moves the same number of places along the alphabet. Over 2,000 years old, and broken in a blink." },
  { id: "vigenere", name: "Vigenère", short: "Vigenère", about: "A keyword gives each letter its own shift, so the same letter comes out differently. Trying 25 shifts no longer works." },
  { id: "aes", name: "AES-256", short: "AES-256", about: "The standard that protects real data today. It mixes whole blocks of 16 bytes, with a 256-bit key made from your password." },
];

const SAMPLE = "Meet me at the station at noon";
const MAX_TEXT = 2000;
/** Letters and blocks drawn in the step-by-step part. The result always covers the whole text. */
const MAX_CELLS = 120;
const MAX_BLOCKS = 6;

/* ───────────────────────── Small parts ───────────────────────── */

function Card({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-win-2/60 p-4">
      <div className="mb-2 flex min-h-7 items-center justify-between gap-2">
        <h3 className="text-[12.5px] font-semibold text-fg">{title}</h3>
        {actions}
      </div>
      {children}
    </section>
  );
}

function IconBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button aria-label={label} title={label} onClick={onClick} disabled={disabled} className="grid size-7 place-items-center rounded-full text-muted enabled:hover:bg-hover enabled:hover:text-fg disabled:opacity-35">
      {children}
    </button>
  );
}

function ResultCard({ title, value, filename, empty }: { title: string; value: string; filename: string; empty: ReactNode }) {
  const [copied, setCopied] = useState("");
  const copy = () =>
    navigator.clipboard.writeText(value).then(
      () => setCopied(value),
      () => setCopied(""),
    );
  const save = () => {
    const url = URL.createObjectURL(new Blob([value], { type: "text/plain" }));
    Object.assign(document.createElement("a"), { href: url, download: filename }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const done = !!value && copied === value;
  return (
    <Card
      title={title}
      actions={
        <span className="flex items-center">
          <span role="status" className="mr-1 text-[11.5px] text-muted">
            {done ? "Copied" : ""}
          </span>
          <IconBtn label="Copy result" onClick={copy} disabled={!value}>
            {done ? <I.check size={15} /> : <I.copy size={15} />}
          </IconBtn>
          <IconBtn label="Download result" onClick={save} disabled={!value}>
            <I.download size={15} />
          </IconBtn>
        </span>
      }
    >
      <output className="selectable os-scroll block h-24 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-fg [overflow-wrap:anywhere]">{value || <span className="font-sans text-muted">{empty}</span>}</output>
    </Card>
  );
}

function TextCard({ title, value, onChange, placeholder }: { title: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <Card title={title} actions={<span className={`text-[11.5px] tabular-nums ${value.length >= MAX_TEXT ? "text-[#ff453a]" : "text-faint"}`}>{value.length >= MAX_TEXT ? `${MAX_TEXT} characters is the limit` : value.length}</span>}>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={MAX_TEXT}
        placeholder={placeholder}
        aria-label={title}
        spellCheck={false}
        className="os-scroll block h-24 w-full resize-none bg-transparent font-mono text-[13px] leading-relaxed text-fg outline-none placeholder:font-sans placeholder:text-faint max-md:text-[16px]"
      />
    </Card>
  );
}

/* ───────────────────────── Letter by letter ───────────────────────── */

/** The alphabet above the alphabet it turns into, with the letter at hand lit up. */
function Alphabets({ step, shift, mode }: { step: Step; shift: number; mode: Mode }) {
  // Always written as encrypting does it: plain on top, secret below. Decrypting reads it upwards.
  const lit = step.shift === null ? -1 : mode === "encrypt" ? step.from : step.to;
  const row = (offset: number, label: string) => (
    <div className="flex items-center gap-2">
      <span className="w-11 shrink-0 text-[11px] text-muted">{label}</span>
      <div className="grid min-w-0 flex-1 grid-cols-[repeat(26,minmax(0,1fr))] text-center font-mono text-[12px] max-md:text-[9.5px]">
        {Array.from({ length: 26 }, (_, n) => (
          <span key={n} className={`rounded-[4px] py-0.5 ${n === lit ? "bg-accent font-bold text-accent-ink" : "text-fg/75"}`}>
            {letter(n + offset)}
          </span>
        ))}
      </div>
    </div>
  );
  return (
    <div className="space-y-1" aria-hidden>
      {row(0, "Plain")}
      {row(shift, "Secret")}
    </div>
  );
}

function explain(s: Step, mode: Mode): string {
  if (s.shift === null) return s.char.trim() ? `“${s.char}” is not a letter, so it stays as it is.` : "A space is not a letter, so it stays as it is.";
  const sum = mode === "encrypt" ? s.from + s.shift : s.from - s.shift;
  const wraps = sum > 25 ? `, past Z, so minus 26: ${s.to}` : sum < 0 ? `, before A, so plus 26: ${s.to}` : "";
  const key = s.key ? ` Keyword letter ${s.key} means ${s.shift}.` : "";
  return `${s.char.toUpperCase()} is number ${s.from}, counting from 0.${key} ${s.from} ${mode === "encrypt" ? "+" : "−"} ${s.shift} = ${sum}${wraps}. That is ${s.out.toUpperCase()}.`;
}

function Letters({ steps, mode, keyed }: { steps: Step[]; mode: Mode; keyed: boolean }) {
  const [picked, setPicked] = useState(0);
  const [playing, setPlaying] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const cells = steps.slice(0, MAX_CELLS);
  const at = Math.min(picked, Math.max(0, cells.length - 1));
  const atEnd = at >= cells.length - 1;
  const step: Step | undefined = cells[at];
  const running = playing && !atEnd;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setPicked(at + 1), 650);
    return () => clearTimeout(t);
  }, [running, at]);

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
    row.current?.querySelectorAll<HTMLElement>("button")[to]?.focus();
  };

  if (!step) return null;
  return (
    <Card
      title="Step by step"
      actions={
        <span className="flex items-center">
          <IconBtn label="Previous letter" onClick={() => pick(at - 1)} disabled={at === 0}>
            <I.chevronLeft size={16} />
          </IconBtn>
          <IconBtn
            label={running ? "Pause" : "Play"}
            onClick={() => {
              if (atEnd) setPicked(0);
              setPlaying(!running);
            }}
          >
            {running ? <I.pause size={14} /> : <I.play size={14} />}
          </IconBtn>
          <IconBtn label="Next letter" onClick={() => pick(at + 1)} disabled={atEnd}>
            <I.chevronRight size={16} />
          </IconBtn>
        </span>
      }
    >
      <div ref={row} role="group" aria-label="Letters" onKeyDown={onKey} className="os-scroll mb-3 flex max-h-44 flex-wrap gap-1 p-0.5">
        {cells.map((s, i) => (
          <button
            key={i}
            tabIndex={i === at ? 0 : -1}
            aria-label={s.shift === null ? `${s.char.trim() || "space"}, unchanged` : `${s.char} becomes ${s.out}`}
            aria-pressed={i === at}
            onClick={() => pick(i)}
            className={`flex w-[26px] flex-col items-center rounded-lg py-1 font-mono text-[13px] leading-[1.35] transition-colors ${i === at ? "bg-accent text-accent-ink" : s.shift === null ? "text-faint" : "bg-win text-fg shadow-[0_0_0_.5px_var(--line-strong)] hover:bg-hover"}`}
          >
            <span>{s.char.trim() || "·"}</span>
            {keyed && <span className={`text-[10px] ${i === at ? "opacity-80" : "text-accent"}`}>{s.key ?? "·"}</span>}
            <span className="font-bold">{s.out.trim() || "·"}</span>
          </button>
        ))}
      </div>
      {steps.length > MAX_CELLS && <p className="-mt-1 mb-3 text-[11.5px] text-muted">Showing the first {MAX_CELLS} characters. The result covers all of them.</p>}
      <Alphabets step={step} mode={mode} shift={step.shift ?? cells.find((s) => s.shift !== null)?.shift ?? 0} />
      <p className="mt-3 min-h-10 text-[12.5px] leading-relaxed text-fg/85" aria-live={running ? "off" : "polite"}>
        {explain(step, mode)}
      </p>
    </Card>
  );
}

/** Why Caesar is no protection: there are only 25 keys, so just try them all. */
function BreakIt({ secret, onPick }: { secret: string; onPick: (shift: number) => void }) {
  const [open, setOpen] = useState(false);
  const { tries, best } = tryEveryShift(secret);
  return (
    <Card
      title="Break it without the key"
      actions={
        <Btn onClick={() => setOpen(!open)} className="py-1! text-[12px]!">
          {open ? "Hide" : "Try all 25 shifts"}
        </Btn>
      }
    >
      <p className="text-[12.5px] leading-relaxed text-muted">
        {!open
          ? "There are only 25 possible keys. Anyone can try them all and read the one that makes sense."
          : best
            ? `Shift ${best} has the letters that look most like English. Counting letters is enough to guess the key.`
            : "One of these is the message. With a longer text, counting letters would point it out."}
      </p>
      {open && (
        <div className="os-scroll mt-3 max-h-56 rounded-xl bg-win p-1 shadow-[0_0_0_.5px_var(--line-strong)]">
          {tries.map((t) => (
            <button
              key={t.shift}
              onClick={() => onPick(t.shift)}
              title={`Use shift ${t.shift}`}
              className={`flex w-full items-baseline gap-3 rounded-lg px-2.5 py-1 text-left font-mono text-[12.5px] ${t.shift === best ? "bg-accent text-accent-ink" : "text-fg/80 hover:bg-hover"}`}
            >
              <span className="w-5 shrink-0 text-right tabular-nums opacity-60">{t.shift}</span>
              <span className="truncate">{t.text}</span>
            </button>
          ))}
        </div>
      )}
    </Card>
  );
}

function Classic({ algo, message, onMessage, mode, onMode }: PaneProps & { algo: "caesar" | "vigenere" }) {
  const [text, setText] = useState(message);
  const [shift, setShift] = useState(3);
  const [word, setWord] = useState("JAKARTA");
  const run = (t: string, m: Mode) => (algo === "caesar" ? caesar(t, shift, m) : vigenere(t, word, m));

  // Turning round: what came out is what goes in, so you can see it come back.
  const [seenMode, setSeenMode] = useState(mode);
  if (seenMode !== mode) {
    setSeenMode(mode);
    setText(resultOf(run(text, seenMode)));
  }

  const steps = run(text, mode);
  const result = resultOf(steps);
  const noKey = algo === "vigenere" && !lettersOf(word);
  const type = (v: string) => {
    setText(v);
    if (mode === "encrypt") onMessage(v);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-line bg-win-2/60 px-4 py-3">
        {algo === "caesar" ? (
          <>
            <label htmlFor="caesar-shift" className="text-[12.5px] font-semibold text-fg">
              Shift
            </label>
            <input id="caesar-shift" type="range" min={1} max={25} value={shift} onChange={(e) => setShift(Number(e.target.value))} className="min-w-32 flex-1 accent-[var(--accent)]" />
            <span className="w-24 text-right text-[12.5px] text-muted tabular-nums">
              {shift} · A → {letter(shift)}
            </span>
          </>
        ) : (
          <>
            <label htmlFor="vigenere-key" className="text-[12.5px] font-semibold text-fg">
              Keyword
            </label>
            <input
              id="vigenere-key"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              maxLength={40}
              spellCheck={false}
              autoComplete="off"
              className="capsule h-7 min-w-32 flex-1 px-3 font-mono text-[13px] text-fg uppercase outline-none focus:outline-2 focus:outline-accent max-md:text-[16px]"
            />
            <span className={`text-[12px] ${noKey ? "text-[#ff453a]" : "text-muted"}`}>{noKey ? "Needs at least one letter" : `${lettersOf(word).length} shifts, repeated`}</span>
          </>
        )}
      </div>
      <div className="grid gap-3 @2xl:grid-cols-2">
        <TextCard title={mode === "encrypt" ? "Message" : "Secret text"} value={text} onChange={type} placeholder="Type something…" />
        <ResultCard title={mode === "encrypt" ? "Secret text" : "Message"} value={noKey ? "" : result} filename={`${algo}-${mode}ed.txt`} empty={noKey ? "Enter a keyword first." : "It appears here as you type."} />
      </div>
      {!noKey && <Letters steps={steps} mode={mode} keyed={algo === "vigenere"} />}
      {algo === "caesar" && text.trim() && (
        <BreakIt
          secret={mode === "encrypt" ? result : text}
          onPick={(n) => {
            // The secret stays the same and is read with the key that was picked.
            if (mode === "encrypt") {
              setSeenMode("decrypt");
              setText(result);
              onMode("decrypt");
            }
            setShift(n);
          }}
        />
      )}
    </>
  );
}

/* ───────────────────────── Block by block ───────────────────────── */

const hex = (n: number) => n.toString(16).padStart(2, "0");

function ByteRow({ label, bytes, pad = 0, strong }: { label: string; bytes: Uint8Array; pad?: number; strong?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-[76px] shrink-0 text-[11px] text-muted">{label}</span>
      <span className="selectable grid min-w-0 flex-1 grid-cols-[repeat(16,minmax(0,1fr))] gap-px text-center font-mono text-[11px] max-md:grid-cols-[repeat(8,minmax(0,1fr))]">
        {[...bytes].map((b, i) => (
          <span key={i} title={i >= bytes.length - pad ? "Padding" : undefined} className={`rounded-[3px] py-[3px] ${i >= bytes.length - pad ? "bg-[#ff9f0a]/25 text-fg" : strong ? "bg-accent/15 font-semibold text-fg" : "bg-black/[.05] text-fg/85 dark:bg-white/[.08]"}`}>
            {hex(b)}
          </span>
        ))}
      </span>
    </div>
  );
}

function Blocks({ blocks, mode }: { blocks: Block[]; mode: Mode }) {
  return (
    <>
      {blocks.slice(0, MAX_BLOCKS).map((b, i) => {
        const plain = <ByteRow label={b.pad === BLOCK ? "Only padding" : "Message"} bytes={b.plain} pad={b.pad} strong={mode === "decrypt"} />;
        const mix = <ByteRow label={i ? `⊕ Block ${i}` : "⊕ IV"} bytes={b.mix} />;
        const secret = <ByteRow label="Secret" bytes={b.cipher} strong={mode === "encrypt"} />;
        const turn = <div className="pl-[84px] text-[11px] text-muted">↓ 14 rounds of AES {mode === "encrypt" ? "with the key" : "backwards, with the same key"}</div>;
        return (
          <div key={i} className="space-y-1 rounded-xl bg-win p-3 shadow-[0_0_0_.5px_var(--line-strong)]">
            <div className="text-[11.5px] font-semibold text-fg">Block {i + 1}</div>
            {mode === "encrypt" ? (
              <>
                {plain}
                {mix}
                {turn}
                {secret}
              </>
            ) : (
              <>
                {secret}
                {turn}
                {mix}
                {plain}
              </>
            )}
          </div>
        );
      })}
      {blocks.length > MAX_BLOCKS && <p className="text-[12px] text-muted">And {blocks.length - MAX_BLOCKS} more, each chained to the one before it.</p>}
    </>
  );
}

function Stage({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent text-[11px] font-bold text-accent-ink">{n}</span>
      <div className="min-w-0 flex-1 space-y-2">
        <h4 className="text-[13px] leading-5 font-semibold text-fg">{title}</h4>
        {children}
      </div>
    </li>
  );
}

function Aes({ message, onMessage, mode }: PaneProps) {
  const [text, setText] = useState(message);
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ result: AesResult; mode: Mode } | null>(null);
  const [error, setError] = useState("");
  /** Goes up with every change, so a slow run can't show up under text it doesn't belong to. */
  const turn = useRef(0);

  const [seenMode, setSeenMode] = useState(mode);
  if (seenMode !== mode) {
    setSeenMode(mode);
    setText(done ? done.result.output : mode === "encrypt" ? message : "");
    setDone(null);
    setError("");
  }

  const change = (set: () => void) => {
    turn.current++;
    set();
    setDone(null);
    setError("");
    setBusy(false);
  };

  async function run() {
    if (!text || !password || busy) return;
    const mine = ++turn.current;
    setBusy(true);
    setError("");
    try {
      const result = await (mode === "encrypt" ? aesEncrypt : aesDecrypt)(text, password);
      if (mine === turn.current) setDone({ result, mode });
    } catch (e) {
      if (mine !== turn.current) return;
      setDone(null);
      setError(e instanceof CipherError ? e.message : "This browser can't run AES here. It needs a secure (https) page.");
    }
    if (mine === turn.current) setBusy(false);
  }

  const result = done?.mode === mode ? done.result : null;
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run();
        }}
        className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-line bg-win-2/60 px-4 py-3"
      >
        <label htmlFor="aes-password" className="text-[12.5px] font-semibold text-fg">
          Password
        </label>
        <span className="capsule flex h-7 min-w-40 flex-1 items-center pr-0.5 pl-3 focus-within:outline-2 focus-within:outline-accent">
          <input
            id="aes-password"
            type={shown ? "text" : "password"}
            value={password}
            onChange={(e) => change(() => setPassword(e.target.value))}
            maxLength={100}
            placeholder="Make one up, not a real one"
            autoComplete="off"
            data-1p-ignore
            data-lpignore="true"
            className="min-w-0 flex-1 bg-transparent text-[13px] text-fg outline-none placeholder:text-faint max-md:text-[16px]"
          />
          <button type="button" aria-label="Show password" aria-pressed={shown} onClick={() => setShown(!shown)} className={`grid size-6 place-items-center rounded-full hover:bg-hover ${shown ? "text-accent" : "text-muted"}`}>
            <I.eye size={14} />
          </button>
        </span>
        <button type="submit" disabled={!text || !password || busy} className="h-7 min-w-24 rounded-full bg-accent px-4 text-[13px] font-medium text-accent-ink hover:opacity-90 disabled:opacity-40">
          {busy ? "Working…" : mode === "encrypt" ? "Encrypt" : "Decrypt"}
        </button>
      </form>
      <div className="grid gap-3 @2xl:grid-cols-2">
        <TextCard
          title={mode === "encrypt" ? "Message" : "Secret text"}
          value={text}
          onChange={(v) =>
            change(() => {
              setText(v);
              if (mode === "encrypt") onMessage(v);
            })
          }
          placeholder={mode === "encrypt" ? "Type something…" : "Paste a result from this app…"}
        />
        <ResultCard
          title={mode === "encrypt" ? "Secret text" : "Message"}
          value={result?.output ?? ""}
          filename={`aes-${mode}ed.txt`}
          empty={error ? <span className="text-[#ff453a]">{error}</span> : busy ? "Working…" : `Enter a password, then press ${mode === "encrypt" ? "Encrypt" : "Decrypt"}.`}
        />
      </div>
      {result && (
        <Card title="Step by step">
          <ol className="space-y-5">
            <Stage n={1} title="Password into key">
              <p className="text-[12.5px] leading-relaxed text-muted">
                PBKDF2 hashes the password {ROUNDS.toLocaleString("en-US")} times together with a random salt. That makes guessing passwords slow. Out come 256 bits, the real key.
              </p>
              <ByteRow label="Salt" bytes={result.salt} />
              <ByteRow label="Key" bytes={result.key.slice(0, BLOCK)} strong />
              <ByteRow label="" bytes={result.key.slice(BLOCK)} strong />
            </Stage>
            <Stage n={2} title={mode === "encrypt" ? "Message into blocks, block by block into secrets" : "Secrets back into the message"}>
              <p className="text-[12.5px] leading-relaxed text-muted">
                {mode === "encrypt"
                  ? "The text becomes bytes in blocks of 16; the last one is filled up (orange). Each block is mixed with the secret block before it, the first with a random IV. So two equal blocks come out differently."
                  : "Every block goes backwards through AES and is then unmixed with the secret block before it. The padding (orange) is thrown away."}
              </p>
              <Blocks blocks={result.blocks} mode={mode} />
            </Stage>
            <Stage n={3} title={mode === "encrypt" ? "All in one text" : "Bytes into text"}>
              <p className="text-[12.5px] leading-relaxed text-muted">
                {mode === "encrypt"
                  ? "Salt, IV and the secret blocks are joined and written as Base64. Salt and IV are no secret: without the password they are of no use. Press Encrypt again and everything comes out differently."
                  : "What is left is the message, exactly as it was typed."}
              </p>
            </Stage>
          </ol>
        </Card>
      )}
    </>
  );
}

/* ───────────────────────── The app ───────────────────────── */

interface PaneProps {
  /** The message as last typed. It comes along when you switch to another cipher. */
  message: string;
  onMessage: (v: string) => void;
  mode: Mode;
  onMode: (m: Mode) => void;
}

const project = getProject("cryptography-app")!;

export function CryptoApp() {
  const [algo, setAlgo] = useState<Algo>("caesar");
  const [mode, setMode] = useState<Mode>("encrypt");
  const [message, setMessage] = useState(SAMPLE);
  const pick = (id: Algo) => {
    if (id === algo) return;
    setAlgo(id);
    setMode("encrypt");
  };
  const about = ALGOS.find((a) => a.id === algo)!;
  const pane: PaneProps = { message, onMessage: setMessage, mode, onMode: setMode };
  const item = (id: Algo, icon: ReactNode) => <SidebarItem active={algo === id} onClick={() => pick(id)} icon={icon} label={ALGOS.find((a) => a.id === id)!.name} />;

  return (
    <div className="flex h-full">
      <Sidebar className="max-w-[184px] pt-0! max-md:hidden">
        <div data-titlebar className="-mx-2 -mb-4 h-11 shrink-0" />
        <SidebarSection title="Classical">
          {item("caesar", <I.reload size={15} />)}
          {item("vigenere", <I.tag size={15} />)}
        </SidebarSection>
        <SidebarSection title="Modern">{item("aes", <I.lock size={15} />)}</SidebarSection>
        <SidebarSection title="The project">
          <SidebarItem icon={<I.folder size={15} />} label="Case study" onClick={() => openProject(project.slug)} />
          <SidebarItem icon={<I.file size={15} />} label="Published paper" onClick={() => openUrl(project.links.paper!, "Published Paper")} />
        </SidebarSection>
        <p className="mt-auto px-2 text-[11px] leading-relaxed text-muted">Everything runs in your browser. Nothing you type is sent or saved.</p>
      </Sidebar>

      <div className="flex min-w-0 flex-1 flex-col">
        <div data-titlebar className="flex min-h-13 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 px-5 max-md:px-4 max-md:pt-3">
          <h2 className="text-[17px] font-bold text-fg max-md:hidden">{about.name}</h2>
          <div className="md:hidden">
            <Segmented size="sm" value={algo} onChange={pick} options={ALGOS.map((a) => ({ value: a.id, label: a.short }))} />
          </div>
          <Segmented
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "encrypt", label: "Encrypt" },
              { value: "decrypt", label: "Decrypt" },
            ]}
          />
        </div>
        <div className="os-scroll @container min-h-0 flex-1">
          <div className="mx-auto max-w-3xl space-y-3 px-5 pt-1 pb-6 max-md:px-4 max-md:pt-3">
            <p className="text-[13px] leading-relaxed text-muted">{about.about}</p>
            {algo === "aes" ? <Aes {...pane} /> : <Classic key={algo} algo={algo} {...pane} />}
            <p className="pt-1 text-[11.5px] leading-relaxed text-muted">
              Rebuilt for this portfolio from the student project I led in 2025. The original used CryptoJS and had an AI tutor; this version uses the browser&apos;s own Web Crypto and leaves the tutor out. It is for learning, so don&apos;t rely on it for real secrets.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
