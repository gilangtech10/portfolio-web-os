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
    get about() { return t("Shifts every letter by the same number of positions. Turn the wheel to set the shift.", "Menggeser setiap huruf dengan jumlah posisi yang sama. Putar roda untuk mengatur pergeseran."); },
  },
  atbash: {
    id: "atbash", name: "Atbash", glyph: "A⇄Z", colors: ["#e2a13a", "#a5600f"], strength: 0,
    get tag() { return t("600 BC", "600 SM"); },
    get about() { return t("Reverses the alphabet, so A becomes Z and B becomes Y. It does not use a key.", "Membalik urutan alfabet, sehingga A menjadi Z dan B menjadi Y. Metode ini tidak menggunakan kunci."); },
  },
  vigenere: {
    id: "vigenere", name: "Vigenère", glyph: "KEY", colors: ["#d9577c", "#8c2049"], strength: 1,
    tag: "1553",
    get about() { return t("Uses a keyword to give each letter a different shift. It was considered unbreakable for about 300 years.", "Menggunakan kata kunci untuk memberi setiap huruf pergeseran berbeda. Selama sekitar 300 tahun dianggap tidak dapat dipecahkan."); },
  },
  rail: {
    id: "rail", name: "Rail Fence", glyph: "╱╲╱", colors: ["#4f9d8b", "#1d5a52"], strength: 0,
    get tag() { return t("US Civil War", "Perang Saudara AS"); },
    get about() { return t("Changes the order of the letters. The text is written in a zigzag and read row by row.", "Mengubah urutan huruf. Teks ditulis secara zigzag, lalu dibaca baris demi baris."); },
  },
  enigma: {
    id: "enigma", name: "Enigma", glyph: "⌨", colors: ["#6b6f7d", "#24262f"], strength: 1,
    get tag() { return t("World War II", "Perang Dunia II"); },
    get about() { return t("A simulation of the Enigma machine with three rotors and the original wiring. Press a key to see the encrypted letter.", "Simulasi mesin Enigma dengan tiga rotor dan susunan kabel aslinya. Tekan tombol untuk melihat huruf hasil enkripsi."); },
  },
  aes: {
    id: "aes", name: "AES-256", glyph: "256", colors: ["#4a7dff", "#1b2f94"], strength: 4,
    get tag() { return t("Today", "Masa kini"); },
    get about() { return t("The current standard for data encryption. Encrypt text or files with a password, or share an encrypted message by link.", "Standar enkripsi data yang digunakan saat ini. Enkripsi teks atau file dengan password, atau bagikan pesan terenkripsi melalui link."); },
  },
  rsa: {
    id: "rsa", name: "RSA", glyph: "p×q", colors: ["#8d63e8", "#3f2190"], strength: 3,
    tag: "1977",
    get about() { return t("Encrypts with a public key and decrypts with a private key. This example uses small numbers so each step can be followed.", "Mengenkripsi dengan kunci publik dan mendekripsi dengan kunci privat. Contoh ini menggunakan angka kecil agar setiap langkah mudah diikuti."); },
  },
  breaker: {
    id: "breaker", glyph: "?!", colors: ["#e8703a", "#7a1f2b"],
    get name() { return t("Code Breaker", "Pemecah Sandi"); },
    get tag() { return t("No key needed", "Tanpa kunci"); },
    get about() { return t("Analyses text encrypted with a classical cipher and identifies the method and key. Supports English and Indonesian.", "Menganalisis teks yang dienkripsi dengan sandi klasik, lalu menentukan metode dan kuncinya. Mendukung bahasa Inggris dan Indonesia."); },
  },
  hash: {
    id: "hash", glyph: "#", colors: ["#2fa39a", "#0f4f5e"],
    get name() { return t("Hash", "Hash"); },
    get tag() { return t("Fingerprints", "Sidik jari"); },
    get about() { return t("Creates a unique fingerprint of a text or file. A one-letter change alters about half of the result, and the process cannot be reversed.", "Membuat sidik jari unik dari teks atau file. Perubahan satu huruf mengubah sekitar separuh hasilnya, dan prosesnya tidak dapat dibalik."); },
  },
  passwords: {
    id: "passwords", glyph: "•••", colors: ["#3f9b57", "#14502c"],
    get name() { return t("Passwords", "Password"); },
    get tag() { return t("Test & create", "Uji & buat"); },
    get about() { return t("Estimates how long a password would resist an attack and generates strong passwords.", "Memperkirakan ketahanan password terhadap serangan dan membuat password yang kuat."); },
  },
  codes: {
    id: "codes", glyph: "·−", colors: ["#5b86b8", "#22406b"],
    get name() { return t("Morse & Codes", "Morse & Kode"); },
    get tag() { return t("Listen", "Dengarkan"); },
    get about() { return t("Converts text to Morse, binary, hex and Base64. These are encodings and do not protect the content.", "Mengubah teks ke Morse, biner, hex, dan Base64. Format ini hanya pengodean dan tidak melindungi isi pesan."); },
  },
  challenges: {
    id: "challenges", glyph: "★", colors: ["#f0b43c", "#b8541a"],
    get name() { return t("Challenges", "Tantangan"); },
    get tag() { return t("6 secrets", "6 rahasia"); },
    get about() { return t("Six encrypted messages of increasing difficulty, to be solved with the tools in this app.", "Enam pesan terenkripsi dengan tingkat kesulitan meningkat, untuk dipecahkan dengan alat di aplikasi ini."); },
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
