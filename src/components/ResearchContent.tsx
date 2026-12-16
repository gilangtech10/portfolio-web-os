"use client";

import Link from "next/link";
import { research } from "@/content/research";
import { I } from "@/os/icons";
import { Kicker } from "./Rich";
import { t, getLang } from "@/lib/i18n";

/**
 * The two published papers with question, method, findings and limits.
 * In the desktop, `onProject` / `onArticle` open windows; on the web page they are plain links.
 */
export function ResearchContent({
  onProject,
  onArticle,
}: {
  onProject?: (slug: string) => void;
  onArticle?: (slug: string) => void;
}) {
  const chip =
    "inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-[13px] font-medium text-fg hover:bg-hover";
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-10 page-top">
      <Kicker className="page-label">{t("Research / Publications", "Riset / Publikasi")}</Kicker>
      <h1 className="mt-3 text-4xl font-bold tracking-tight text-fg md:text-5xl">
        {t("Two papers, both from things I built.", "Dua paper, keduanya dari hal yang saya bangun.")}
      </h1>
      <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-muted">
        {t(
          "My undergraduate thesis and an earlier group project were both published in Indonesian journals. Each one below lists the question, how we answered it, what we found and what the results don't show.",
          "Skripsi saya dan proyek kelompok sebelumnya sama-sama terbit di jurnal Indonesia. Masing-masing di bawah memuat pertanyaannya, cara kami menjawabnya, temuannya, dan apa yang tidak ditunjukkan oleh hasilnya.",
        )}
      </p>

      <div className="mt-10 space-y-8">
        {research.map((r) => (
          <article key={r.url} className="rounded-2xl border border-line p-6">
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              {r.year} · {r.authors}
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-fg">
              {getLang() === "id" ? r.title : r.english}
            </h2>
            {getLang() === "en" && <p className="mt-1 text-[13px] italic text-faint">{r.title}</p>}
            <p className="mt-1 text-[13px] text-muted">{r.venue}</p>

            <p className="mt-5 text-[15px] leading-relaxed text-fg/85">
              {r.question}
            </p>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <section>
                <Kicker>{t("Method", "Metode")}</Kicker>
                <ul className="mt-2 space-y-1 text-[13.5px] text-fg/80">
                  {r.method?.map((m) => (
                    <li key={m}>· {m}</li>
                  ))}
                </ul>
              </section>
              <section>
                <Kicker>{t("Built with", "Dibuat dengan")}</Kicker>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {r.stack?.map((s) => (
                    <span
                      key={s}
                      className="rounded-md border border-line bg-win-2 px-2 py-0.5 font-mono text-[11.5px] text-fg"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </section>
            </div>

            <section className="mt-5">
              <Kicker>{t("Reported results", "Hasil yang dilaporkan")}</Kicker>
              <ul className="mt-2 space-y-1.5 text-[14px] leading-relaxed text-fg/85">
                {r.findings?.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="text-accent">▸</span>
                    {f}
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-5 rounded-xl bg-win-2 p-4">
              <Kicker>{t("What it doesn't show", "Yang tidak ditunjukkan")}</Kicker>
              <ul className="mt-2 space-y-1 text-[13.5px] text-muted">
                {r.limits?.map((l) => (
                  <li key={l}>· {l}</li>
                ))}
              </ul>
            </section>

            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-[13px] font-semibold text-accent-ink hover:opacity-90"
              >
                <I.file size={14} /> {t("Read the paper", "Baca paper")}
              </a>
              {r.project &&
                (onProject ? (
                  <button
                    onClick={() => onProject(r.project!)}
                    className={chip}
                  >
                    {t("Case study", "Studi kasus")}
                  </button>
                ) : (
                  <Link href={`/work/${r.project}`} className={chip}>
                    {t("Case study", "Studi kasus")}
                  </Link>
                ))}
              {r.article &&
                (onArticle ? (
                  <button
                    onClick={() => onArticle(r.article!)}
                    className={chip}
                  >
                    {t("Journal note", "Catatan jurnal")}
                  </button>
                ) : (
                  <Link href={`/journal/${r.article}`} className={chip}>
                    {t("Journal note", "Catatan jurnal")}
                  </Link>
                ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
