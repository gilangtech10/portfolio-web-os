import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { experience, skillGroups, education, certifications, languages, publications, awards } from "@/content/resume";
import { Avatar } from "@/os/ui";
import { Kicker } from "./Rich";
import { t, getLang } from "@/lib/i18n";

export function ResumeContent({ actions }: { actions?: ReactNode }) {
  return (
    <div className="resume-print page-top mx-auto w-full max-w-4xl px-6 py-8">
      <div className="flex items-center justify-between">
        <Kicker className="page-label">{t("Résumé / Profile", "CV / Profil")}</Kicker>
        <Kicker className="max-sm:hidden">{t("Updated Dec 2026", "Diperbarui Des 2026")}</Kicker>
      </div>

      <section className="mt-4 flex flex-col gap-6 rounded-3xl border border-line bg-win-2 p-5 sm:flex-row">
        <div className="relative">
          <Avatar size={152} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#28a745]">
            <span className="size-1.5 rounded-full bg-[#28c840] shadow-[0_0_0_3px_rgba(40,200,64,.2)]" />
            {profile.availability}
          </div>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-fg">{profile.name}</h1>
          <div className="mt-1 text-lg text-muted">{profile.role} · {profile.location}</div>
          <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-fg/80">{profile.shortBio}</p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
            <li>
              <a href={`mailto:${profile.email}`} className="hover:text-fg hover:underline">
                {profile.email}
              </a>
            </li>
            {profile.socials.map((s) => (
              <li key={s.label}>
                <a href={s.url} target="_blank" rel="noreferrer" className="hover:text-fg hover:underline">
                  {s.url.replace(/^https:\/\/(www\.)?/, "")}
                </a>
              </li>
            ))}
          </ul>
          {actions && <div className="mt-4 flex flex-wrap gap-2">{actions}</div>}
        </div>
      </section>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_1.35fr] print:flex print:flex-col">
        <div className="space-y-6">
          <section className="rounded-2xl border border-line p-5">
            <Kicker>{t("Core capabilities", "Skill utama")}</Kicker>
            <div className="mt-4 space-y-4">
              {skillGroups.map((g) => (
                <div key={g.name}>
                  <div className="mb-1.5 text-[12.5px] font-semibold text-fg">{g.name}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.items.map((s) => (
                      <span key={s} className="rounded-full bg-black/[.05] px-2.5 py-1 text-[11.5px] text-fg/80 dark:bg-white/[.07]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-line p-5">
            <Kicker>{t("Education", "Pendidikan")}</Kicker>
            {education.map((e) => (
              <div key={e.degree} className="mt-3">
                <div className="font-semibold text-fg">{e.degree}</div>
                <div className="text-sm text-muted">{e.school} · {e.period}</div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{e.detail}</p>
              </div>
            ))}
          </section>

          <section className="rounded-2xl border border-line p-5">
            <Kicker>{t("Certifications & courses", "Sertifikasi & kursus")}</Kicker>
            <ul className="mt-3 space-y-2 text-sm">
              {certifications.map((c) => (
                <li key={c.name} className="flex justify-between gap-3">
                  <span className="text-fg">{c.name}</span>
                  <span className="shrink-0 tabular-nums text-muted">{c.year}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-line p-5">
            <Kicker>{t("Publications", "Publikasi")}</Kicker>
            <ul className="mt-3 space-y-3 text-sm">
              {publications.map((p) => (
                <li key={p.url}>
                  <a href={p.url} target="_blank" rel="noreferrer" className="font-medium text-fg hover:text-accent hover:underline">
                    {getLang() === "id" ? p.title : p.english}
                  </a>
                  <div className="mt-0.5 text-xs text-muted">
                    {p.venue} · {p.year} · {p.authors}
                  </div>
                  {getLang() === "en" && <div className="mt-0.5 text-[11px] leading-snug text-faint italic print:hidden">{p.title}</div>}
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-4 rounded-2xl border border-line p-5 sm:grid-cols-2">
            <div>
              <Kicker>{t("Languages", "Bahasa")}</Kicker>
              <ul className="mt-3 space-y-2 text-sm">
                {languages.map((l) => (
                  <li key={l.name}>
                    <div className="text-fg">{l.name}</div>
                    <div className="text-xs text-muted">{l.level}</div>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <Kicker>{t("Recognition", "Penghargaan")}</Kicker>
              <ul className="mt-3 space-y-2 text-sm">
                {awards.map((a) => (
                  <li key={a.name}>
                    <div className="text-fg">{a.name}</div>
                    <div className="text-xs text-muted">{a.year}</div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-line p-5 print:order-first">
          <Kicker>{t("Experience / Timeline", "Pengalaman / Timeline")}</Kicker>
          <ol className="relative mt-5 space-y-7 border-l border-line pl-6">
            {experience.map((x, i) => (
              <li key={x.company + x.start} className="relative">
                <span className={`absolute top-1.5 -left-[29px] size-2.5 rounded-full ring-4 ring-win ${i === 0 ? "bg-accent" : "bg-faint"}`} />
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h3 className="font-semibold text-fg">{x.role}</h3>
                  <span className="font-mono text-[11px] text-muted tabular-nums">
                    {x.start} – {x.end}
                  </span>
                </div>
                <div className="text-[13px] text-muted">
                  {x.company} · {x.location} · {x.type}
                </div>
                <p className="mt-2 text-[13.5px] leading-relaxed text-fg/80">{x.summary}</p>
                {x.highlights.length > 0 && (
                  <ul className="mt-2 space-y-1 text-[13px] text-fg/75">
                    {x.highlights.map((h) => (
                      <li key={h} className="flex gap-2">
                        <span className="text-accent">▸</span>
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
                {x.stack.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {x.stack.map((s) => (
                    <span key={s} className="rounded border border-line px-1.5 py-0.5 font-mono text-[10.5px] text-muted">
                      {s}
                    </span>
                  ))}
                </div>
                )}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
