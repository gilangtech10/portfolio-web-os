import { resolveLang, setLang, type Lang, type LangPref } from "./i18n";

/** Where the desktop keeps its settings (os/store.ts). The pages of the site read them without loading its store. */
export const SETTINGS_KEY = "gilang-os-settings";

interface Saved {
  state?: { theme?: string; language?: LangPref };
  version?: number;
}

export function savedSettings(): Saved {
  try {
    return (JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "null") as Saved | null) ?? {};
  } catch {
    return {};
  }
}

/** The language chosen on the desktop or on these pages. Before version 6 "auto" was the default and nobody's choice. */
export function savedLang(): Lang {
  const { state, version = 0 } = savedSettings();
  const pref = state?.language ?? "en";
  return resolveLang(pref === "auto" && version < 6 ? "en" : pref);
}

/** Picks the language here, for the desktop as well. */
export function saveLang(language: Lang) {
  const saved = savedSettings();
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 6, ...saved, state: { ...saved.state, language } }));
  } catch {
    // Storage is blocked: only this page changes.
  }
  setLang(language);
}
