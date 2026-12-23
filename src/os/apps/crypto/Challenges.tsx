"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { profile } from "@/content/profile";
import { I } from "../../icons";
import { haptic } from "../../mobile/gesture";
import { useOS } from "../../store";
import { atbash, caesar, encode, lettersOf, railFence, resultOf, vigenere } from "./letters";
import { enigma } from "./rotors";
import { Big, TextLine, useCopy } from "./parts";
import { breakIt, openTool, type ToolId } from "./tools";
import { getLang, t } from "@/lib/i18n";

/** Which ones were solved, kept on this device. */
export const useSolved = create<{ solved: number[] }>()(persist((): { solved: number[] } => ({ solved: [] }), { name: "gilang-crypto", storage: createJSONStorage(() => localStorage), skipHydration: true }));
if (typeof window !== "undefined") void useSolved.persist.rehydrate();

interface Challenge {
  title: string;
  level: 1 | 2 | 3;
  secret: string;
  answer: string;
  hint: string;
  tool: ToolId;
}

/** The secrets are made from the answers on the spot, so both always fit, in either language. */
export function challenges(): Challenge[] {
  const make = (answer: string, lock: (s: string) => string) => ({ answer, secret: lock(answer) });
  const crew = enigma(t("GOODWORKAGENT", "KERJABAGUSAGEN"), { rotors: ["II", "IV", "V"], start: [6, 8, 11], plugs: "" });
  return [
    { title: t("Caesar's note", "Catatan Caesar"), level: 1, tool: "caesar", hint: t("Caesar himself always moved three places.", "Caesar sendiri selalu bergeser tiga tempat."), ...make(t("Welcome to my secret lab", "Selamat datang di lab rahasia"), (s) => resultOf(caesar(s, 3, "encrypt"))) },
    { title: t("In the mirror", "Di depan cermin"), level: 1, tool: "atbash", hint: t("The first letter of the alphabet became the last.", "Huruf pertama alfabet menjadi yang terakhir."), ...make(t("Good code is like a good joke", "Kode yang baik mudah dibaca"), (s) => resultOf(atbash(s))) },
    { title: t("Signals at sea", "Sinyal di laut"), level: 1, tool: "codes", hint: t("Short, long, short. Listen to it.", "Pendek, panjang, pendek. Coba dengarkan."), ...make(t("Coffee first", "Secangkir kopi"), encode.morse) },
    { title: t("Along the fence", "Di sepanjang pagar"), level: 2, tool: "rail", hint: t("All the letters are there, only in other places. Four rails.", "Semua hurufnya ada, hanya tempatnya yang berubah. Empat rel."), ...make(t("Every bug has a story", "Setiap bug punya cerita"), (s) => railFence(s, 4, "encrypt")) },
    { title: t("The keyword", "Kata kuncinya"), level: 2, tool: "vigenere", hint: t(`The keyword is the city ${profile.firstName} works in.`, `Kata kuncinya adalah kota tempat ${profile.firstName} bekerja.`), ...make(t("Test it before the customer does", "Uji dulu sebelum pelanggan yang menguji"), (s) => resultOf(vigenere(s, profile.coords.city, "encrypt"))) },
    { title: t("Agent's message", "Pesan sang agen"), level: 3, tool: "enigma", hint: t("Rotors II, IV, V, with G, I, L in the windows. Type the secret.", "Rotor II, IV, V, dengan G, I, L di jendelanya. Ketik rahasianya."), answer: crew.map((s) => s.in).join(""), secret: crew.map((s) => s.out).join("") },
  ];
}

const levelName = (n: 1 | 2 | 3) => [t("Easy", "Mudah"), t("Medium", "Sedang"), t("Hard", "Sulit")][n - 1];

