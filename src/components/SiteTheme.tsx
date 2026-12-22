"use client";

import { useEffect } from "react";

const KEY = "gilang-os-settings";

/** The theme chosen on the desktop, straight from storage: these pages don't load the desktop's own store. */
function chosen(): string {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}").state?.theme ?? "light";
  } catch {
    return "light";
  }
}

/**
 * Keeps a page of the site in the desktop's theme. firstPaintScript sets it at first; this follows a change
 * made later, in another tab or in the desktop around the Browser app's frame.
 */
export function SiteTheme() {
  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const theme = chosen();
      const dark = theme === "auto" ? system.matches : theme === "dark";
      document.documentElement.dataset.theme = dark ? "dark" : "light";
      // The bars of the visitor's own browser.
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0e0e10" : "#ffffff");
    };
    const stored = (e: StorageEvent) => (e.key === KEY || e.key === null) && apply();
    apply();
    window.addEventListener("storage", stored);
    system.addEventListener("change", apply);
    return () => {
      window.removeEventListener("storage", stored);
      system.removeEventListener("change", apply);
    };
  }, []);
  return null;
}
