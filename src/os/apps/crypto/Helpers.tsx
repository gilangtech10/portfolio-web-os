"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { I } from "../../icons";
import { haptic } from "../../mobile/gesture";
import { decode, encode, type Code } from "./letters";
import { HASHES, PRIMES, bitsOf, hashOf, makePassword, powMod, rsaKeys, strengthOf, toHex, type CharSet, type Hash } from "./modern";
import { Big, Choice, Message, Note, Panel, Result, Round, TextLine, resultButton, useCopy } from "./parts";
import { sample } from "./tools";
import { t } from "@/lib/i18n";

/* ───────────────────────── Hash ───────────────────────── */

/** The hash of what is given, once it is there. */
function useHash(kind: Hash, data: string | ArrayBuffer) {
  const [done, setDone] = useState<{ kind: Hash; data: string | ArrayBuffer; bytes: Uint8Array } | null>(null);
  useEffect(() => {
    let alive = true;
    hashOf(kind, data).then(
      (bytes) => alive && setDone({ kind, data, bytes }),
      () => {},
    );
    return () => {
      alive = false;
    };
  }, [kind, data]);
  return done?.kind === kind ? done.bytes : null;
}

export function HashTool() {
  const [kind, setKind] = useState<Hash>("SHA-256");
  const [text, setText] = useState(sample);
  const [other, setOther] = useState(() => sample().replace(/.$/, "x"));
  const [file, setFile] = useState<{ name: string; data: ArrayBuffer } | null>(null);
  const [check, setCheck] = useState("");
  const one = useHash(kind, file?.data ?? text);
  const two = useHash(kind, other);
  const [a, b] = [one && bitsOf(one), two && bitsOf(two)];
  const flipped = a && b && a.length === b.length ? a.map((x, i) => x !== b[i]) : null;
  const share = flipped ? Math.round((flipped.filter(Boolean).length / flipped.length) * 100) : 0;
  const hex = one ? toHex(one) : "";
  const wanted = check.toLowerCase().replace(/[^0-9a-f]/g, "");

  return (
    <>
      <Choice label={t("Kind of hash", "Jenis hash")} value={kind} onChange={setKind} options={HASHES.map((h) => ({ value: h, label: h.replace("SHA-", "SHA ") }))} />
      <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-2">
        <div className="space-y-4">
          {file ? (
            <Panel
              title={t("File", "File")}
              side={
                <Round label={t("Back to text", "Kembali ke teks")} onClick={() => setFile(null)}>
                  <I.x size={15} strokeWidth={2.6} />
                </Round>
              }
            >
              <p className="truncate text-[16px] font-semibold text-fg">{file.name}</p>
            </Panel>
          ) : (
            <Message title={t("Text", "Teks")} value={text} onChange={setText} rows={3} />
          )}
          <label className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-(--cell) text-[16px] font-semibold text-accent active:opacity-60 md:h-10 md:text-[14px]">
            <input
              type="file"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) setFile({ name: f.name, data: await f.arrayBuffer() });
                e.target.value = "";
              }}
            />
            <I.file size={17} /> {t("Fingerprint of a file", "Sidik jari sebuah file")}
          </label>
        </div>
        <Result title={kind} value={hex} empty="…" />
      </div>
      <Panel title={t("Is it the same?", "Apakah sama?")}>
        <TextLine label={t("Paste the fingerprint you were given", "Tempel sidik jari yang Anda terima")} value={check} onChange={setCheck} mono max={200} />
        {wanted && (
          <p role="status" className={`mt-3 flex items-center gap-2 text-[15px] font-semibold ${wanted === hex ? "text-[#1f8f37] dark:text-[#30d158]" : "text-[#d92d20] dark:text-[#ff6961]"}`}>
            {wanted === hex ? <I.check size={18} strokeWidth={2.8} /> : <I.x size={16} strokeWidth={2.8} />} {wanted === hex ? t("The same. Nothing was changed.", "Sama. Tidak ada yang berubah.") : t("Not the same.", "Tidak sama.")}
          </p>
        )}
      </Panel>
      {!file && (
        <Panel title={t("Change one letter", "Ubah satu huruf")}>
          <TextLine label={t("Another text", "Teks lain")} value={other} onChange={setOther} max={300} />
          {flipped && (
            <>
              <p className="mt-4 text-[15px] text-fg">
                <b className="text-[28px] font-bold text-accent tabular-nums">{share}%</b> {t("of the bits are different", "bit-nya berbeda")}
              </p>
              <div className="mt-2 grid grid-cols-[repeat(32,minmax(0,1fr))] gap-[2px]" role="img" aria-label={t(`${share}% of the bits changed`, `${share}% bit berubah`)}>
                {flipped.map((f, i) => (
                  <span key={i} className={`aspect-square rounded-[2px] transition-colors duration-300 ${f ? "bg-(--crypto-mark)" : "bg-black/[.08] dark:bg-white/14"}`} />
                ))}
              </div>
              <p className="mt-3 text-[14px] leading-relaxed text-muted">{t("Each square represents one bit, and the orange squares have changed. Any edit to the input changes about half of the bits, so the result gives no indication of how similar two inputs are.", "Setiap kotak mewakili satu bit, dan kotak oranye menunjukkan bit yang berubah. Setiap perubahan pada input mengubah sekitar separuh bit, sehingga hasilnya tidak menunjukkan seberapa mirip dua input.")}</p>
            </>
          )}
        </Panel>
      )}
    </>
  );
}

