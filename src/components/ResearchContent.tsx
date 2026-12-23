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
        {t("Published research", "Publikasi ilmiah")}
      </h1>
      <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-muted">
        {t(
          "Two papers published in Indonesian journals: my undergraduate thesis and an earlier team project. Each entry covers the research question, method, results and limitations.",
          "Dua artikel yang terbit di jurnal Indonesia: skripsi saya dan proyek tim sebelumnya. Setiap artikel dilengkapi pertanyaan penelitian, metode, hasil, dan batasannya.",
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
                <Kicker>{t("Technology", "Teknologi")}</Kicker>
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
              <Kicker>{t("Results", "Hasil")}</Kicker>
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
              <Kicker>{t("Limitations", "Batasan penelitian")}</Kicker>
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
                <I.file size={14} /> {t("Read the paper", "Baca artikel ilmiah")}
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
                    {t("Related article", "Artikel terkait")}
                  </button>
                ) : (
                  <Link href={`/journal/${r.article}`} className={chip}>
                    {t("Related article", "Artikel terkait")}
                  </Link>
                ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
