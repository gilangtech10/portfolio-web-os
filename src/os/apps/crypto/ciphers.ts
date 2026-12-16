import { t as tr } from "@/lib/i18n";
/*
 * The three ciphers of the Cryptography app, with what they did along the way so it can be shown.
 * Nothing here touches the network: AES and the key derivation are the browser's own Web Crypto.
 */

export type Mode = "encrypt" | "decrypt";

/* ───────────────────────── Caesar and Vigenère ───────────────────────── */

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

const mod = (n: number) => ((n % 26) + 26) % 26;
export const letter = (n: number) => String.fromCharCode(65 + mod(n));

/** Moves every letter along the alphabet. `shiftOf` gets the how-manieth letter it is, not counting spaces and the like. */
function shiftText(text: string, mode: Mode, shiftOf: (nth: number) => { shift: number; key?: string }): Step[] {
  let nth = 0;
  return [...text].map((char) => {
    const base = /^[A-Z]$/.test(char) ? 65 : /^[a-z]$/.test(char) ? 97 : 0;
    if (!base) return { char, out: char, from: 0, to: 0, shift: null };
    const { shift, key } = shiftOf(nth++);
    const from = char.charCodeAt(0) - base;
    const to = mod(mode === "encrypt" ? from + shift : from - shift);
    return { char, out: String.fromCharCode(base + to), from, to, shift, key };
  });
}

export const caesar = (text: string, shift: number, mode: Mode) => shiftText(text, mode, () => ({ shift }));

/** The keyword is repeated over the letters; anything in it that isn't a letter is ignored. */
export function vigenere(text: string, keyword: string, mode: Mode) {
  const key = lettersOf(keyword);
  return shiftText(text, mode, (nth) => (key ? { shift: key.charCodeAt(nth % key.length) - 65, key: key[nth % key.length] } : { shift: 0 }));
}

export const lettersOf = (s: string) => s.toUpperCase().replace(/[^A-Z]/g, "");
export const resultOf = (steps: Step[]) => steps.map((s) => s.out).join("");

/** How often each letter turns up in English, A to Z, in percent. */
const ENGLISH = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2, 6.1, 7, 0.15, 0.77, 4, 2.4, 6.7, 7.5, 1.9, 0.095, 6, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2, 0.074];

/** Breaks Caesar by trying every key. `best` is the try whose letters look most like English. */
export function tryEveryShift(text: string) {
  const tries = Array.from({ length: 25 }, (_, i) => ({ shift: i + 1, text: resultOf(caesar(text, i + 1, "decrypt")) }));
  const oddness = (s: string) => {
    const only = lettersOf(s);
    return ENGLISH.reduce((sum, share, n) => {
      const expected = (share / 100) * only.length;
      return sum + (only.split(letter(n)).length - 1 - expected) ** 2 / expected;
    }, 0);
  };
  // With only a few letters the count says nothing.
  const best = lettersOf(text).length < 8 ? null : tries.reduce((a, b) => (oddness(b.text) < oddness(a.text) ? b : a)).shift;
  return { tries, best };
}

/* ───────────────────────── AES-256-CBC ───────────────────────── */

export const BLOCK = 16;
export const ROUNDS = 600_000;

type Bytes = Uint8Array<ArrayBuffer>;

export interface Block {
  plain: Bytes;
  /** How many of those bytes are padding. */
  pad: number;
  /** What it is mixed with first: the IV, or the block that came out before it. */
  mix: Bytes;
  cipher: Bytes;
}

export interface AesResult {
  output: string;
  salt: Bytes;
  iv: Bytes;
  key: Bytes;
  blocks: Block[];
}

/** Something the visitor can fix, in words they can read. */
export class CipherError extends Error {}

async function keyFrom(password: string, salt: Bytes): Promise<Bytes> {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ROUNDS }, base, 256));
}

const aesKey = (key: Bytes, use: "encrypt" | "decrypt") => crypto.subtle.importKey("raw", key, "AES-CBC", false, [use]);

/** Fills the last block up as AES-CBC does (PKCS#7): n bytes are missing, so n is written n times. */
function padded(plain: Uint8Array): Bytes {
  const pad = BLOCK - (plain.length % BLOCK);
  const out = new Uint8Array(plain.length + pad).fill(pad);
  out.set(plain);
  return out;
}

function trace(plain: Uint8Array, iv: Bytes, cipher: Bytes): Block[] {
  const full = padded(plain);
  return Array.from({ length: full.length / BLOCK }, (_, i) => {
    const at = i * BLOCK;
    return {
      plain: full.slice(at, at + BLOCK),
      pad: Math.max(0, Math.min(BLOCK, at + BLOCK - plain.length)),
      mix: i ? cipher.slice(at - BLOCK, at) : iv,
      cipher: cipher.slice(at, at + BLOCK),
    };
  });
}

const toBase64 = (b: Uint8Array) => {
  let s = "";
  for (const n of b) s += String.fromCharCode(n);
  return btoa(s);
};

function fromBase64(s: string): Bytes {
  try {
    return Uint8Array.from(atob(s.replace(/\s/g, "")), (c) => c.charCodeAt(0));
  } catch {
    throw new CipherError(tr("This isn't Base64 text. Paste the whole result of an encryption here.", "Ini bukan teks Base64. Tempel seluruh hasil enkripsi di sini."));
  }
}

/** The result is salt, IV and ciphertext in one, as Base64. Neither salt nor IV is a secret. */
export async function aesEncrypt(text: string, password: string): Promise<AesResult> {
  const salt = crypto.getRandomValues(new Uint8Array(BLOCK));
  const iv = crypto.getRandomValues(new Uint8Array(BLOCK));
  const key = await keyFrom(password, salt);
  const plain = new TextEncoder().encode(text);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-CBC", iv }, await aesKey(key, "encrypt"), plain));
  const all = new Uint8Array(BLOCK * 2 + cipher.length);
  all.set(salt);
  all.set(iv, BLOCK);
  all.set(cipher, BLOCK * 2);
  return { output: toBase64(all), salt, iv, key, blocks: trace(plain, iv, cipher) };
}

export async function aesDecrypt(text: string, password: string): Promise<AesResult> {
  const all = fromBase64(text);
  if (all.length < BLOCK * 3 || all.length % BLOCK) throw new CipherError(tr("This text is incomplete, or it wasn't encrypted with this app.", "Teks ini tidak lengkap, atau tidak dienkripsi dengan app ini."));
  const salt = all.slice(0, BLOCK);
  const iv = all.slice(BLOCK, BLOCK * 2);
  const cipher = all.slice(BLOCK * 2);
  const key = await keyFrom(password, salt);
  try {
    const plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-CBC", iv }, await aesKey(key, "decrypt"), cipher));
    return { output: new TextDecoder("utf-8", { fatal: true }).decode(plain), salt, iv, key, blocks: trace(plain, iv, cipher) };
  } catch {
    throw new CipherError(tr("Wrong password, or the text was changed on the way.", "Password salah, atau teksnya berubah di tengah jalan."));
  }
}
