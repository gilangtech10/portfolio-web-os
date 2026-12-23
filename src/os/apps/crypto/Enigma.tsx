"use client";

import { motion } from "motion/react";
import { useState, type KeyboardEvent } from "react";
import { I } from "../../icons";
import { haptic } from "../../mobile/gesture";
import { letter, mod } from "./letters";
import { ROTORS, enigma, plugPairs, type EnigmaSetup, type RotorName } from "./rotors";
import { Panel, Result, Round, TextLine } from "./parts";
import { t } from "@/lib/i18n";

/** As on the machine. */
const ROWS = ["QWERTZUIO", "ASDFGHJK", "PYXCVBNML"];
const groups = (s: string) => s.replace(/(.{5})(?=.)/g, "$1 ");
const NAMES = Object.keys(ROTORS) as RotorName[];

export function Enigma() {
  const [setup, setSetup] = useState<EnigmaSetup>({ rotors: ["I", "II", "III"], start: [0, 0, 0], plugs: "" });
  const [typed, setTyped] = useState("");
  const steps = enigma(typed, setup);
  const last = steps.at(-1);
  const out = steps.map((s) => s.out).join("");
  const windows = last?.windows ?? setup.start;

  const press = (key: string) => {
    haptic(8);
    setTyped((s) => (s + key).slice(0, 400));
  };
  const onKey = (e: KeyboardEvent) => {
    if ((e.target as Element).closest("input, select") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[a-z]$/i.test(e.key)) press(e.key.toUpperCase());
    else if (e.key === "Backspace") setTyped((s) => s.slice(0, -1));
    else return;
    e.preventDefault();
  };
  /** Turning a rotor by hand sets where the message starts, so what was typed is typed again from there. */
  const turn = (i: number, by: number) => {
    haptic(6);
    setSetup((s) => ({ ...s, start: s.start.map((n, k) => (k === i ? mod(n + by) : n)) as EnigmaSetup["start"] }));
  };
  // Each rotor is there once: picking one that is in use makes the two change places.
  const place = (i: number, name: RotorName) =>
    setSetup((s) => {
      const rotors = [...s.rotors] as EnigmaSetup["rotors"];
      const other = rotors.indexOf(name);
      if (other >= 0) rotors[other] = rotors[i];
      rotors[i] = name;
      return { ...s, rotors };
    });

  const pairs = plugPairs(setup.plugs);
  const stations = [t("Plugs", "Colokan"), "R", "M", "L", t("Reflector", "Reflektor"), "L", "M", "R", t("Plugs", "Colokan")];

  return (
    <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      {/* The machine. On a computer it also takes the real keyboard. */}
      <section tabIndex={0} onKeyDown={onKey} aria-label={t("Enigma. Type on your keyboard.", "Enigma. Ketik dengan keyboard Anda.")} className="rounded-[26px] bg-[linear-gradient(170deg,#4a3527,#2b1d14)] p-2.5 shadow-[0_14px_34px_rgba(0,0,0,.3)] outline-none focus-visible:ring-3 focus-visible:ring-accent">
        <div className="space-y-5 rounded-[18px] bg-[linear-gradient(180deg,#2c2e35,#17181c)] px-3 pt-4 pb-5 text-white">
          <div className="flex justify-center gap-3">
            {setup.rotors.map((name, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5">
                <button onClick={() => turn(i, 1)} aria-label={t(`Rotor ${i + 1} forward`, `Rotor ${i + 1} maju`)} className="grid h-9 w-16 place-items-center rounded-t-xl bg-white/10 active:bg-white/25">
                  <I.chevronDown size={18} className="rotate-180" />
                </button>
                <span className="relative block h-[74px] w-16 overflow-hidden rounded-lg bg-[linear-gradient(180deg,#8d8a80,#f3efe2_35%,#f3efe2_65%,#8d8a80)] text-center font-mono text-[#1d1d1f] shadow-[inset_0_0_8px_rgba(0,0,0,.5)]">
                  {[-1, 0, 1].map((d) => (
                    <motion.span key={mod(windows[i] + d)} initial={{ y: 25 * (d + 1) }} animate={{ y: 25 * d }} transition={{ duration: 0.14 }} className={`absolute inset-x-0 top-[21px] text-[24px] leading-8 font-extrabold ${d ? "opacity-30" : ""}`}>
                      {letter(windows[i] + d)}
                    </motion.span>
                  ))}
                </span>
                <button onClick={() => turn(i, -1)} aria-label={t(`Rotor ${i + 1} back`, `Rotor ${i + 1} mundur`)} className="grid h-9 w-16 place-items-center rounded-b-xl bg-white/10 active:bg-white/25">
                  <I.chevronDown size={18} />
                </button>
                <select value={name} onChange={(e) => place(i, e.target.value as RotorName)} aria-label={t(`Which rotor is in place ${i + 1}`, `Rotor di posisi ${i + 1}`)} className="h-9 w-16 rounded-lg bg-white/10 text-center text-[16px] font-bold text-white outline-none md:text-[14px]">
                  {NAMES.map((n) => (
                    <option key={n} className="text-black">
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="space-y-2" aria-hidden>
            {ROWS.map((row) => (
              <div key={row} className="flex justify-center gap-[5px]">
                {[...row].map((c) => {
                  const on = c === last?.out;
                  return (
                    <span key={c + (on ? typed.length : "")} className={`grid size-[clamp(27px,8.2vw,34px)] place-items-center rounded-full text-[14px] font-bold md:size-[30px] ${on ? "enigma-lamp bg-[#ffe27a] text-[#3a2600]" : "bg-black/45 text-white/35"}`}>
                      {c}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            {ROWS.map((row) => (
              <div key={row} className="flex justify-center gap-[5px]">
                {[...row].map((c) => (
                  <button key={c} onClick={() => press(c)} aria-label={c} className="h-11 w-[clamp(27px,8.2vw,34px)] rounded-full border-[2.5px] border-[#c9c4b4] bg-[#0e0f12] text-[15px] font-bold text-[#f3efe2] shadow-[0_4px_0_#000] transition active:translate-y-[3px] active:shadow-[0_1px_0_#000] md:h-9 md:w-[32px]">
                    {c}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="min-w-0 space-y-4">
        <Panel
          title={t("You typed", "Yang Anda ketik")}
          side={
            <span className="flex gap-2">
              <Round label={t("Delete the last letter", "Hapus huruf terakhir")} onClick={() => setTyped((s) => s.slice(0, -1))} disabled={!typed}>
                <I.chevronLeft size={18} />
              </Round>
              <Round label={t("Start again", "Mulai lagi")} onClick={() => setTyped("")} disabled={!typed}>
                <I.reload size={16} />
              </Round>
            </span>
          }
        >
          <p className="selectable min-h-7 font-mono text-[17px] leading-relaxed font-medium text-fg [overflow-wrap:anywhere]">{groups(typed) || <span className="font-sans text-[15px] font-normal text-muted">{t("Press the keys of the machine.", "Tekan tombol di mesinnya.")}</span>}</p>
        </Panel>
        <Result
          title={t("The lamps said", "Kata lampunya")}
          value={groups(out)}
          file="enigma.txt"
          empty={t("One lamp lights up for every key.", "Satu lampu menyala untuk setiap tombol.")}
          more={
            <button onClick={() => setTyped(out)} className="flex h-11 items-center gap-2 rounded-full bg-[#e8703a] px-4 text-[14.5px] font-semibold active:opacity-80 md:h-9 md:text-[13px]">
              <I.reload size={15} /> {t("Type it back in", "Ketik balik")}
            </button>
          }
        />
        <Panel title={t("Settings", "Pengaturan")}>
          <TextLine label={t(`Plugboard: pairs of letters (${pairs.length} in use)`, `Papan colokan: pasangan huruf (${pairs.length} dipakai)`)} value={setup.plugs} onChange={(plugs) => setSetup((s) => ({ ...s, plugs: plugs.toUpperCase().replace(/[^A-Z ]/g, "") }))} placeholder="AB CD EF" max={30} mono />
          <p className="mt-3 text-[14px] leading-relaxed text-muted">{t("The same settings are used for encryption and decryption. Reset the rotors and enter the encrypted text to recover the message.", "Pengaturan yang sama digunakan untuk enkripsi dan dekripsi. Kembalikan posisi rotor, lalu masukkan teks terenkripsi untuk memperoleh pesan asli.")}</p>
        </Panel>
        {last && (
          <Panel title={t(`The way of the last ${last.in}`, `Perjalanan ${last.in} terakhir`)}>
            <ol className="no-scrollbar -mx-4 flex items-end gap-1 overflow-x-auto px-4">
              {[["", last.in], ...last.path.map((c, i) => [stations[i], c])].map(([name, c], i) => (
                <li key={i} className="flex shrink-0 items-end gap-1">
                  {i > 0 && <span className="pb-2 text-faint">→</span>}
                  <span className="flex flex-col items-center gap-1">
                    <span className="h-4 text-[11px] font-medium text-muted">{name}</span>
                    <span className={`grid size-9 place-items-center rounded-xl font-mono text-[16px] font-bold ${i === 0 || i === last.path.length ? "bg-accent text-accent-ink" : "bg-black/[.05] text-fg dark:bg-white/10"}`}>{c}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">{t("Because of the reflector, a letter is never encrypted as itself. This weakness helped codebreakers to break Enigma.", "Karena reflektor, sebuah huruf tidak pernah dienkripsi menjadi huruf itu sendiri. Kelemahan ini membantu para pemecah sandi memecahkan Enigma.")}</p>
          </Panel>
        )}
      </div>
    </div>
  );
}
