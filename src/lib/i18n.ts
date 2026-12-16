/*
 * Two languages: English and Indonesian.
 *
 * The language lives in one module-level value, so plain functions (menus built in a click handler,
 * notifications, content files) can read it as well as components. When it changes, the OS remounts
 * its tree (see OS.tsx), so nothing needs to subscribe to it one by one. The server always renders
 * English.
 *
 * - t("Open", "Buka") for a string in the interface.
 * - localized(en, id) for a content object: reading a property gives the current language's value.
 * - merge(en, partialId) builds the Indonesian object from the English one, so it only has to name
 *   what is said differently (no stack names, links or colours twice).
 */

export type Lang = "en" | "id";
export type LangPref = Lang | "auto";

let current: Lang = "en";
const listeners = new Set<() => void>();

export const getLang = () => current;

export function setLang(lang: Lang) {
  if (lang === current) return;
  current = lang;
  listeners.forEach((f) => f());
}

/** For useLang (useLang.ts), kept apart so server code can import this file without React's hooks. */
export function subscribeLang(f: () => void) {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
}

/** Indonesian when the visitor's browser puts it before English, English otherwise. */
export function browserLang(): Lang {
  if (typeof navigator === "undefined") return "en";
  for (const l of navigator.languages ?? [navigator.language]) {
    const code = l.toLowerCase();
    if (code.startsWith("id") || code.startsWith("in")) return "id";
    if (code.startsWith("en")) return "en";
  }
  return "en";
}

export const resolveLang = (pref: LangPref): Lang => (pref === "auto" ? browserLang() : pref);

/** For Intl and toLocale*String. */
export const locale = () => (current === "id" ? "id-ID" : "en-US");
/** Day before month in English too (16 Dec 2026), as en-GB writes it. */
export const dayFirstLocale = () => (current === "id" ? "id-ID" : "en-GB");

/** Runs `fn` as if `lang` were the language, for data built once per language (see finder/files.ts). */
export function inLang<T>(lang: Lang, fn: () => T): T {
  const was = current;
  current = lang;
  try {
    return fn();
  } finally {
    current = was;
  }
}

/** The same thing built once for each language; reading it gives the current one. */
export function perLang<T extends object>(build: () => T): T {
  return localized(inLang("en", build), inLang("id", build));
}

/** A string in the interface, in the current language. */
export const t = (en: string, id: string) => (current === "id" ? id : en);

/** Reads through to the current language's object. Both must have the same shape. */
export function localized<T extends object>(en: T, id: T): T {
  return new Proxy(en, {
    get: (_, key) => {
      const target = current === "id" ? id : en;
      const v = Reflect.get(target, key);
      // Array methods called on the proxy must run on the chosen array.
      return typeof v === "function" && Array.isArray(target) ? v.bind(target) : v;
    },
  });
}

export type DeepPartial<T> = T extends (infer U)[] ? DeepPartial<U>[] : T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;

/** `base` with `patch` laid over it. Arrays are merged item by item; a missing item keeps the base's. */
export function merge<T>(base: T, patch: DeepPartial<T> | undefined): T {
  if (patch === undefined) return base;
  if (Array.isArray(base)) {
    const p = patch as unknown[];
    return base.map((item, i) => merge(item, p[i] as DeepPartial<typeof item>)) as T;
  }
  if (base && typeof base === "object") {
    const out = { ...base } as Record<string, unknown>;
    for (const [k, v] of Object.entries(patch as object)) out[k] = merge((base as Record<string, unknown>)[k], v as never);
    return out as T;
  }
  return patch as T;
}
