"use client";

import { useState } from "react";
import { articles, formatDate, getArticle } from "@/content/journal";
import { ArticleView } from "@/components/ArticleView";
import { useOS, type Win } from "../store";
import { I } from "../icons";

export function openArticle(slug: string) {
  const a = getArticle(slug);
  if (a) useOS.getState().open("article", slug, `${a.title} · Journal`);
}

const categories = ["All", ...Array.from(new Set(articles.map((a) => a.category)))];

export function JournalApp({ win }: { win: Win }) {
  const [selected, setSelected] = useState(win.payload ?? articles[0].slug);
  const [seenNonce, setSeenNonce] = useState(win.nonce);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");

  // Re-opened from the desktop/Spotlight with a specific article: follow it.
  if (seenNonce !== win.nonce) {
    setSeenNonce(win.nonce);
    if (win.payload) setSelected(win.payload);
  }

  const list = articles.filter((a) => (cat === "All" || a.category === cat) && (!q || `${a.title} ${a.excerpt} ${a.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase())));
  const article = getArticle(selected) ?? articles[0];

  return (
    <div className="flex h-full">
      <div className="flex w-72 shrink-0 flex-col border-r border-line bg-win-2/60 max-md:hidden">
        <div className="border-b border-line p-3">
          <label className="flex items-center gap-1.5 rounded-md bg-black/[.06] px-2 py-1.5 text-muted dark:bg-white/[.08]">
            <I.search size={13} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search notes" className="w-full bg-transparent text-[12.5px] text-fg outline-none placeholder:text-faint" />
          </label>
          <div className="mt-2 flex flex-wrap gap-1">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${cat === c ? "bg-[#f5b700] text-black" : "text-muted hover:bg-hover"}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="os-scroll flex-1 p-2">
          {list.map((a) => (
            <button
              key={a.slug}
              onClick={() => setSelected(a.slug)}
              className={`mb-1 block w-full rounded-lg px-3 py-2.5 text-left transition ${selected === a.slug ? "bg-[#f5b700]/90 text-black" : "hover:bg-hover"}`}
            >
              <div className={`line-clamp-1 text-[13px] font-semibold ${selected === a.slug ? "" : "text-fg"}`}>{a.title}</div>
              <div className={`mt-0.5 flex gap-2 text-[11.5px] ${selected === a.slug ? "text-black/70" : "text-muted"}`}>
                <span className="shrink-0">{formatDate(a.date, { day: "2-digit", month: "2-digit", year: "2-digit" })}</span>
                <span className="line-clamp-1">{a.excerpt}</span>
              </div>
            </button>
          ))}
          {list.length === 0 && <p className="p-4 text-center text-xs text-muted">No notes found.</p>}
        </div>
        <div className="border-t border-line px-4 py-2 text-[11px] text-faint">{articles.length} notes · synced</div>
      </div>
      <div className="os-scroll min-w-0 flex-1">
        <div className="sticky top-0 z-10 flex items-center justify-end gap-1 border-b border-line bg-win/85 px-3 py-1.5 backdrop-blur md:hidden">
          <select value={selected} onChange={(e) => setSelected(e.target.value)} className="mr-auto max-w-full rounded-md bg-win-2 px-2 py-1 text-[12px] text-fg">
            {articles.map((a) => (
              <option key={a.slug} value={a.slug}>
                {a.title}
              </option>
            ))}
          </select>
        </div>
        <ArticleView
          article={article}
          compact
          footer={
            <div className="flex items-center justify-between text-sm">
              <button onClick={() => openArticle(article.slug)} className="flex items-center gap-1.5 text-muted hover:text-fg">
                Open in its own window <I.arrowUpRight size={14} />
              </button>
              <a href={`/journal/${article.slug}`} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                Shareable link ↗
              </a>
            </div>
          }
        />
      </div>
    </div>
  );
}

export function ArticleViewer({ slug }: { slug: string }) {
  const article = getArticle(slug);
  if (!article) return <p className="p-8 text-muted">Article not found.</p>;
  const i = articles.indexOf(article);
  const next = articles[(i + 1) % articles.length];
  return (
    <div className="os-scroll h-full">
      <ArticleView
        article={article}
        compact
        footer={
          <button onClick={() => openArticle(next.slug)} className="group text-left">
            <div className="font-mono text-[10.5px] uppercase tracking-widest text-muted">Read next</div>
            <div className="flex items-center gap-1.5 font-semibold text-fg">
              {next.title} <I.arrowRight size={15} className="transition group-hover:translate-x-1" />
            </div>
          </button>
        }
      />
    </div>
  );
}
