"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { I } from "../../icons";
import { ENOUGH, FREQUENCY, MAYBE, SURE, coincidence, countsOf, crack, type Guess, type Lang } from "./analysis";
import { atbash, caesar, lettersOf, railFence, resultOf, vigenere } from "./letters";
import { Choice, Message, Note, Panel, Result, alphabet } from "./parts";
import { TOOLS, useLab } from "./tools";
import { t } from "@/lib/i18n";

const NAME = { caesar: "Caesar", atbash: "Atbash", vigenere: "Vigenère", rail: "Rail Fence" } as const;
const langName = (l: Lang) => (l === "en" ? t("English", "Inggris") : t("Indonesian", "Indonesia"));

const keyText = (g: Guess) =>
  g.method === "caesar" ? t(`shift ${g.key}`, `geser ${g.key}`) : g.method === "vigenere" ? t(`keyword ${g.key}`, `kata kunci ${g.key}`) : g.method === "rail" ? t(`${g.key} rails`, `${g.key} rel`) : t("no key", "tanpa kunci");

/** Secrets to try it on, one per method, in the language of the page. */
const examples = () => {
  const text = t(
    "The meeting has been moved to the old harbour at midnight. Bring the documents and make sure that nobody follows you on the way there.",
    "Pertemuan dipindahkan ke pelabuhan lama pada tengah malam. Bawa semua dokumen dan pastikan tidak ada orang yang mengikuti kamu di jalan.",
  );
  return [
    { name: NAME.caesar, secret: resultOf(caesar(text, 11, "encrypt")) },
    { name: NAME.vigenere, secret: resultOf(vigenere(text, "KOPI", "encrypt")) },
    { name: NAME.rail, secret: railFence(text, 4, "encrypt") },
    { name: NAME.atbash, secret: resultOf(atbash(text)) },
  ];
};

/* ───────────────────────── The chart ───────────────────────── */

const H = 132;

