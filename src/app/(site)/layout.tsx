import type { ReactNode } from "react";
import Link from "next/link";
import { profile } from "@/content/profile";

const nav = [
  { href: "/work", label: "Projects" },
  { href: "/journal", label: "Journal" },
  { href: "/resume", label: "Résumé" },
  { href: "/about", label: "About" },
];

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div data-theme="dark" className="min-h-dvh bg-[#0e0e10] text-fg selection:bg-accent/40">
      <header className="no-print sticky top-0 z-50 border-b border-line bg-[#0e0e10]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-6">
          <Link href="/" className="flex items-center gap-2.5 font-mono text-[11px] font-semibold tracking-[0.2em] text-fg">
            <span className="grid h-[18px] place-items-center rounded bg-white px-1 text-[8.5px] font-black tracking-tight text-black">{profile.initials}</span>
            <span className="max-sm:hidden">{profile.name.toUpperCase()} / PORTFOLIO</span>
          </Link>
          <nav className="flex items-center gap-1 text-[13px]">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="rounded-md px-2.5 py-1 text-muted transition hover:bg-hover hover:text-fg max-sm:[&:nth-child(4)]:hidden">
                {n.label}
              </Link>
            ))}
            <Link href="/contact" className="ml-1 rounded-full bg-white px-3 py-1 font-semibold text-black transition hover:bg-white/85">
              Contact ↗
            </Link>
          </nav>
        </div>
      </header>

      <main>{children}</main>

      <footer className="no-print border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center">
          <div>
            <div className="font-mono text-[11px] tracking-[0.2em] text-muted">© 2026 {profile.name.toUpperCase()} / {profile.location.toUpperCase()}</div>
            <div className="mt-1 text-[12px] text-faint">Project case studies and journal articles are still being written.</div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[13px]">
            <Link href="/" className="rounded-full border border-line-strong px-3 py-1.5 text-fg hover:bg-hover">
              ← Back to the desktop
            </Link>
            <Link href="/contact" className="font-semibold text-fg hover:underline">
              Let&apos;s talk ↗
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