/* ───────────────────────── Passwords ───────────────────────── */

/** Guesses a second: against a fast hash on a rented rig, and against the slow one this app uses. Round numbers. */
const FAST = 1e11;
const SLOW = 1e4;

function howLong(bits: number, speed: number) {
  // Half of all the possibilities, on average.
  const s = 2 ** (bits - 1) / speed;
  const units: [number, string, string][] = [
    [60, "seconds", "detik"],
    [3600, "minutes", "menit"],
    [86400, "hours", "jam"],
    [31557600, "days", "hari"],
    [31557600 * 1000, "years", "tahun"],
    [31557600 * 1e6, "thousand years", "ribu tahun"],
    [31557600 * 1e9, "million years", "juta tahun"],
  ];
  if (s < 1) return t("at once", "seketika");
  const i = units.findIndex(([end]) => s < end);
  if (i < 0) return t("billions of years", "miliaran tahun");
  const per = i === 0 ? 1 : i === 4 ? 31557600 : i === 5 ? 31557600e3 : i === 6 ? 31557600e6 : units[i - 1][0];
  const n = Math.max(1, Math.round(s / per));
  return `${n.toLocaleString(t("en-US", "id-ID"))} ${t(n === 1 && i < 5 ? units[i][1].slice(0, -1) : units[i][1], units[i][2])}`;
}

const LEVELS = () => [
  { upTo: 1, name: "", colour: "transparent" },
  { upTo: 36, name: t("Weak", "Lemah"), colour: "#ff3b30" },
  { upTo: 56, name: t("Could be better", "Bisa lebih baik"), colour: "#ff9500" },
  { upTo: 76, name: t("Good", "Baik"), colour: "#34a853" },
  { upTo: Infinity, name: t("Very strong", "Sangat kuat"), colour: "#1f8f37" },
];

