"use client";

import Link from "next/link";
import { backdropOf, shotSrc } from "@/content/gallery";
import { articles, formatDate } from "@/content/journal";
import { getProject } from "@/content/projects";
import type { Article } from "@/content/types";
import { t } from "@/lib/i18n";
import { PAGE, PageHead, useSitePage } from "./page";

/** The screen the article is about, on its project's colour. */
function Cover({ article: a, className }: { article: Article; className: string }) {
  const { project, shot } = a.cover;
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: backdropOf(project, getProject(project)!.theme.bg) }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-compressed AVIF, see content/gallery.ts */}
      <img
        src={shotSrc(project, shot, true)}
        srcSet={`${shotSrc(project, shot, true)} 720w, ${shotSrc(project, shot)} 1920w`}
        sizes="(max-width: 768px) 90vw, 560px"
        alt=""
        width={1920}
        height={1080}
        decoding="async"
        className="absolute top-[13%] left-[9%] w-[104%] max-w-none rounded-[10px] bg-white shadow-[0_16px_44px_rgba(0,0,0,.35)] transition-transform duration-500 ease-out group-hover:-translate-x-1 group-hover:-translate-y-1"
      />
    </div>
  );
}

function Meta({ article: a }: { article: Article }) {
  return (
    <p className="mt-auto pt-5 text-[13.5px] text-muted">
      <time dateTime={a.date}>{formatDate(a.date)}</time> · {a.readTime}
    </p>
  );
}

const card = "group overflow-hidden rounded-[28px] bg-win-2 transition-shadow duration-300 outline-none hover:shadow-[0_18px_50px_rgba(0,0,0,.12)] focus-visible:ring-4 focus-visible:ring-accent/50 dark:bg-[#1c1c1e]";

export function JournalView() {
  useSitePage(() => t("Journal", "Jurnal"));
  const [latest, ...rest] = articles;
  return (
    <div className={PAGE}>
      <PageHead title={t("Journal", "Jurnal")}>
        {t(
          "Technical articles based on my own projects, covering API integration, ERP workflow design and research on headless commerce.",
          "Artikel teknis dari proyek yang saya kerjakan, mencakup integrasi API, perancangan alur kerja ERP, dan riset headless commerce.",
        )}
      </PageHead>

      <Link href={`/journal/${latest.slug}`} className={`${card} mt-10 grid md:grid-cols-[1.15fr_1fr]`}>
        <Cover article={latest} className="aspect-[16/10] md:aspect-auto md:min-h-[360px]" />
        <div className="flex flex-col p-6 md:p-10">
          <p className="text-[13.5px] font-semibold text-accent">{latest.category}</p>
          <h2 className="mt-2 text-[25px] leading-[1.18] font-bold tracking-tight text-balance md:text-[31px]">{latest.title}</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-muted">{latest.excerpt}</p>
          <Meta article={latest} />
        </div>
      </Link>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {rest.map((a) => (
          <Link key={a.slug} href={`/journal/${a.slug}`} className={`${card} flex flex-col`}>
            <Cover article={a} className="aspect-[16/9]" />
            <div className="flex flex-1 flex-col p-6 md:p-7">
              <p className="text-[13.5px] font-semibold text-accent">{a.category}</p>
              <h2 className="mt-1.5 text-[21px] leading-snug font-bold tracking-tight text-balance">{a.title}</h2>
              <p className="mt-2 text-[15.5px] leading-relaxed text-muted">{a.excerpt}</p>
              <Meta article={a} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
