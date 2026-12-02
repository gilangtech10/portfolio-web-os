import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles, getArticle } from "@/content/journal";
import { ArticleView } from "@/components/ArticleView";

export async function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return { title: "Article not found" };
  return { title: a.title, description: a.excerpt, openGraph: { title: a.title, description: a.excerpt, type: "article", publishedTime: a.date } };
}

export default async function ArticlePage({ params }: PageProps<"/journal/[slug]">) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();
  const i = articles.indexOf(article);
  const next = articles[(i + 1) % articles.length];

  return (
    <>
      <div className="mx-auto max-w-2xl px-6 pt-10">
        <Link href="/journal" className="font-mono text-[11px] tracking-[0.18em] text-muted hover:text-fg">
          ← JOURNAL INDEX
        </Link>
      </div>
      <ArticleView
        article={article}
        footer={
          <Link href={`/journal/${next.slug}`} className="group block">
            <div className="font-mono text-[10.5px] uppercase tracking-widest text-muted">Read next</div>
            <div className="mt-1 text-xl font-semibold tracking-tight">
              {next.title} <span className="inline-block transition group-hover:translate-x-1">→</span>
            </div>
          </Link>
        }
      />
    </>
  );
}