export function Passwords() {
  const [value, setValue] = useState("");
  const [length, setLength] = useState(16);
  const [sets, setSets] = useState<CharSet[]>(["lower", "upper", "digits", "signs"]);
  const { bits, common, patterns } = strengthOf(value);
  const level = LEVELS().find((l) => bits < l.upTo)!;
  const [copied, copy] = useCopy();
  const make = () => {
    haptic();
    setValue(makePassword(length, sets));
  };
  const names: [CharSet, string][] = [["lower", "abc"], ["upper", "ABC"], ["digits", "123"], ["signs", "#$&"]];

  return (
    <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-2">
      <Panel>
        <TextLine
          label={t("Test a password", "Uji sebuah password")}
          value={value}
          onChange={setValue}
          placeholder={t("One like yours, not yours", "Yang mirip, jangan yang asli")}
          mono
          side={
            value && (
              <button onClick={() => copy(value)} aria-label={t("Copy", "Salin")} className="grid size-10 place-items-center text-accent active:opacity-50">
                {copied === value ? <I.check size={19} strokeWidth={2.6} /> : <I.copy size={19} />}
              </button>
            )
          }
        />
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-black/[.07] dark:bg-white/12">
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (bits / 100) * 100)}%`, background: level.colour }} />
        </div>
        <p className="mt-2.5 flex items-baseline justify-between text-[15px]" role="status">
          <b className="text-fg">{level.name || t("Type something", "Ketik sesuatu")}</b>
          <span className="text-muted tabular-nums">{Math.round(bits)} bit</span>
        </p>
        <dl className="mt-3 divide-y divide-line">
          {[
            [t("Weak protection (fast hash)", "Perlindungan lemah (hash cepat)"), howLong(bits, FAST)],
            [t("PBKDF2, as used in this app", "PBKDF2, seperti di aplikasi ini"), howLong(bits, SLOW)],
          ].map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-[14.5px] text-muted">{k}</dt>
              <dd className="text-right text-[15px] font-semibold text-fg">{value ? v : "–"}</dd>
            </div>
          ))}
        </dl>
        {(common || patterns) && <p className="mt-1 text-[14.5px] leading-relaxed text-[#b3500a] dark:text-[#ffb340]">{common ? t("This is among the most commonly used passwords.", "Password ini termasuk yang paling umum digunakan.") : t("Sequences such as abcd, 1234 or aaaa add little strength.", "Urutan seperti abcd, 1234, atau aaaa hampir tidak menambah kekuatan.")}</p>}
      </Panel>
      <Panel title={t("Create one", "Buat password")}>
        <label className="flex items-center justify-between text-[15px] text-fg">
          {t("Length", "Panjang")} <b className="tabular-nums">{length}</b>
        </label>
        <input type="range" min={8} max={40} value={length} onChange={(e) => setLength(Number(e.target.value))} aria-label={t("Length", "Panjang")} className="mt-1 h-11 w-full accent-[var(--accent)] md:h-8" />
        <div className="mt-1 mb-4 grid grid-cols-4 gap-2">
          {names.map(([id, name]) => {
            const on = sets.includes(id);
            return (
              <button key={id} aria-pressed={on} onClick={() => setSets(on && sets.length > 1 ? sets.filter((s) => s !== id) : on ? sets : [...sets, id])} className={`h-11 rounded-2xl font-mono text-[15px] font-bold transition active:scale-95 md:h-9 ${on ? "bg-accent text-accent-ink" : "bg-black/[.06] text-muted dark:bg-white/10"}`}>
                {name}
              </button>
            );
          })}
        </div>
        <div className="flex">
          <Big onClick={make}>
            <I.sparkle size={18} /> {t("Create", "Buat")}
          </Big>
        </div>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">{t("Generated on this device with a secure random source and not saved. The times are estimates based on 100 billion and 10,000 guesses per second.", "Dibuat di perangkat ini dengan sumber acak yang aman dan tidak disimpan. Waktu yang ditampilkan adalah perkiraan berdasarkan 100 miliar dan 10.000 tebakan per detik.")}</p>
      </Panel>
    </div>
  );
}

/* ───────────────────────── Morse and codes ───────────────────────── */

const DOT = 0.075;

/** Plays the dots and dashes, and tells when a sound is on. Returns how to stop it. */
function playMorse(morse: string, onLight: (on: boolean) => void, onEnd: () => void) {
  const audio = new AudioContext();
  const gain = audio.createGain();
  const tone = audio.createOscillator();
  tone.frequency.value = 620;
  gain.gain.value = 0;
  tone.connect(gain).connect(audio.destination);
  tone.start();
  let at = audio.currentTime + 0.08;
  const timers: ReturnType<typeof setTimeout>[] = [];
  const later = (when: number, run: () => void) => timers.push(setTimeout(run, (when - audio.currentTime) * 1000));
  for (const c of morse) {
    if (c === "." || c === "-") {
      const length = c === "." ? DOT : DOT * 3;
      gain.gain.setTargetAtTime(0.22, at, 0.004);
      gain.gain.setTargetAtTime(0, at + length, 0.004);
      later(at, () => onLight(true));
      later(at + length, () => onLight(false));
      at += length + DOT;
    } else at += DOT * 2;
  }
  const stop = () => {
    timers.forEach(clearTimeout);
    onLight(false);
    void audio.close().catch(() => {});
    onEnd();
  };
  later(at + 0.1, stop);
  return stop;
}

const CODES: Code[] = ["morse", "binary", "hex", "base64"];
const codeName = (c: Code) => ({ morse: "Morse", binary: t("Binary", "Biner"), hex: "Hex", base64: "Base64" })[c];

export function Codes() {
  const [code, setCode] = useState<Code>("morse");
  const [text, setText] = useState("SOS");
  const [back, setBack] = useState("");
  const [light, setLight] = useState(false);
  const [playing, setPlaying] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  const out = encode[code](text);
  const read = back.trim() ? decode[code](back) : "";

  useEffect(() => () => stop.current?.(), []);
  const play = () => {
    if (playing) return stop.current?.();
    setPlaying(true);
    stop.current = playMorse(out.slice(0, 400), setLight, () => setPlaying(false));
  };
  const change = (run: () => void) => {
    stop.current?.();
    run();
  };

  return (
    <>
      <Choice label={t("Code", "Kode")} value={code} onChange={(c) => change(() => setCode(c))} options={CODES.map((c) => ({ value: c, label: codeName(c) }))} />
      <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-2">
        <Message title={t("Text", "Teks")} value={text} onChange={(v) => change(() => setText(v))} rows={2} />
        <Result
          title={codeName(code)}
          value={out}
          empty={t("It appears here as you type.", "Hasilnya muncul di sini saat Anda mengetik.")}
          more={
            code === "morse" && (
              <button onClick={play} className={resultButton}>
                {playing ? <I.pause size={15} /> : <I.play size={15} />} {playing ? t("Stop", "Berhenti") : t("Listen", "Dengarkan")}
              </button>
            )
          }
        />
      </div>
      {code === "morse" && (
        <Panel className="flex items-center gap-4">
          <span aria-hidden className={`size-14 shrink-0 rounded-full transition-colors duration-75 ${light ? "bg-[#ffd84d] shadow-[0_0_34px_10px_rgba(255,216,77,.65)]" : "bg-black/10 dark:bg-white/12"}`} />
          <Note>{t("The lamp follows the sound, similar to the signal lamps used between ships.", "Lampu berkedip mengikuti suara, seperti lampu sinyal yang digunakan antarkapal.")}</Note>
        </Panel>
      )}
      <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-2">
        <Message title={t(`Read ${codeName(code)}`, `Baca ${codeName(code)}`)} value={back} onChange={setBack} rows={2} placeholder={encode[code](t("hello", "halo"))} />
        <Result title={t("Text", "Teks")} value={read ?? ""} error={read === undefined ? t(`This isn't ${codeName(code)}.`, `Ini bukan ${codeName(code)}.`) : undefined} empty={t("Paste a code to read it.", "Tempel kode untuk membacanya.")} />
      </div>
    </>
  );
}

