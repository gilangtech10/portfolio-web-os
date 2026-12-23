"use client";

import { animate, motion, useMotionValue } from "motion/react";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { I } from "../../icons";
import { haptic } from "../../mobile/gesture";
import { atbash, caesar, letter, lettersOf, railFence, railsOf, resultOf, vigenere, type Mode, type Step } from "./letters";
import { Direction, Letters, Message, Note, Panel, Result, Round, TextLine, resultButton, alphabet } from "./parts";
import { breakIt, sample, useLab } from "./tools";
import { t } from "@/lib/i18n";

const SLICE = 360 / 26;

/** The cipher wheel: the plain alphabet outside, the secret one inside. Drag it, or use the buttons. */
function Wheel({ shift, onShift, lit }: { shift: number; onShift: (n: number) => void; lit: number }) {
  const turn = useMotionValue(-shift * SLICE);
  const svg = useRef<SVGSVGElement>(null);
  const grip = useRef<{ angle: number; from: number } | null>(null);
  const last = useRef(shift);

  // To the new place by the shortest way round.
  useEffect(() => {
    if (grip.current) return;
    const now = turn.get();
    const by = ((((-shift * SLICE - now) % 360) + 540) % 360) - 180;
    const move = animate(turn, now + by, { type: "spring", stiffness: 170, damping: 22 });
    return () => move.stop();
  }, [shift, turn]);

  const angleOf = (e: PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
  };
  const end = () => {
    if (!grip.current) return;
    grip.current = null;
    animate(turn, Math.round(turn.get() / SLICE) * SLICE, { type: "spring", stiffness: 300, damping: 24 });
  };

  const ring = (r: number, size: number, inner: boolean) =>
    alphabet.map((c, n) => {
      const on = inner ? n === (lit + shift) % 26 : n === lit;
      const a = (n * SLICE * Math.PI) / 180;
      const [x, y] = [150 + r * Math.sin(a), 150 - r * Math.cos(a)];
      return (
        <g key={c} transform={`rotate(${n * SLICE} ${x} ${y})`}>
          {on && <circle cx={x} cy={y} r={size * 0.78} fill={inner ? "#fff" : "var(--accent)"} />}
          <text x={x} y={y} fontSize={size} fontWeight="700" textAnchor="middle" dominantBaseline="central" fill={on ? (inner ? "#c4441c" : "var(--accent-ink)") : inner ? "#fff" : "var(--fg)"} fontFamily="var(--font-jetbrains), monospace">
            {c}
          </text>
        </g>
      );
    });

  return (
    <svg
      ref={svg}
      viewBox="0 0 300 300"
      role="img"
      aria-label={t(`Cipher wheel: A becomes ${letter(shift)}`, `Roda sandi: A menjadi ${letter(shift)}`)}
      className="mx-auto block w-full max-w-[320px] cursor-grab touch-none select-none active:cursor-grabbing"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        turn.stop();
        grip.current = { angle: angleOf(e), from: turn.get() };
        last.current = shift;
      }}
      onPointerMove={(e) => {
        const g = grip.current;
        if (!g) return;
        const a = angleOf(e);
        // In small steps, so going past 180° doesn't jump.
        g.from += ((a - g.angle + 540) % 360) - 180;
        g.angle = a;
        turn.set(g.from);
        const next = ((Math.round(-g.from / SLICE) % 26) + 26) % 26;
        if (next !== last.current) {
          last.current = next;
          haptic(4);
          onShift(next);
        }
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <circle cx="150" cy="150" r="149" className="fill-black/[.05] dark:fill-white/10" />
      {ring(129, 17, false)}
      <motion.g style={{ rotate: turn, originX: "150px", originY: "150px", transformBox: "view-box" }}>
        <circle cx="150" cy="150" r="108" fill="url(#wheel)" />
        {ring(90, 16, true)}
      </motion.g>
      <circle cx="150" cy="150" r="66" fill="var(--cell)" />
      <path d="M150 14l7-12h-14z" fill="var(--accent)" />
      <text x="150" y="141" textAnchor="middle" fontSize="44" fontWeight="800" fill="var(--fg)">
        {shift}
      </text>
      <text x="150" y="171" textAnchor="middle" fontSize="15" fontWeight="600" fill="var(--muted)" fontFamily="var(--font-jetbrains), monospace">
        A → {letter(shift)}
      </text>
      <defs>
        <linearGradient id="wheel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f08a4b" />
          <stop offset="1" stopColor="#c4441c" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Two alphabets, one of them backwards. */
const Mirror = ({ lit }: { lit: number }) => (
  <div className="space-y-1.5 font-mono text-[15px] font-bold md:text-[17px]" aria-hidden>
    {[0, 13].map((from) => (
      <div key={from} className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-[3px] text-center">
        {alphabet.slice(from, from + 13).map((c, i) => {
          const n = from + i;
          return (
            <span key={c} className={`flex flex-col rounded-lg py-1.5 leading-tight transition-colors ${n === lit ? "bg-accent text-accent-ink" : "bg-black/[.05] text-fg dark:bg-white/10"}`}>
              <span className="opacity-60">{c}</span>
              <span>{letter(25 - n)}</span>
            </span>
          );
        })}
      </div>
    ))}
  </div>
);

/** The fence: each letter on its rail, joined in the order it is written. */
function Fence({ text, rails }: { text: string; rails: number }) {
  const chars = [...text].slice(0, 80);
  const on = railsOf(chars.length, rails);
  const [dx, dy] = [26, 38];
  const at = (i: number) => [20 + i * dx, 24 + on[i] * dy] as const;
  const colour = (rail: number) => `color-mix(in oklab, #2f8f7c ${100 - (rail / Math.max(1, rails - 1)) * 62}%, #f0b43c)`;
  return (
    <div className="no-scrollbar -mx-4 overflow-x-auto px-4" role="img" aria-label={t(`The text on ${rails} rails`, `Teks di atas ${rails} rel`)}>
      <svg width={40 + (chars.length - 1) * dx} height={48 + (rails - 1) * dy} className="block">
        {Array.from({ length: rails }, (_, r) => (
          <line key={r} x1="0" x2="100%" y1={24 + r * dy} y2={24 + r * dy} stroke="var(--line)" strokeWidth="1.5" />
        ))}
        <polyline points={chars.map((_, i) => at(i).join(",")).join(" ")} fill="none" stroke="var(--faint)" strokeWidth="1.5" strokeDasharray="3 4" />
        {chars.map((c, i) => {
          const [x, y] = at(i);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="12.5" fill={colour(on[i])} />
              <text x={x} y={y + 0.5} textAnchor="middle" dominantBaseline="central" fontSize="14" fontWeight="700" fill="#fff" fontFamily="var(--font-jetbrains), monospace">
                {c.trim() || "␣"}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const Count = ({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (n: number) => void; label: string }) => (
  <div className="flex items-center justify-center gap-4" role="group" aria-label={label}>
    <Round label={t("Less", "Kurangi")} onClick={() => (haptic(5), onChange(value - 1))} disabled={value <= min}>
      <I.minus size={18} strokeWidth={2.4} />
    </Round>
    <span className="min-w-28 text-center text-[16px] font-semibold text-fg tabular-nums">
      {label}: {value}
    </span>
    <Round label={t("More", "Tambah")} onClick={() => (haptic(5), onChange(value + 1))} disabled={value >= max}>
      <I.plus size={18} strokeWidth={2.4} />
    </Round>
  </div>
);

/** With one column, the part to play with comes before the texts. */
const FIRST = "order-first min-w-0 @3xl:order-none";

export type ClassicId = "caesar" | "atbash" | "vigenere" | "rail";

export function Classic({ id }: { id: ClassicId }) {
  const [mode, setMode] = useState<Mode>("encrypt");
  const [text, setText] = useState(() => useLab.getState().message ?? sample());
  const [shift, setShift] = useState(3);
  const [word, setWord] = useState("JAKARTA");
  const [rails, setRails] = useState(3);
  const [hand, setHand] = useState<Step>();
  const onLetter = useCallback((s: Step | undefined) => setHand(s), []);

  const noKey = id === "vigenere" && !lettersOf(word);
  const run = (input: string, m: Mode): Step[] => (id === "caesar" ? caesar(input, shift, m) : id === "atbash" ? atbash(input) : vigenere(input, word, m));
  const steps = id === "rail" ? [] : run(text, mode);
  const result = noKey ? "" : id === "rail" ? railFence(text, rails, mode) : resultOf(steps);
  const secret = id === "atbash" || mode === "encrypt" ? result : text;

  const type = (v: string) => {
    setText(v);
    if (mode === "encrypt") useLab.setState({ message: v });
  };
  // Turning round: what came out is what goes in, so it can be seen coming back.
  const turnRound = (to: Mode) => {
    if (to === mode) return;
    setText(result || text);
    setMode(to);
  };
  // The wheel shows plain letters outside, whichever way the text goes.
  const lit = hand?.shift == null ? 0 : mode === "encrypt" ? hand.from : hand.to;

  return (
    <>
      {id !== "atbash" && <Direction mode={mode} onChange={turnRound} />}
      <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <Message title={mode === "encrypt" ? t("Message", "Pesan") : t("Secret text", "Teks rahasia")} value={text} onChange={type} rows={3} />
          <Result
            title={mode === "encrypt" ? t("Secret text", "Teks rahasia") : t("Message", "Pesan")}
            value={result}
            file={`${id}.txt`}
            empty={noKey ? t("Enter a keyword first.", "Masukkan kata kunci dulu.") : t("It appears here as you type.", "Hasilnya muncul di sini saat Anda mengetik.")}
            more={
              <button onClick={() => breakIt(secret)} className={resultButton}>
                <I.sparkle size={16} /> {t("Break it", "Pecahkan")}
              </button>
            }
          />
        </div>

        {id === "caesar" && (
          <Panel className={FIRST} title={t("Shift", "Pergeseran")} side={<span className="text-[13px] text-muted">{t("Drag the wheel", "Putar rodanya")}</span>}>
            <Wheel shift={shift} onShift={setShift} lit={lit} />
            <div className="mt-4">
              <Count label={t("Shift", "Geser")} value={shift} min={0} max={25} onChange={setShift} />
            </div>
            {/* The result is further down there: a line of it, to see it change while turning. */}
            <p className="mt-3 truncate text-center font-mono text-[15px] font-medium text-accent @3xl:hidden" aria-hidden>
              {result}
            </p>
          </Panel>
        )}
        {id === "atbash" && (
          <Panel className={FIRST} title={t("The mirrored alphabet", "Alfabet terbalik")}>
            <Mirror lit={hand?.shift == null ? -1 : hand.from} />
            <p className="mt-3 text-[14px] leading-relaxed text-muted">{t("Encrypting the result again returns the original message, so the same process is used for decryption.", "Mengenkripsi hasilnya sekali lagi mengembalikan pesan asli, sehingga proses yang sama digunakan untuk dekripsi.")}</p>
          </Panel>
        )}
        {id === "vigenere" && (
          <Panel className={FIRST}>
            <TextLine label={t("Keyword", "Kata kunci")} value={word} onChange={(v) => setWord(v.toUpperCase())} max={40} mono />
            <div className="mt-3 flex flex-wrap gap-1.5" aria-hidden>
              {[...lettersOf(word)].map((c, i) => (
                <span key={i} className="flex flex-col items-center rounded-xl bg-black/[.05] px-2.5 py-1.5 font-mono text-[16px] leading-tight font-bold text-fg dark:bg-white/10">
                  {c}
                  <span className="text-[12px] font-semibold text-accent">+{c.charCodeAt(0) - 65}</span>
                </span>
              ))}
            </div>
            <div className="mt-3">
              <Note>{noKey ? t("The keyword needs at least one letter.", "Kata kunci perlu minimal satu huruf.") : t(`${lettersOf(word).length} shifts, repeated across the message. A longer keyword is more difficult to break.`, `${lettersOf(word).length} pergeseran, diulang di sepanjang pesan. Kata kunci yang lebih panjang lebih sulit dipecahkan.`)}</Note>
            </div>
          </Panel>
        )}
        {id === "rail" && (
          <Panel className={FIRST} title={t("The fence", "Pagarnya")}>
            <Fence text={mode === "encrypt" ? text : result} rails={rails} />
            <div className="mt-4">
              <Count label={t("Rails", "Rel")} value={rails} min={2} max={8} onChange={setRails} />
            </div>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">{t("The message is written along the dotted line. The encrypted text is read from the top rail to the bottom rail.", "Pesan ditulis mengikuti garis putus-putus. Teks terenkripsi dibaca dari rel paling atas ke rel paling bawah.")}</p>
          </Panel>
        )}
      </div>
      {id !== "rail" && !noKey && text && <Letters steps={steps} mode={mode} mirrored={id === "atbash"} onLetter={onLetter} />}
    </>
  );
}
