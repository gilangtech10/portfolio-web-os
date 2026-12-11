import type { Metadata } from "next";
import Link from "next/link";
import { articles, formatDate } from "@/content/journal";
import { Kicker } from "@/components/Rich";

export const metadata: Metadata = {
  title: "Journal · Engineering Field Notes",
  description: "Notes from building commerce, ERP and integration work: what broke, what I designed and what I measured.",
};

export default function JournalPage() {
  const [featured, ...rest] = articles;
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <Kicker>Journal / Field notes</Kicker>
      <h1 className="mt-3 text-5xl font-bold tracking-tight md:text-6xl">Notes from the workbench.</h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">Notes from the systems I build: integrations that broke, workflows I designed and what my research did and didn&apos;t measure.</p>

      <Link href={`/journal/${featured.slug}`} className="group mt-12 block rounded-3xl border border-line bg-gradient-to-br from-accent/20 via-transparent to-transparent p-8 transition hover:border-line-strong">
        <Kicker>Latest / {featured.category}</Kicker>
        <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">{featured.title}</h2>
        <p className="mt-3 max-w-2xl text-muted">{featured.excerpt}</p>
        <div className="mt-6 text-sm text-faint">
          {formatDate(featured.date)} · {featured.readTime} <span className="ml-2 inline-block text-fg transition group-hover:translate-x-1">→</span>
        </div>
      </Link>

      <ol className="mt-10 divide-y divide-line border-y border-line">
        {rest.map((a, i) => (
          <li key={a.slug}>
            <Link href={`/journal/${a.slug}`} className="group grid gap-2 py-6 md:grid-cols-[60px_1fr_140px] md:items-baseline">
              <span className="font-mono text-xs text-faint">{String(i + 2).padStart(2, "0")}</span>
              <span>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">{a.category}</span>
                <span className="mt-1 block text-xl font-semibold tracking-tight group-hover:underline">{a.title}</span>
                <span className="mt-1 block text-[14.5px] text-muted">{a.excerpt}</span>
              </span>
              <span className="text-sm text-faint md:text-right">{formatDate(a.date)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