/** How often each letter is in the text (bars) next to how often it is in the language (marks). One axis, in percent. */
function Frequencies({ letters, lang }: { letters: string; lang: Lang }) {
  const [at, setAt] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const share = countsOf(letters).map((n) => (n / letters.length) * 100);
  const usual = FREQUENCY[lang];
  const top = Math.max(10, Math.ceil(Math.max(...share, ...usual) / 5) * 5);
  const y = (v: number) => H - (v / top) * H;
  const W = 100 / 26;
  const pct = (v: number) => `${v < 1 && v > 0 ? "<1" : Math.round(v)}%`;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[3px] bg-(--crypto-mark)" /> {t("This text", "Teks ini")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-[3px] w-3.5 rounded-full bg-muted" /> {t(`Usual in ${langName(lang)}`, `Umumnya di bahasa ${langName(lang)}`)}
        </span>
      </div>
      {table ? (
        <table className="w-full text-[14px] text-fg tabular-nums">
          <thead className="text-left text-[13px] text-muted">
            <tr>
              <th className="py-1 font-medium">{t("Letter", "Huruf")}</th>
              <th className="font-medium">{t("This text", "Teks ini")}</th>
              <th className="font-medium">{t("Usual", "Umumnya")}</th>
            </tr>
          </thead>
          <tbody>
            {alphabet.map((c, i) => (
              <tr key={c} className="border-t border-line">
                <th className="py-1 text-left font-mono font-semibold">{c}</th>
                <td>{pct(share[i])}</td>
                <td>{pct(usual[i])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="relative" onPointerLeave={() => setAt(null)}>
          <div className="pointer-events-none absolute inset-x-0 top-0" style={{ height: H }} aria-hidden>
            {[top, top / 2].map((v) => (
              <div key={v} className="absolute inset-x-0 border-t border-line" style={{ top: y(v) }}>
                <span className="absolute top-0.5 right-0 text-[11px] text-faint">{v}%</span>
              </div>
            ))}
          </div>
          <div className="relative flex border-b border-line-strong" style={{ height: H }} role="img" aria-label={t("Bar chart of how often each letter appears. The table has the numbers.", "Diagram batang seberapa sering setiap huruf muncul. Angkanya ada di tabel.")}>
            {alphabet.map((c, i) => (
              // The whole column answers, not only the bar.
              <div key={c} onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)} className={`relative h-full flex-1 ${at === i ? "bg-black/[.05] dark:bg-white/10" : ""}`}>
                <span className="absolute inset-x-px bottom-0 rounded-t-[4px] bg-(--crypto-mark) transition-[height] duration-300" style={{ height: H - y(share[i]) }} />
                <span className="absolute inset-x-0 h-[3px] rounded-full bg-muted shadow-[0_0_0_1.5px_var(--cell)]" style={{ top: Math.min(H - 3, y(usual[i]) - 1.5) }} />
              </div>
            ))}
          </div>
          <div className="flex font-mono text-[10.5px] text-muted md:text-[12px]" aria-hidden>
            {alphabet.map((c, i) => (
              <span key={c} className={`flex-1 pt-1 text-center ${at === i ? "font-bold text-fg" : ""}`}>
                {c}
              </span>
            ))}
          </div>
          {at !== null && (
            <div className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-xl bg-[#1d1d1f] px-3 py-2 text-[13px] whitespace-nowrap text-white shadow-lg" style={{ left: `clamp(70px, ${(at + 0.5) * W}%, calc(100% - 70px))` }}>
              <b className="font-mono">{alphabet[at]}</b> · {t("here", "di sini")} {pct(share[at])} · {t("usual", "umumnya")} {pct(usual[at])}
            </div>
          )}
        </div>
      )}
      <button onClick={() => setTable(!table)} className="mt-2 h-11 text-[14.5px] font-semibold text-accent active:opacity-50 md:h-8 md:text-[13px]">
        {table ? t("Show the chart", "Tampilkan diagram") : t("Show the numbers", "Tampilkan angkanya")}
      </button>
    </div>
  );
}

/* ───────────────────────── The breaker ───────────────────────── */

export function Breaker() {
  const text = useLab((s) => s.toBreak);
  const setText = (toBreak: string) => useLab.setState({ toBreak });
  // Behind the typing: with a long text it takes a moment.
  const slow = useDeferredValue(text);
  const letters = lettersOf(slow);
  const enough = letters.length >= ENOUGH;
  const guesses = useMemo(() => (enough ? crack(slow) : []), [slow, enough]);
  const [picked, setPicked] = useState<{ of: string; n: number }>({ of: "", n: 0 });
  const at = picked.of === slow ? picked.n : 0;
  const best = guesses[at];
  const sure = !best ? 0 : best.score >= SURE ? 2 : best.score >= MAYBE ? 1 : 0;
  const [view, setView] = useState<"guesses" | "letters">("guesses");

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-2">
        <div className="space-y-4">
          <Message title={t("The secret", "Rahasianya")} value={text} onChange={setText} placeholder={t("Paste a secret text…", "Tempel teks rahasia…")} rows={5} />
          <div>
            <p className="mb-2 px-1 text-[13px] font-medium text-muted">{t("Or try one of these", "Atau coba salah satu")}</p>
            <div className="flex flex-wrap gap-2">
              {examples().map((e) => (
                <button key={e.name} onClick={() => setText(e.secret)} className={`h-11 rounded-full px-4 text-[14.5px] font-semibold transition active:scale-95 md:h-9 md:text-[13px] ${e.secret === text ? "bg-accent text-accent-ink" : "bg-(--cell) text-fg"}`}>
                  {e.name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <Result
          title={!best ? t("The message", "Pesannya") : sure === 2 ? t("Broken", "Terpecahkan") : sure === 1 ? t("Perhaps this", "Mungkin ini") : t("The best try", "Percobaan terbaik")}
          value={best && (sure || at) ? best.text : ""}
          empty={
            !letters.length
              ? t("Nothing to break yet.", "Belum ada yang dipecahkan.")
              : !enough
                ? t(`It needs at least ${ENOUGH} letters.`, `Perlu minimal ${ENOUGH} huruf.`)
                : t("No readable English or Indonesian text was found. The text may be too short, or encrypted with a stronger method such as Enigma or AES.", "Tidak ditemukan teks bahasa Inggris atau Indonesia yang dapat dibaca. Teks mungkin terlalu pendek, atau dienkripsi dengan metode yang lebih kuat seperti Enigma atau AES.")
          }
          more={
            best && (
              <span className="flex h-11 items-center gap-2 rounded-full bg-[#e8703a] px-4 text-[14.5px] font-semibold md:h-9 md:text-[13px]">
                <I.check size={16} strokeWidth={2.6} /> {NAME[best.method]} · {keyText(best)}
              </span>
            )
          }
        />
      </div>

      {enough && (
        <Panel>
          <div className="mb-4">
            <Choice
              label={t("What to look at", "Yang dilihat")}
              value={view}
              onChange={setView}
              options={[
                { value: "guesses", label: t("Other tries", "Percobaan lain") },
                { value: "letters", label: t("How it works", "Cara kerjanya") },
              ]}
            />
          </div>
          {view === "guesses" ? (
            <ol className="-mx-1">
              {guesses.slice(0, 6).map((g, i) => (
                <li key={g.method + g.key}>
                  <button onClick={() => setPicked({ of: slow, n: i })} aria-pressed={i === at} className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors ${i === at ? "bg-accent/14" : "active:bg-hover"}`}>
                    <span className="grid size-9 shrink-0 place-items-center rounded-[10px] font-mono text-[11px] font-extrabold text-white" style={{ background: TOOLS[g.method].colors[1] }} aria-hidden>
                      {TOOLS[g.method].glyph}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-semibold text-fg">
                        {NAME[g.method]} <span className="font-normal text-muted">· {keyText(g)}</span>
                      </span>
                      <span className="block truncate font-mono text-[13.5px] text-fg/75">{g.text}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <div className="space-y-4">
              <Note>
                {t(
                  "Every language uses some letters more often than others. A shift moves this distribution without changing its shape, so comparing the two reveals the key. Each candidate is then checked for common letter pairs.",
                  "Setiap bahasa menggunakan huruf tertentu lebih sering daripada huruf lain. Pergeseran memindahkan distribusi ini tanpa mengubah bentuknya, sehingga perbandingan keduanya menunjukkan kuncinya. Setiap kandidat kemudian diperiksa berdasarkan pasangan huruf yang umum.",
                )}
              </Note>
              <Frequencies letters={letters} lang={best?.lang ?? "en"} />
              <dl className="grid grid-cols-2 gap-2">
                {[
                  [t("Letters", "Huruf"), letters.length.toLocaleString(t("en-US", "id-ID"))],
                  [t("Coincidence", "Koinsidensi"), `${(coincidence(letters) * 100).toFixed(1)}%`],
                ].map(([k, v]) => (
                  <div key={k} className="flex flex-col-reverse rounded-2xl bg-black/[.04] px-4 py-3 dark:bg-white/8">
                    <dt className="text-[13px] text-muted">{k}</dt>
                    <dd className="text-[24px] leading-tight font-bold text-fg tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
              <Note>{t("The index of coincidence is the probability that two letters are the same: 6 to 8% in natural language and 3.8% in random text. A low value indicates Vigenère.", "Indeks koinsidensi adalah peluang dua huruf bernilai sama: 6 hingga 8% dalam bahasa alami dan 3,8% dalam teks acak. Nilai rendah mengindikasikan Vigenère.")}</Note>
            </div>
          )}
        </Panel>
      )}
    </>
  );
}
