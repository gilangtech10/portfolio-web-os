import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { articles, getArticle } from "@/content/journal";
import { ArticlePageView } from "@/components/site/DetailViews";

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
  if (!getArticle(slug)) notFound();
  return <ArticlePageView slug={slug} />;
}
