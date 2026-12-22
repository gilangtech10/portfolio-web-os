import { t as tr } from "@/lib/i18n";

/*
 * What protects data today. AES, the hashes and the key derivation are the browser's own Web Crypto, and nothing
 * here touches the network.
 */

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

/** The password as a key: slow on purpose, so guessing takes long. */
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


/* ───────────────────────── Files: AES-256-GCM ───────────────────────── */

/** The first bytes of a file made here. */
const MAGIC = new TextEncoder().encode("GOSLOCK1");
const GCM_IV = 12;
export const MAX_FILE = 50 * 1024 * 1024;

export interface NamedFile {
  name: string;
  blob: Blob;
}

const join = (...parts: Uint8Array[]): Bytes => {
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    all.set(p, at);
    at += p.length;
  }
  return all;
};

export const isLocked = (b: Uint8Array) => MAGIC.every((n, i) => b[i] === n);

/** GCM also notices any change to the file. Its name is locked up with it. */
export async function lockFile(file: File, password: string): Promise<NamedFile> {
  const salt = crypto.getRandomValues(new Uint8Array(BLOCK));
  const iv = crypto.getRandomValues(new Uint8Array(GCM_IV));
  const key = await crypto.subtle.importKey("raw", await keyFrom(password, salt), "AES-GCM", false, ["encrypt"]);
  const name = new TextEncoder().encode(file.name).slice(0, 65535);
  const plain = join(new Uint8Array([name.length >> 8, name.length & 255]), name, new Uint8Array(await file.arrayBuffer()));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain));
  return { name: `${file.name}.locked`, blob: new Blob([join(MAGIC, salt, iv, cipher)]) };
}

export async function unlockFile(file: File, password: string): Promise<NamedFile> {
  const all = new Uint8Array(await file.arrayBuffer());
  if (!isLocked(all)) throw new CipherError(tr("This file wasn't locked with this app.", "File ini tidak dikunci dengan app ini."));
  const salt = all.slice(MAGIC.length, MAGIC.length + BLOCK);
  const iv = all.slice(MAGIC.length + BLOCK, MAGIC.length + BLOCK + GCM_IV);
  const key = await crypto.subtle.importKey("raw", await keyFrom(password, salt), "AES-GCM", false, ["decrypt"]);
  try {
    const plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, all.slice(MAGIC.length + BLOCK + GCM_IV)));
    const length = plain[0] * 256 + plain[1];
    return { name: new TextDecoder().decode(plain.slice(2, 2 + length)), blob: new Blob([plain.slice(2 + length)]) };
  } catch {
    throw new CipherError(tr("Wrong password, or the file was changed.", "Password salah, atau filenya berubah."));
  }
}

/* ───────────────────────── Hashes ───────────────────────── */

export const HASHES = ["SHA-256", "SHA-384", "SHA-512", "SHA-1"] as const;
export type Hash = (typeof HASHES)[number];

export const hashOf = async (kind: Hash, data: string | ArrayBuffer) => new Uint8Array(await crypto.subtle.digest(kind, typeof data === "string" ? new TextEncoder().encode(data) : data));
export const toHex = (b: Uint8Array) => Array.from(b, (n) => n.toString(16).padStart(2, "0")).join("");
export const bitsOf = (b: Uint8Array) => [...b].flatMap((n) => Array.from({ length: 8 }, (_, i) => (n >> (7 - i)) & 1));

/* ───────────────────────── Passwords ───────────────────────── */

/** Among the first a cracker tries, whatever their length. */
const COMMON = /^(password|passw0rd|admin|welcome|qwerty|iloveyou|letmein|monkey|dragon|sayang|bismillah|indonesia|rahasia|jakarta|kucing|ganteng|cantik|anjing|cinta|doraemon|master|login|test)[\d!@#.]{0,5}$/i;
const SEQUENCES = "abcdefghijklmnopqrstuvwxyz 01234567890 qwertyuiop asdfghjkl zxcvbnm".split(" ");

export interface Strength {
  /** How many guesses, as a power of two. */
  bits: number;
  common: boolean;
  /** Runs such as "abcd", "1234" or "aaaa", which add next to nothing. */
  patterns: boolean;
}

export function strengthOf(password: string): Strength {
  const kinds: [RegExp, number][] = [[/[a-z]/, 26], [/[A-Z]/, 26], [/\d/, 10], [/[^A-Za-z\d]/, 33]];
  const pool = kinds.reduce((n, [re, size]) => n + (re.test(password) ? size : 0), 0);
  if (!pool) return { bits: 0, common: false, patterns: false };
  const low = password.toLowerCase();
  // A character that only follows on from the one before it counts for a single bit.
  let free = 0;
  for (let i = 1; i < low.length; i++) if (low[i] === low[i - 1] || SEQUENCES.some((s) => s.includes(low.slice(i - 1, i + 1)))) free++;
  const common = COMMON.test(password);
  const bits = common ? 12 : (password.length - free) * Math.log2(pool) + free;
  return { bits, common, patterns: free >= 3 };
}

const SETS = { lower: "abcdefghijkmnopqrstuvwxyz", upper: "ABCDEFGHJKLMNPQRSTUVWXYZ", digits: "23456789", signs: "!@#$%&*+-=?" };
export type CharSet = keyof typeof SETS;

/** From the browser's own source of randomness, without favouring any character, and without ones that look alike. */
export function makePassword(length: number, sets: CharSet[]) {
  const pool = sets.map((s) => SETS[s]).join("");
  if (!pool) return "";
  const limit = Math.floor(256 / pool.length) * pool.length;
  let out = "";
  while (out.length < length) for (const n of crypto.getRandomValues(new Uint8Array(length * 2))) if (n < limit && out.length < length) out += pool[n % pool.length];
  return out;
}

/* ───────────────────────── RSA, with numbers small enough to follow ───────────────────────── */

export const PRIMES = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** base^exp mod m, by squaring. */
export function powMod(base: number, exp: number, m: number) {
  let out = BigInt(1);
  let b = BigInt(base) % BigInt(m);
  for (let e = exp; e > 0; e = Math.floor(e / 2)) {
    if (e % 2) out = (out * b) % BigInt(m);
    b = (b * b) % BigInt(m);
  }
  return Number(out);
}

/** The public key is (n, e), the private one d. */
export function rsaKeys(p: number, q: number) {
  const n = p * q;
  const phi = (p - 1) * (q - 1);
  const e = [17, 5, 7, 11, 13, 19, 23, 29, 3].find((x) => x < phi && gcd(x, phi) === 1)!;
  let d = 1;
  while ((d * e) % phi !== 1) d++;
  return { n, phi, e, d };
}
