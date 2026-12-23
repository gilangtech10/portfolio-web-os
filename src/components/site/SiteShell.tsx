"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";
import { SiteTheme } from "@/components/SiteTheme";
import { profile } from "@/content/profile";
import { t, type Lang } from "@/lib/i18n";
import { saveLang } from "@/lib/site-lang";
import { useLang } from "@/lib/useLang";
import { Avatar } from "@/os/ui";

const nav = [
  { href: "/work", label: ["Projects", "Proyek"] },
  { href: "/resume", label: ["Resume", "CV"] },
  { href: "/journal", label: ["Journal", "Jurnal"] },
  { href: "/about", label: ["About", "Tentang"] },
] as const;

const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: "en", label: "EN", name: "English" },
  { id: "id", label: "ID", name: "Bahasa Indonesia" },
];

function LangSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  return (
    <div role="group" aria-label={t("Language", "Bahasa")} className={`not-framed flex shrink-0 rounded-full bg-black/[.06] p-0.5 dark:bg-white/[.1] ${className}`}>
      {LANGS.map((l) => (
        <button
          key={l.id}
          lang={l.id}
          onClick={() => saveLang(l.id)}
          aria-pressed={lang === l.id}
          aria-label={l.name}
          className={`h-7 rounded-full px-2.5 text-[12px] font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-accent pointer-coarse:h-9 pointer-coarse:px-3.5 ${lang === l.id ? "bg-win text-fg shadow-[0_1px_2px_rgba(0,0,0,.16)] dark:bg-white/[.2]" : "text-muted hover:text-fg"}`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

/** What is around every page of the site: the bar on top and the end of the page. */
export function SiteShell({ children }: { children: ReactNode }) {
  useLang();
  const here = useSelectedLayoutSegment();
  return (
    <div className="site min-h-dvh bg-win text-fg selection:bg-accent/30 dark:bg-[#0e0e10]">
      <SiteTheme />
      <header className="no-print sticky top-0 z-50 border-b border-line bg-win/80 backdrop-blur-xl backdrop-saturate-150 dark:bg-[#0e0e10]/80">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:gap-3 sm:px-6">
          <Link href="/" aria-label={t(`${profile.name}, home`, `${profile.name}, beranda`)} className="flex shrink-0 items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <Avatar size={30} className="rounded-full! border border-line" />
            <span className="text-[14.5px] font-semibold tracking-tight max-md:hidden">{profile.name}</span>
          </Link>
          <nav aria-label={t("Pages", "Halaman")} className="no-scrollbar mx-auto flex min-w-0 items-center overflow-x-auto text-[13.5px] font-medium sm:gap-1">
            {nav.map((n) => {
              const on = n.href === `/${here}`;
              return (
                <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={`shrink-0 rounded-full px-2.5 py-1.5 transition sm:px-3.5 ${on ? "bg-black/[.06] text-fg dark:bg-white/[.12]" : "text-muted hover:text-fg"}`}>
                  {t(n.label[0], n.label[1])}
                </Link>
              );
            })}
          </nav>
          <LangSwitch className="max-sm:hidden" />
          <Link href="/contact" className="shrink-0 rounded-full bg-accent px-3.5 py-1.5 text-[13px] font-semibold whitespace-nowrap text-accent-ink transition hover:opacity-90">
            {t("Contact", "Kontak")}
          </Link>
        </div>
      </header>

      <main>{children}</main>

      <footer className="no-print border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-5 px-4 py-8 text-[13px] text-muted sm:px-6">
          <p>
            © 2026 {profile.name} · {profile.location}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 font-medium">
            <LangSwitch className="sm:hidden" />
            {profile.socials.map((s) => (
              <a key={s.label} href={s.url} target="_blank" rel="noreferrer" className="hover:text-fg">
                {s.label}
              </a>
            ))}
            <Link href="/" className="not-framed hover:text-fg">
              {t("Open the desktop", "Buka desktop")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
