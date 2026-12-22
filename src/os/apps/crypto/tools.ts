"use client";

import { create } from "zustand";
import { useOS } from "../../store";
import { t } from "@/lib/i18n";

export type ToolId = "caesar" | "atbash" | "vigenere" | "rail" | "enigma" | "aes" | "rsa" | "breaker" | "hash" | "passwords" | "codes" | "challenges";

export interface Tool {
  id: ToolId;
  readonly name: string;
  /** When it is from, or what it is for. */
  readonly tag: string;
  readonly about: string;
  /** What it looks like on its card. */
  glyph: string;
  colors: readonly [string, string];
  /** How well it keeps a secret today, out of 4. */
  strength?: number;
}

/* Names and texts are getters: they are read in the language of the moment. */
export const TOOLS: Record<ToolId, Tool> = {
  caesar: {
    id: "caesar", name: "Caesar", glyph: "A→D", colors: ["#f08a4b", "#c4441c"], strength: 0,
    get tag() { return t("50 BC", "50 SM"); },
    get about() { return t("Every letter moves the same number of places. Turn the wheel to choose how many.", "Setiap huruf bergeser sejumlah tempat yang sama. Putar rodanya untuk memilih berapa."); },
  },
  atbash: {
    id: "atbash", name: "Atbash", glyph: "A⇄Z", colors: ["#e2a13a", "#a5600f"], strength: 0,
    get tag() { return t("600 BC", "600 SM"); },
    get about() { return t("The alphabet in a mirror: A becomes Z, B becomes Y. There is no key at all.", "Alfabet di depan cermin: A menjadi Z, B menjadi Y. Tidak ada kunci sama sekali."); },
  },
  vigenere: {
    id: "vigenere", name: "Vigenère", glyph: "KEY", colors: ["#d9577c", "#8c2049"], strength: 1,
    tag: "1553",
    get about() { return t("A keyword gives every letter a shift of its own. It was called unbreakable for 300 years.", "Kata kunci memberi setiap huruf pergeserannya sendiri. Selama 300 tahun dianggap tidak bisa dipecahkan."); },
  },
  rail: {
    id: "rail", name: "Rail Fence", glyph: "╱╲╱", colors: ["#4f9d8b", "#1d5a52"], strength: 0,
    get tag() { return t("US Civil War", "Perang Saudara AS"); },
    get about() { return t("The letters stay the same and only change places: written in a zigzag, read row by row.", "Hurufnya tetap, hanya tempatnya yang berubah: ditulis zigzag, dibaca baris demi baris."); },
  },
  enigma: {
    id: "enigma", name: "Enigma", glyph: "⌨", colors: ["#6b6f7d", "#24262f"], strength: 1,
    get tag() { return t("World War II", "Perang Dunia II"); },
    get about() { return t("Three rotors that turn with every key, wired as in the real machine. Press a key and see which lamp lights up.", "Tiga rotor yang berputar di setiap ketukan, dengan kabel seperti mesin aslinya. Tekan tombol dan lihat lampu mana yang menyala."); },
  },
  aes: {
    id: "aes", name: "AES-256", glyph: "256", colors: ["#4a7dff", "#1b2f94"], strength: 4,
    get tag() { return t("Today", "Masa kini"); },
    get about() { return t("The standard that protects real data. Lock a text or a file with a password, or send a secret by link.", "Standar yang melindungi data sungguhan. Kunci teks atau file dengan password, atau kirim rahasia lewat link."); },
  },
  rsa: {
    id: "rsa", name: "RSA", glyph: "p×q", colors: ["#8d63e8", "#3f2190"], strength: 3,
    tag: "1977",
    get about() { return t("Two keys: anyone can lock with the public one, only the private one unlocks. Here with numbers small enough to follow.", "Dua kunci: siapa pun bisa mengunci dengan kunci publik, hanya kunci privat yang bisa membuka. Di sini dengan angka yang cukup kecil untuk diikuti."); },
  },
  breaker: {
    id: "breaker", glyph: "?!", colors: ["#e8703a", "#7a1f2b"],
    get name() { return t("Code Breaker", "Pemecah Sandi"); },
    get tag() { return t("No key needed", "Tanpa kunci"); },
    get about() { return t("Paste a secret made with one of the old ciphers. It finds the method and the key by itself, in English and Indonesian.", "Tempel rahasia dari salah satu sandi lama. Metode dan kuncinya ditemukan sendiri, dalam bahasa Inggris dan Indonesia."); },
  },
  hash: {
    id: "hash", glyph: "#", colors: ["#2fa39a", "#0f4f5e"],
    get name() { return t("Hash", "Hash"); },
    get tag() { return t("Fingerprints", "Sidik jari"); },
    get about() { return t("A fingerprint of any text or file. Change one letter and half of it changes, and there is no way back.", "Sidik jari dari teks atau file apa pun. Ubah satu huruf dan separuhnya berubah, dan tidak ada jalan kembali."); },
  },
  passwords: {
    id: "passwords", glyph: "•••", colors: ["#3f9b57", "#14502c"],
    get name() { return t("Passwords", "Password"); },
    get tag() { return t("Test & create", "Uji & buat"); },
    get about() { return t("How long a password would hold, and a generator for ones that do.", "Seberapa lama sebuah password bertahan, dan pembuat password yang kuat."); },
  },
  codes: {
    id: "codes", glyph: "·−", colors: ["#5b86b8", "#22406b"],
    get name() { return t("Morse & Codes", "Morse & Kode"); },
    get tag() { return t("Listen", "Dengarkan"); },
    get about() { return t("Morse you can hear, binary, hex and Base64. They hide nothing: anyone who knows the code can read them.", "Morse yang bisa didengar, biner, hex, dan Base64. Tidak menyembunyikan apa pun: siapa saja yang tahu kodenya bisa membacanya."); },
  },
  challenges: {
    id: "challenges", glyph: "★", colors: ["#f0b43c", "#b8541a"],
    get name() { return t("Challenges", "Tantangan"); },
    get tag() { return t("6 secrets", "6 rahasia"); },
    get about() { return t("Six secrets, each harder than the last. Use anything in this app to read them.", "Enam rahasia, makin lama makin sulit. Pakai apa saja di app ini untuk membacanya."); },
  },
};

export const CIPHERS: ToolId[] = ["caesar", "atbash", "vigenere", "rail", "enigma", "aes", "rsa"];
export const HELPERS: ToolId[] = ["hash", "passwords", "codes"];

export const sample = () => t("Meet me at the station at noon", "Sampai jumpa di stasiun jam dua belas siang");

interface Lab {
  /** The tool in the desktop window. The phone has a screen for each. */
  tool: ToolId;
  /** The message as last typed: it comes along to the next cipher. */
  message: string | null;
  /** What was sent to the code breaker, and a secret that came with a link. */
  toBreak: string;
  received: string | null;
}

export const useLab = create<Lab>(() => ({ tool: "caesar", message: null, toBreak: "", received: null }));

export function openTool(tool: ToolId) {
  if (window.matchMedia("(max-width: 767px)").matches) useOS.getState().open("cipher", tool, TOOLS[tool].name);
  else {
    useLab.setState({ tool });
    useOS.getState().open("crypto");
  }
}

export function breakIt(secret: string) {
  useLab.setState({ toBreak: secret });
  openTool("breaker");
}