/* ───────────────────────── RSA ───────────────────────── */

const numbersOf = (s: string) => [...s.toUpperCase().replace(/[^A-Z ]/g, "")].map((c) => (c === " " ? 0 : c.charCodeAt(0) - 64));

function Prime({ label, value, not, onChange }: { label: string; value: number; not: number; onChange: (n: number) => void }) {
  return (
    <label className="flex flex-1 flex-col items-center rounded-2xl bg-black/[.05] p-3 dark:bg-white/10">
      <span className="font-mono text-[15px] font-bold text-accent">{label}</span>
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-11 w-full bg-transparent text-center text-[26px] font-bold text-fg tabular-nums outline-none">
        {PRIMES.filter((p) => p !== not).map((p) => (
          <option key={p} className="text-black">
            {p}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Rsa() {
  const [p, setP] = useState(61);
  const [q, setQ] = useState(53);
  const [text, setText] = useState("KOPI");
  const { n, phi, e, d } = useMemo(() => rsaKeys(p, q), [p, q]);
  const plain = numbersOf(text);
  const secret = plain.map((m) => powMod(m, e, n));
  const again = secret.map((c) => powMod(c, d, n));
  const back = again.map((m) => (m ? String.fromCharCode(64 + m) : " ")).join("");
  const [m0, c0] = [plain[0], secret[0]];

  const key = (title: string, numbers: string, note: string, open: boolean) => (
    <div className={`flex-1 rounded-[22px] p-4 ${open ? "bg-[#e6dcff] text-[#2d1770]" : "bg-[#2d1770] text-white"}`}>
      <div className="flex items-center gap-1.5 text-[14px] font-semibold">
        {open ? <I.globe size={16} /> : <I.lock size={15} />} {title}
      </div>
      <div className="mt-1.5 font-mono text-[19px] font-bold">{numbers}</div>
      <p className="mt-1 text-[13.5px] leading-snug opacity-80">{note}</p>
    </div>
  );

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-2">
        <Panel title={t("1. Two secret primes", "1. Dua bilangan prima rahasia")}>
          <div className="flex items-center gap-2">
            <Prime label="p" value={p} not={q} onChange={setP} />
            <span className="text-[20px] font-bold text-muted">×</span>
            <Prime label="q" value={q} not={p} onChange={setQ} />
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-fg/85">
            n = {p} × {q} = <b>{n}</b>, φ = {p - 1} × {q - 1} = <b>{phi}</b>
          </p>
          <Note>{t("Multiplying p and q is simple. Finding them again from n is not practical when they have hundreds of digits.", "Mengalikan p dan q mudah dilakukan. Mencari kembali keduanya dari n tidak praktis jika angkanya terdiri dari ratusan digit.")}</Note>
        </Panel>
        <div className="space-y-4">
          <h3 className="px-1 text-[15px] font-semibold text-fg">{t("2. A pair of keys", "2. Sepasang kunci")}</h3>
          <div className="flex gap-3">
            {key(t("Public", "Publik"), `${e}, ${n}`, t("Can be shared. Used to encrypt.", "Dapat dibagikan. Digunakan untuk enkripsi."), true)}
            {key(t("Private", "Privat"), `${d}, ${n}`, t("Kept secret. Used to decrypt.", "Dirahasiakan. Digunakan untuk dekripsi."), false)}
          </div>
          <Note>{t(`They belong together because ${e} × ${d} leaves 1 when divided by ${phi}.`, `Keduanya berpasangan karena ${e} × ${d} bersisa 1 jika dibagi ${phi}.`)}</Note>
        </div>
      </div>
      <Panel title={t("3. A word through both", "3. Satu kata lewat keduanya")}>
        <TextLine label={t("Word", "Kata")} value={text} onChange={setText} max={24} mono />
        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4">
          {plain.map((m, i) => (
            <div key={i} className="flex w-[68px] shrink-0 flex-col items-center rounded-2xl bg-black/[.05] py-3 font-mono dark:bg-white/10">
              <span className="text-[20px] leading-none font-bold text-fg">{m ? String.fromCharCode(64 + m) : "␣"}</span>
              <span className="mt-1 text-[13px] text-muted">{m}</span>
              <span className="my-1 text-[12px] text-accent">↓ {t("public", "publik")}</span>
              <span className="text-[17px] font-bold text-fg">{secret[i]}</span>
              <span className="my-1 text-[12px] text-accent">↓ {t("private", "privat")}</span>
              <span className="text-[15px] font-bold text-fg">{again[i]}</span>
            </div>
          ))}
        </div>
        {m0 !== undefined && (
          <p className="mt-4 font-mono text-[14.5px] leading-relaxed text-fg/85 [overflow-wrap:anywhere]">
            {m0}^{e} mod {n} = <b>{c0}</b>
            <br />
            {c0}^{d} mod {n} = <b>{again[0]}</b>
          </p>
        )}
      </Panel>
      <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2">
        <Result title={t("What travels", "Yang dikirim")} value={secret.join(" ")} empty={t("Type a word above.", "Ketik kata di atas.")} />
        <Result title={t("Read with the private key", "Dibaca dengan kunci privat")} value={back} empty="–" />
      </div>
      <Note>{t("This is a simplified example. In practice, RSA uses primes with more than 300 digits and does not encrypt letter by letter.", "Ini adalah contoh yang disederhanakan. Dalam praktiknya, RSA menggunakan bilangan prima lebih dari 300 digit dan tidak mengenkripsi huruf demi huruf.")}</Note>
    </>
  );
}
