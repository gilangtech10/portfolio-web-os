"use client";

import Link from "next/link";
import { ProjectCover, ScreenArt } from "@/components/ProjectCover";
import { backdropOf } from "@/content/gallery";
import { projects, statusLabel, STATUS_COLOR } from "@/content/projects";
import type { Project } from "@/content/types";
import { t } from "@/lib/i18n";
import { I } from "@/os/icons";
import { PAGE, PageHead, useSitePage } from "./page";

function Stack({ project: p, className }: { project: Project; className: string }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-1.5">
      {p.stack.slice(0, 4).map((s) => (
        <li key={s} className={`rounded-full px-2.5 py-1 text-[12px] font-medium ${className}`}>
          {s}
        </li>
      ))}
    </ul>
  );
}

/** The current main project, across the page on its own colour. */
function Feature({ project: p }: { project: Project }) {
  return (
    <Link href={`/work/${p.slug}`} className="group mt-10 grid overflow-hidden rounded-[32px] text-white outline-none focus-visible:ring-4 focus-visible:ring-accent/50 md:grid-cols-[1fr_1.2fr]" style={{ background: backdropOf(p.slug, p.theme.bg) }}>
      <div className="relative z-10 flex flex-col items-start justify-center p-7 md:py-12 md:pr-2 md:pl-11">
        <p className="text-[13.5px] font-semibold text-white/80">
          {p.category} · {statusLabel(p.status)}
        </p>
        <h2 className="mt-2 text-[32px] leading-tight font-bold tracking-tight md:text-[42px]">{p.name}</h2>
        <p className="mt-2.5 text-[16px] leading-relaxed text-white/90 md:text-[17px]">{p.tagline}</p>
        <Stack project={p} className="bg-white/15 text-white" />
        <span className="mt-7 inline-flex items-center gap-1.5 rounded-full bg-white px-4.5 py-2 text-[14px] font-semibold text-[#1d1d1f]">
          {t("View case study", "Lihat studi kasus")} <I.chevronRight size={15} strokeWidth={2.4} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
      <div className="relative aspect-[16/10] transition-transform duration-500 ease-out group-hover:scale-[1.02] md:aspect-auto md:min-h-[400px]">
        <ScreenArt project={p} />
      </div>
    </Link>
  );
}

function Card({ project: p, index }: { project: Project; index: number }) {
  return (
    <Link href={`/work/${p.slug}`} className="group flex flex-col overflow-hidden rounded-[28px] bg-win-2 transition-shadow duration-300 outline-none hover:shadow-[0_18px_50px_rgba(0,0,0,.12)] focus-visible:ring-4 focus-visible:ring-accent/50 dark:bg-[#1c1c1e]">
      <div className="overflow-hidden">
        <ProjectCover project={p} index={index} variant="art" className="transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col items-start p-6 md:p-7">
        <p className="flex items-center gap-2 text-[13px] font-medium text-muted">
          <span className="size-2 rounded-full" style={{ background: STATUS_COLOR[p.status] }} />
          {statusLabel(p.status)} · {p.category} · {p.year}
        </p>
        <h2 className="mt-2 text-[24px] leading-tight font-bold tracking-tight">{p.name}</h2>
        <p className="mt-1.5 text-[15.5px] leading-relaxed text-muted">{p.tagline}</p>
        <Stack project={p} className="bg-black/[.05] text-fg/75 dark:bg-white/[.09]" />
      </div>
    </Link>
  );
}

export function WorkView() {
  useSitePage(() => t("Projects", "Proyek"));
  const [first, ...rest] = projects;
  return (
    <div className={PAGE}>
      <PageHead title={t("Projects", "Proyek")}>
        {t(
          "A commerce platform, a logistics ERP, a booking app demo, a price monitoring tool and an academic research project. Each case study covers the background, my responsibilities, the technology and the current status.",
          "Platform commerce, ERP logistik, demo aplikasi pemesanan, alat pemantau harga, dan proyek riset akademik. Setiap studi kasus memuat latar belakang, tanggung jawab saya, teknologi, dan status saat ini.",
        )}
      </PageHead>
      <Feature project={first} />
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {rest.map((p, i) => (
          <Card key={p.slug} project={p} index={i + 2} />
        ))}
      </div>
    </div>
  );
}
