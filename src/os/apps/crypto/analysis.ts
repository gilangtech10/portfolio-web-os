import { atbash, caesar, letter, lettersOf, railFence, resultOf, vigenere } from "./letters";

/*
 * Breaking the classical ciphers without the key, by what gives a language away: how often its letters turn up,
 * and which of them stand next to each other.
 */

export type Lang = "en" | "id";

/** How often each letter turns up, A to Z, in percent. */
export const FREQUENCY: Record<Lang, number[]> = {
  en: [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2, 6.1, 7, 0.15, 0.77, 4, 2.4, 6.7, 7.5, 1.9, 0.095, 6, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2, 0.074],
  id: [20.4, 2.6, 0.8, 5, 8.3, 0.2, 3.7, 2.7, 8, 0.9, 5.1, 3.3, 4.2, 9.3, 1.3, 2.6, 0.01, 4.6, 4.2, 5.6, 4.6, 0.2, 0.5, 0.03, 1.9, 0.04],
};

/** The pairs of letters each language is full of. */
const PAIRS: Record<Lang, Set<string>> = {
  en: new Set("TH HE IN ER AN RE ON AT EN ND TI ES OR TE OF ED IS IT AL AR ST TO NT NG SE HA AS OU IO LE VE CO ME DE HI RI RO IC NE EA RA CE LI CH LL BE MA SI OM UR".split(" ")),
  id: new Set("AN NG KA ER EN AR DA IN AK LA SI TA ME DI RA BE SA MA YA KE PE TE AS AT UN NA AH IK AL AM RI TI GA NY BA PA UK LI KU HA AN SE MB IA NT ND JA IS US".split(" ")),
};

export const countsOf = (letters: string) => {
  const n = new Array<number>(26).fill(0);
  for (let i = 0; i < letters.length; i++) n[letters.charCodeAt(i) - 65]++;
  return n;
};

/** How far the letters are from what the language has (chi-squared, per letter). 0 would be spot on. */
function oddness(letters: string, lang: Lang) {
  if (!letters.length) return Infinity;
  const n = countsOf(letters);
  return FREQUENCY[lang].reduce((sum, share, i) => {
    const expected = (share / 100) * letters.length;
    return sum + (n[i] - expected) ** 2 / Math.max(expected, 0.05);
  }, 0) / letters.length;
}

/** The share of neighbouring letters that are a common pair: about 0.5 in real text, 0.1 in noise. */
function pairShare(letters: string, lang: Lang) {
  if (letters.length < 2) return 0;
  let hits = 0;
  for (let i = 1; i < letters.length; i++) if (PAIRS[lang].has(letters.slice(i - 1, i + 1))) hits++;
  return hits / (letters.length - 1);
}

/** How much a text reads like either language, higher is better, and which one. */
export function readsLike(text: string): { score: number; lang: Lang } {
  const letters = lettersOf(text);
  const of = (lang: Lang) => pairShare(letters, lang) * 2 - Math.min(2, oddness(letters, lang)) * 0.35;
  const [en, id] = [of("en"), of("id")];
  return id > en ? { score: id, lang: "id" } : { score: en, lang: "en" };
}

/** The chance that two letters picked from the text are the same: 6 to 8% in a language, 3.8% in noise. */
export function coincidence(letters: string) {
  const N = letters.length;
  if (N < 2) return 0;
  return countsOf(letters).reduce((sum, n) => sum + n * (n - 1), 0) / (N * (N - 1));
}

/** "ABCABC" is only "ABC" twice. */
function shortest(key: string) {
  for (let n = 1; n <= key.length / 2; n++) if (key.length % n === 0 && key.slice(0, n).repeat(key.length / n) === key) return key.slice(0, n);
  return key;
}

/** With the length of the keyword known, every nth letter is a Caesar of its own. */
function keyOfLength(letters: string, length: number, lang: Lang) {
  let key = "";
  for (let c = 0; c < length; c++) {
    let column = "";
    for (let i = c; i < letters.length; i += length) column += letters[i];
    let best = 0;
    let least = Infinity;
    for (let shift = 0; shift < 26; shift++) {
      const odd = oddness(resultOf(caesar(column, shift, "decrypt")), lang);
      if (odd < least) [least, best] = [odd, shift];
    }
    key += letter(best);
  }
  return shortest(key);
}

/** With few letters per column some of the keyword is off by chance. Change one at a time while that makes it read better. */
function polish(letters: string, start: string) {
  let key = start;
  let best = readsLike(resultOf(vigenere(letters, key, "decrypt"))).score;
  for (let round = 0; round < 3; round++) {
    const before = key;
    for (let c = 0; c < key.length; c++)
      for (let n = 0; n < 26; n++) {
        const next = key.slice(0, c) + letter(n) + key.slice(c + 1);
        const { score } = readsLike(resultOf(vigenere(letters, next, "decrypt")));
        if (score > best) [best, key] = [score, next];
      }
    if (key === before) break;
  }
  return key;
}

export type Method = "caesar" | "atbash" | "vigenere" | "rail";

export interface Guess {
  method: Method;
  /** The shift, the keyword or the number of rails. */
  key: string;
  text: string;
  score: number;
  lang: Lang;
}

/** Fewer letters than this, and what comes out is luck. */
export const ENOUGH = 12;
/** Vigenère needs this many letters for every one of the keyword. */
const PER_KEY_LETTER = 9;
/** And this many in all. */
const FOR_KEYWORDS = 45;

/** Every way in, the likeliest first. */
export function crack(secret: string): Guess[] {
  const letters = lettersOf(secret);
  const guesses: Guess[] = [];
  const add = (method: Method, key: string, text: string, handicap = 0) => {
    const { score, lang } = readsLike(text);
    guesses.push({ method, key, text, lang, score: score - handicap });
  };
  for (let s = 1; s < 26; s++) add("caesar", String(s), resultOf(caesar(secret, s, "decrypt")));
  add("atbash", "", resultOf(atbash(secret)));
  for (let r = 2; r <= 8 && r < letters.length; r++) add("rail", String(r), railFence(secret, r, "decrypt"));
  const keys = new Set<string>();
  if (letters.length >= FOR_KEYWORDS) for (let n = 2; n <= 12 && n * PER_KEY_LETTER <= letters.length; n++) for (const lang of ["en", "id"] as const) keys.add(keyOfLength(letters, n, lang));
  const some = letters.slice(0, 500);
  // Polishing takes time, so only for the ones that look like something already.
  const best = [...keys]
    .filter((k) => k.length > 1)
    .map((k) => ({ k, score: readsLike(resultOf(vigenere(some, k, "decrypt"))).score - k.length * 0.012 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
  for (const key of new Set(best.map(({ k }) => shortest(polish(some, k)))))
    // A longer keyword can bend any text into shape, so it has to do better.
    add("vigenere", key, resultOf(vigenere(secret, key, "decrypt")), key.length * 0.012);
  return guesses.sort((a, b) => b.score - a.score);
}

/** From here up a guess is as good as certain; below the second it is noise. */
export const SURE = 0.62;
export const MAYBE = 0.48;
