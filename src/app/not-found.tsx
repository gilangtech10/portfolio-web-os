"use client";

import Link from "next/link";
import { SiteTheme, useSavedLang } from "@/components/SiteTheme";
import { t } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

export default function NotFound() {
  useLang();
  useSavedLang();
  return (
    <div className="grid min-h-dvh place-items-center bg-win-2 px-6 text-fg dark:bg-[#0e0e10]">
      <SiteTheme />
      <div className="w-full max-w-lg overflow-hidden rounded-[22px] bg-win shadow-[var(--shadow-win)]">
        <div className="flex h-10 items-center gap-2 border-b border-line bg-titlebar px-4">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
          <span className="flex-1 text-center text-[13px] font-semibold text-muted">404</span>
        </div>
        <div className="p-8">
          <h1 className="text-[34px] leading-tight font-bold tracking-tight">{t("Page not found", "Halaman tidak ditemukan")}</h1>
          <p className="mt-3 text-muted">{t("The address may be incorrect, or the page may have been moved.", "Alamatnya mungkin salah, atau halamannya telah dipindahkan.")}</p>
          <div className="mt-6 flex gap-2">
            <Link href="/" className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-ink">
              {t("Open the desktop", "Buka desktop")}
            </Link>
            <Link href="/work" className="rounded-full border border-line-strong px-4 py-2 text-sm">
              {t("View projects", "Lihat proyek")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
