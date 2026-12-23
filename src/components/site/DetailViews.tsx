"use client";

import Link from "next/link";
import { ArticleView } from "@/components/ArticleView";
import { ProjectDetail } from "@/components/ProjectDetail";
import { articles, getArticle } from "@/content/journal";
import { getProject, projects } from "@/content/projects";
import { t } from "@/lib/i18n";
import { I } from "@/os/icons";
import { useSitePage } from "./page";

const back = "inline-flex items-center gap-1 text-[14px] font-medium text-accent hover:underline";

function Next({ href, label, title }: { href: string; label: string; title: string }) {
  return (
    <Link href={href} className="group flex items-center justify-between gap-6 rounded-[24px] bg-win-2 p-6 transition hover:bg-black/[.06] dark:bg-[#1c1c1e] dark:hover:bg-white/[.1]">
      <span>
        <span className="block text-[13px] text-muted">{label}</span>
        <span className="mt-0.5 block text-[19px] leading-snug font-bold tracking-tight">{title}</span>
      </span>
      <I.chevronRight size={20} className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/** The server has checked that there is one by this name. */
export function ProjectPageView({ slug }: { slug: string }) {
  const project = getProject(slug)!;
  useSitePage(() => project.name);
  const next = projects[(projects.findIndex((p) => p.slug === slug) + 1) % projects.length];
  return (
    <>
      <div className="mx-auto max-w-4xl px-6 pt-10">
        <Link href="/work" className={back}>
          <I.chevronLeft size={16} /> {t("All projects", "Semua proyek")}
        </Link>
      </div>
      <ProjectDetail project={project} footer={<Next href={`/work/${next.slug}`} label={t("Next project", "Proyek berikutnya")} title={next.name} />} />
    </>
  );
}

export function ArticlePageView({ slug }: { slug: string }) {
  const article = getArticle(slug)!;
  useSitePage(() => article.title);
  const next = articles[(articles.findIndex((a) => a.slug === slug) + 1) % articles.length];
  return (
    <>
      <div className="mx-auto max-w-2xl px-6 pt-10">
        <Link href="/journal" className={back}>
          <I.chevronLeft size={16} /> {t("All articles", "Semua artikel")}
        </Link>
      </div>
      <ArticleView article={article} footer={<Next href={`/journal/${next.slug}`} label={t("Read next", "Baca berikutnya")} title={next.title} />} />
    </>
  );
}
