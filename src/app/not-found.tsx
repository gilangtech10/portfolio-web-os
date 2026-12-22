import Link from "next/link";
import { SiteTheme } from "@/components/SiteTheme";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-win-2 px-6 text-fg dark:bg-[#0e0e10]">
      <SiteTheme />
      <div className="w-full max-w-lg overflow-hidden rounded-xl bg-win shadow-[var(--shadow-win)]">
        <div className="flex h-10 items-center gap-2 border-b border-line bg-titlebar px-4">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
          <span className="flex-1 text-center text-[13px] font-semibold text-muted">Finder · Missing file</span>
        </div>
        <div className="p-8">
          <div className="font-mono text-[11px] tracking-[0.18em] text-muted">SYSTEM / FILE NOT FOUND · 404</div>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">This file isn&apos;t here.</h1>
          <p className="mt-3 text-muted">The address may have changed, or the file was never part of this collection.</p>
          <pre className="mt-6 rounded-lg bg-code p-4 font-mono text-[12px] text-muted">
            {`$ ls ./this-page\nls: ./this-page: No such file or directory`}
          </pre>
          <div className="mt-6 flex gap-2">
            <Link href="/" className="rounded-lg bg-accent px-3.5 py-2 text-sm font-semibold text-accent-ink">
              ← Return to the desktop
            </Link>
            <Link href="/work" className="rounded-lg border border-line-strong px-3.5 py-2 text-sm">
              Browse projects
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
