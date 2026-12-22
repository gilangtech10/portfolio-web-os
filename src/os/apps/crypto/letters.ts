/*
 * The classical ciphers: letters for letters. Each keeps what it did with every character, so it can be shown.
 * No React and no network in here, so it can be tested by itself.
 */

export type Mode = "encrypt" | "decrypt";

/** What happened to one character. `shift` is null for anything that isn't a letter: it stays as it is. */
export interface Step {
  char: string;
  out: string;
  /** 0 for A to 25 for Z. */
  from: number;
  to: number;
  shift: number | null;
  /** The letter of the keyword that set the shift (Vigenère). */
  key?: string;
}

export const mod = (n: number, m = 26) => ((n % m) + m) % m;
export const letter = (n: number) => String.fromCharCode(65 + mod(n));
export const lettersOf = (s: string) => s.toUpperCase().replace(/[^A-Z]/g, "");
export const resultOf = (steps: Step[]) => steps.map((s) => s.out).join("");

/** Moves every letter along the alphabet. `shiftOf` gets the how-manieth letter it is, not counting spaces and the like. */
function shiftText(text: string, mode: Mode, shiftOf: (nth: number, from: number) => { shift: number; key?: string }): Step[] {
  let nth = 0;
  return [...text].map((char) => {
    const base = /^[A-Z]$/.test(char) ? 65 : /^[a-z]$/.test(char) ? 97 : 0;
    if (!base) return { char, out: char, from: 0, to: 0, shift: null };
    const from = char.charCodeAt(0) - base;
    const { shift, key } = shiftOf(nth++, from);
    const to = mod(mode === "encrypt" ? from + shift : from - shift);
    return { char, out: String.fromCharCode(base + to), from, to, shift, key };
  });
}

export const caesar = (text: string, shift: number, mode: Mode) => shiftText(text, mode, () => ({ shift }));

/** A for Z, B for Y. Doing it twice gives the text back, so there is no key and no direction. */
export const atbash = (text: string) => shiftText(text, "encrypt", (_, from) => ({ shift: 25 - 2 * from }));

/** The keyword is repeated over the letters; anything in it that isn't a letter is ignored. */
export function vigenere(text: string, keyword: string, mode: Mode) {
  const key = lettersOf(keyword);
  return shiftText(text, mode, (nth) => (key ? { shift: key.charCodeAt(nth % key.length) - 65, key: key[nth % key.length] } : { shift: 0 }));
}

/* ───────────────────────── Rail fence ───────────────────────── */

/** The rail each character is on: down and up again, like the pickets of a fence. */
export function railsOf(length: number, rails: number) {
  const turn = 2 * (rails - 1);
  return Array.from({ length }, (_, i) => (rails < 2 ? 0 : Math.min(i % turn, turn - (i % turn))));
}

/** The letters stay the same and only change places: written in a zigzag, read rail by rail. */
export function railFence(text: string, rails: number, mode: Mode) {
  const chars = [...text];
  const on = railsOf(chars.length, rails);
  const order = chars.map((_, i) => i).sort((a, b) => on[a] - on[b] || a - b);
  if (mode === "encrypt") return order.map((i) => chars[i]).join("");
  const out: string[] = [];
  order.forEach((to, from) => (out[to] = chars[from]));
  return out.join("");
}

/* ───────────────────────── Codes: not secret, only another way to write ───────────────────────── */

const MORSE: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--",
  N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "!": "-.-.--", "/": "-..-.", "@": ".--.-.", "-": "-....-", ":": "---...", "'": ".----.",
};
const FROM_MORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

const bytes = (s: string) => new TextEncoder().encode(s);
/** Undefined where the bytes are no text. */
function textOf(b: Uint8Array) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(b);
  } catch {
    return undefined;
  }
}

export type Code = "morse" | "binary" | "hex" | "base64";

export const encode: Record<Code, (s: string) => string> = {
  morse: (s) => s.toUpperCase().trim().split(/\s+/).map((w) => [...w].map((c) => MORSE[c]).filter(Boolean).join(" ")).filter(Boolean).join(" / "),
  binary: (s) => [...bytes(s)].map((b) => b.toString(2).padStart(8, "0")).join(" "),
  hex: (s) => [...bytes(s)].map((b) => b.toString(16).padStart(2, "0")).join(" "),
  base64: (s) => btoa(Array.from(bytes(s), (b) => String.fromCharCode(b)).join("")),
};

/** Undefined when the text isn't written in this code. */
export const decode: Record<Code, (s: string) => string | undefined> = {
  morse: (s) => {
    const words = s.trim().replace(/[·•]/g, ".").replace(/[–—−]/g, "-").split(/\s*[/|]\s*|\n+/);
    const out = words.map((w) => w.split(/\s+/).filter(Boolean).map((c) => FROM_MORSE[c]));
    return out.flat().length && out.flat().every(Boolean) ? out.map((w) => w.join("")).join(" ") : undefined;
  },
  binary: (s) => {
    const bits = s.replace(/\s/g, "");
    if (!bits || bits.length % 8 || /[^01]/.test(bits)) return undefined;
    return textOf(Uint8Array.from(bits.match(/.{8}/g)!, (b) => parseInt(b, 2)));
  },
  hex: (s) => {
    const digits = s.replace(/\s|0x/gi, "");
    if (!digits || digits.length % 2 || /[^0-9a-f]/i.test(digits)) return undefined;
    return textOf(Uint8Array.from(digits.match(/../g)!, (b) => parseInt(b, 16)));
  },
  base64: (s) => {
    try {
      const raw = atob(s.replace(/\s/g, ""));
      return raw ? textOf(Uint8Array.from(raw, (c) => c.charCodeAt(0))) : undefined;
    } catch {
      return undefined;
    }
  },
};
