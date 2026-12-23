"use client";

import { github } from "@/content/activity";
import { openSource } from "@/content/opensource";
import { profile } from "@/content/profile";
import { locale, t } from "@/lib/i18n";
import { useContributions } from "../../contributions";
import { I } from "../../icons";
import { Avatar } from "../../ui";

/** GitHub's own greens, from no contributions to many. */
const HEAT = ["bg-[#ebedf0] dark:bg-[#2d333b]", "bg-[#9be9a8] dark:bg-[#0e4429]", "bg-[#40c463] dark:bg-[#006d32]", "bg-[#30a14e] dark:bg-[#26a641]", "bg-[#216e39] dark:bg-[#39d353]"];

const card = "rounded-[22px] bg-win shadow-[0_1px_2px_rgba(0,0,0,.05),0_8px_24px_rgba(0,0,0,.05)]";

/** GitHub refuses to be shown in a frame: the same profile from what this site knows, with the way to the real one. */
export function GitHubPage() {
  const c = useContributions();
  const total = c.total.toLocaleString(locale());
  return (
    <div className="os-scroll @container h-full bg-win-2 dark:bg-[#141416]">
      <div className="mx-auto max-w-[860px] space-y-4 px-5 pt-8 pb-12 @2xl:px-8">
        <section className={`${card} flex flex-wrap items-center gap-5 p-6`}>
          <Avatar size={76} className="rounded-full! border border-line" />
          <div className="min-w-0 flex-1">
            <h2 className="text-[22px] leading-tight font-bold tracking-tight text-fg">{profile.name}</h2>
            <p className="mt-0.5 text-[14.5px] text-muted">@{github.username}</p>
            <p className="mt-1 text-[14px] text-fg/85">
              {profile.role} · {profile.location}
            </p>
          </div>
          <a href={github.url} target="_blank" rel="noreferrer" data-external className="inline-flex items-center gap-2 rounded-full bg-[#1f2328] px-4 py-2 text-[13.5px] font-semibold text-white transition hover:opacity-85 dark:bg-white dark:text-[#1f2328]">
            <I.github size={16} /> {t("View on GitHub", "Lihat di GitHub")} <I.arrowUpRight size={14} />
          </a>
        </section>

        <section className={`${card} p-6`}>
          <h3 className="text-[16px] font-bold text-fg">
            {c.source === "live" ? t(`${total} contributions in the past year`, `${total} kontribusi dalam setahun terakhir`) : t(`${total} contributions in ${c.asOf.slice(0, 4)}`, `${total} kontribusi pada ${c.asOf.slice(0, 4)}`)}
          </h3>
          <p className="mt-0.5 text-[13px] text-muted">
            {t(`Activity in the last ${c.levels.length} weeks. Longest streak: ${c.longestStreakDays} days.`, `Aktivitas ${c.levels.length} minggu terakhir. Rentetan terpanjang: ${c.longestStreakDays} hari.`)}
          </p>
          <div className="mt-4 grid grid-flow-col grid-rows-7 gap-[3px] @2xl:gap-1" style={{ gridTemplateColumns: `repeat(${c.levels.length}, minmax(0, 1fr))` }} aria-hidden>
            {c.levels.flatMap((week, w) => week.map((level, d) => <i key={`${w}-${d}`} className={`block h-2.5 rounded-[3px] @2xl:h-4 ${level < 0 ? "" : HEAT[level]}`} />))}
          </div>
        </section>

        <section>
          <h3 className="mt-7 mb-3 text-[18px] font-bold tracking-tight text-fg">{t("Public projects", "Proyek publik")}</h3>
          <div className="grid gap-3 @lg:grid-cols-2">
            {openSource.map((p) => (
              <a key={p.repo} href={`${github.url}/${p.repo}`} target="_blank" rel="noreferrer" data-external className={`${card} group overflow-hidden outline-none transition hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-accent`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-compressed AVIF */}
                <img src={`/shots/open-source/${p.repo}.avif`} alt="" width={1020} height={510} loading="lazy" decoding="async" className="aspect-[2/1] w-full bg-[#0d1117] object-cover object-right" />
                <span className="flex items-center gap-3 p-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[11px] text-[14px] font-extrabold text-white" style={{ background: `linear-gradient(135deg, ${p.colors.join(", ")})` }} aria-hidden>
                    {p.mark}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-fg">{p.name}</span>
                    <span className="block truncate text-[13px] text-muted">{p.text}</span>
                  </span>
                  <I.arrowUpRight size={16} className="shrink-0 text-faint transition group-hover:text-fg" />
                </span>
              </a>
            ))}
          </div>
        </section>

        <p className="px-1 pt-2 text-[12px] leading-relaxed text-muted">
          {t("GitHub does not allow its pages to be shown inside another site, so this is a summary. The links open in a separate browser tab.", "GitHub tidak mengizinkan halamannya ditampilkan di dalam situs lain, sehingga ini adalah ringkasan. Semua link dibuka di tab browser terpisah.")}
        </p>
      </div>
    </div>
  );
}
