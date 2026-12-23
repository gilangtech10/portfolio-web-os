"use client";

import { useEffect } from "react";
import { setLang } from "@/lib/i18n";
import { SETTINGS_KEY, savedLang, savedSettings } from "@/lib/site-lang";
import { useLang } from "@/lib/useLang";

/**
 * Keeps a page of the site in the desktop's theme and language. firstPaintScript sets the theme at first; this follows
 * a change made later, in another tab or in the desktop around the Browser app's frame.
 */
export function SiteTheme() {
  const lang = useLang();

  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const theme = savedSettings().state?.theme ?? "light";
      const dark = theme === "auto" ? system.matches : theme === "dark";
      document.documentElement.dataset.theme = dark ? "dark" : "light";
      // The bars of the visitor's own browser.
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0e0e10" : "#ffffff");
    };
    const stored = (e: StorageEvent) => {
      if (e.key !== SETTINGS_KEY && e.key !== null) return;
      apply();
      setLang(savedLang());
    };
    apply();
    window.addEventListener("storage", stored);
    system.addEventListener("change", apply);
    return () => {
      window.removeEventListener("storage", stored);
      system.removeEventListener("change", apply);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return null;
}

/**
 * Changes the page to the chosen language. The server writes English and React expects to find just that, so this goes
 * in the page itself: its effects run last, after the bar around it, once everything is up.
 */
export function useSavedLang() {
  useEffect(() => {
    setLang(savedLang());
    const shown = requestAnimationFrame(() => delete document.documentElement.dataset.langWait);
    return () => cancelAnimationFrame(shown);
  }, []);
}

/** For a page that has no view of its own. */
export function SavedLang() {
  useSavedLang();
  return null;
}