function Row({ c, n, open, onOpen }: { c: Challenge; n: number; open: boolean; onOpen: () => void }) {
  const solved = useSolved((s) => s.solved.includes(n));
  const [guess, setGuess] = useState("");
  const [hint, setHint] = useState(false);
  const [copied, copy] = useCopy();
  const right = lettersOf(guess) === lettersOf(c.answer);

  const type = (v: string) => {
    setGuess(v);
    if (lettersOf(v) !== lettersOf(c.answer) || solved) return;
    haptic([20, 60, 20]);
    useSolved.setState((s) => ({ solved: [...s.solved, n] }));
  };

  return (
    <li className="overflow-hidden rounded-[22px] bg-(--cell)">
      <button onClick={onOpen} aria-expanded={open} className="flex w-full items-center gap-3.5 p-4 text-left active:opacity-60">
        <motion.span key={String(solved)} initial={{ scale: solved ? 0.4 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 16 }} className={`grid size-11 shrink-0 place-items-center rounded-full text-[17px] font-bold ${solved ? "bg-[#34c759] text-white" : "bg-accent/15 text-accent"}`}>
          {solved ? <I.check size={22} strokeWidth={3} /> : n + 1}
        </motion.span>
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] font-semibold text-fg">{c.title}</span>
          <span className="block text-[14px] text-muted">{solved ? t("Solved", "Terpecahkan") : levelName(c.level)}</span>
        </span>
        <I.chevronRight size={16} strokeWidth={2.4} className={`text-faint transition-transform duration-300 ${open ? "rotate-90" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }} className="overflow-hidden">
            <div className="space-y-3.5 px-4 pb-4">
              <p className="selectable rounded-2xl bg-[linear-gradient(160deg,#2f3350,#15172a)] p-4 font-mono text-[17px] leading-relaxed font-medium text-white [overflow-wrap:anywhere]">{c.secret}</p>
              {solved ? (
                <p className="text-[16px] font-semibold text-[#1f8f37] dark:text-[#30d158]">“{c.answer}”</p>
              ) : (
                <>
                  <TextLine label={t("What does it say?", "Apa isinya?")} value={guess} onChange={type} max={120} side={guess && !right ? <span className="pr-3 text-[13px] text-faint">{t("not yet", "belum")}</span> : undefined} />
                  {hint && <p className="text-[15px] leading-relaxed text-muted">{c.hint}</p>}
                  <div className="flex gap-2">
                    <Big quiet onClick={() => (hint ? openTool(c.tool) : setHint(true))}>
                      {hint ? <I.arrowUpRight size={17} /> : <I.info size={17} />} {hint ? t("Open the tool", "Buka alatnya") : t("Hint", "Petunjuk")}
                    </Big>
                    {c.tool === "enigma" || c.tool === "codes" ? (
                      <Big onClick={() => copy(c.secret)}>{copied ? t("Copied", "Tersalin") : t("Copy", "Salin")}</Big>
                    ) : (
                      <Big onClick={() => breakIt(c.secret)}>
                        <I.sparkle size={17} /> {t("Break it", "Pecahkan")}
                      </Big>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function Challenges() {
  const solved = useSolved((s) => s.solved);
  const list = challenges();
  const [open, setOpen] = useState<number | null>(() => list.findIndex((_, i) => !useSolved.getState().solved.includes(i)));
  const all = solved.length >= list.length;
  return (
    <>
      <section className="rounded-[26px] bg-[linear-gradient(145deg,#f0b43c,#b8541a)] p-5 text-white shadow-[0_10px_30px_rgba(0,0,0,.18)]">
        <p className="text-[34px] leading-none font-bold tabular-nums">
          {Math.min(solved.length, list.length)}
          <span className="text-[20px] opacity-75"> / {list.length}</span>
        </p>
        <p className="mt-1.5 text-[15.5px] leading-snug font-medium">{all ? t("All six messages solved.", "Keenam pesan telah terpecahkan.") : t("Six encrypted messages of increasing difficulty. You may use any tool in this app.", "Enam pesan terenkripsi dengan tingkat kesulitan yang meningkat. Semua alat di aplikasi ini boleh digunakan.")}</p>
        <div className="mt-4 flex gap-1.5" aria-hidden>
          {list.map((_, i) => (
            <span key={i} className={`h-2 flex-1 rounded-full transition-colors duration-500 ${solved.includes(i) ? "bg-white" : "bg-white/30"}`} />
          ))}
        </div>
        {all && (
          <button onClick={() => useOS.getState().open("mail", `compose:${t("I solved all six challenges", "Saya menyelesaikan keenam tantangan")}`)} className="mt-4 h-12 w-full rounded-full bg-white text-[16px] font-semibold text-[#8a3a0c] active:opacity-80">
            {t(`Tell ${profile.firstName}`, `Beri tahu ${profile.firstName}`)}
          </button>
        )}
      </section>
      <ol key={getLang()} className="space-y-3">
        {list.map((c, i) => (
          <Row key={i} c={c} n={i} open={open === i} onOpen={() => setOpen(open === i ? null : i)} />
        ))}
      </ol>
    </>
  );
}
