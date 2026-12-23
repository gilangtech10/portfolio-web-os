"use client";

import { useEffect, type ReactNode } from "react";
import { profile } from "@/content/profile";
import { useSavedLang } from "@/components/SiteTheme";
import { useLang } from "@/lib/useLang";

/**
 * For the view of each page of the site: renders it again when the language changes, and gives the browser's tab its
 * title in that language. `title` is a function, so it is read in the language of the moment.
 */
export function useSitePage(title: () => string) {
  const lang = useLang();
  const words = title();
  useSavedLang();
  useEffect(() => {
    document.title = `${words} · ${profile.name}`;
  }, [words, lang]);
}

export function PageHead({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="max-w-3xl">
      <h1 className="text-[38px] leading-[1.08] font-bold tracking-[-0.025em] text-balance md:text-[54px]">{title}</h1>
      <p className="mt-4 text-[17px] leading-relaxed text-pretty text-muted md:text-[19px]">{children}</p>
    </header>
  );
}

export const PAGE = "mx-auto max-w-6xl px-4 pt-12 pb-20 sm:px-6 md:pt-16";
