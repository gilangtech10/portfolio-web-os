import type { ReactNode } from "react";
import type { Article } from "@/content/types";
import { formatDate } from "@/content/journal";
import { ArticleBody } from "./Rich";

export function ArticleView({ article, footer, compact }: { article: Article; footer?: ReactNode; compact?: boolean }) {
  return (
    <article className={`page-top mx-auto w-full max-w-2xl px-6 ${compact ? "py-8" : "py-14"}`}>
      <p className="text-[13.5px] font-semibold text-accent">{article.category}</p>
      <h1 className={`mt-2 font-bold leading-[1.12] text-balance tracking-tight text-fg ${compact ? "text-3xl" : "text-[34px] md:text-[44px]"}`}>{article.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">{article.excerpt}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line pb-5 text-[13px] text-muted">
        <time dateTime={article.date}>{formatDate(article.date, { day: "numeric", month: "long", year: "numeric" })}</time>
        <span>·</span>
        <span>{article.readTime}</span>
        <span>·</span>
        <span className="flex flex-wrap gap-1.5">
          {article.tags.map((t) => (
            <span key={t} className="rounded-full bg-black/[.05] px-2.5 py-0.5 text-[12px] text-fg/75 dark:bg-white/[.09]">
              {t}
            </span>
          ))}
        </span>
      </div>
      <div className="mt-4">
        <ArticleBody blocks={article.blocks} />
      </div>
      {footer && <div className="mt-12 border-t border-line pt-6">{footer}</div>}
    </article>
  );
}
