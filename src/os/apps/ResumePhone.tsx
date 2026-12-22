"use client";

import { useState, type ReactNode } from "react";
import { profile } from "@/content/profile";
import { awards, certifications, education, experience, languages, publications, resumeIntro, skillGroups } from "@/content/resume";
import { useOS } from "../store";
import { I } from "../icons";
import { Fold, LargeTitle, ListGroup } from "../mobile/List";
import { openUrl } from "./browser/store";
import { getLang, t } from "@/lib/i18n";

const Head = ({ children }: { children: ReactNode }) => <h2 className="px-1 pb-2 text-[20px] font-bold tracking-tight text-fg">{children}</h2>;

/** Two lines and a year, for what needs no more words. */
const Line = ({ title, sub, onClick }: { title: string; sub: string; onClick?: () => void }) => {
  const inner = (
    <span className="flex items-center gap-2 border-b border-line py-3 pr-4 group-last:border-0">
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] leading-snug text-fg">{title}</span>
        <span className="mt-0.5 block text-[14px] leading-snug text-muted">{sub}</span>
      </span>
      {onClick && <I.arrowUpRight size={16} className="shrink-0 text-faint" />}
    </span>
  );
  return onClick ? (
    <button onClick={onClick} className="group block w-full pl-4 text-left active:bg-hover">
      {inner}
    </button>
  ) : (
    <div className="group pl-4">{inner}</div>
  );
};

/** The skills, one group at a time: tap a group to see what is in it. */
function Skills() {
  const [at, setAt] = useState(0);
  return (
    <section className="mb-6">
      <Head>{t("Skills", "Skill")}</Head>
      <div className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4" role="tablist" aria-label={t("Skills", "Skill")}>
        {skillGroups.map((g, i) => (
          <button key={g.name} role="tab" aria-selected={i === at} onClick={() => setAt(i)} className={`h-9 shrink-0 rounded-full px-4 text-[14.5px] font-semibold transition-colors ${i === at ? "bg-fg text-win" : "bg-(--cell) text-fg/75 active:opacity-60"}`}>
            {g.name}
          </button>
        ))}
      </div>
      <div className="flex min-h-[92px] flex-wrap content-start gap-2 rounded-[22px] bg-(--cell) p-4">
        {skillGroups[at].items.map((s) => (
          <span key={s} className="h-fit rounded-full bg-black/[.06] px-3 py-1.5 text-[14.5px] text-fg dark:bg-white/[.12]">
            {s}
          </span>
        ))}
      </div>
    </section>
  );
}

/** The resume on the phone: each part folds open, and the PDF and a way to write stay within reach of a thumb. */
export function ResumePhone() {
  return (
    <div className="relative h-full">
      <div className="os-scroll h-full px-4 pb-36">
        <LargeTitle sub={`${profile.name} · ${profile.role}`}>{t("Resume", "CV")}</LargeTitle>
        <section className="selectable mt-2 mb-6 rounded-[22px] bg-(--cell) p-4">
          <p className="flex items-center gap-1.5 text-[14px] font-semibold text-[#1f8f37] dark:text-[#30d158]">
            <span className="size-2 rounded-full bg-[#28c840]" /> {profile.availability}
          </p>
          <p className="mt-2 text-[17px] leading-snug font-semibold text-fg">{resumeIntro.focus}</p>
          <p className="mt-2 text-[15px] leading-relaxed text-fg/80">{resumeIntro.summary}</p>
        </section>

        <Head>{t("Experience", "Pengalaman")}</Head>
        <ListGroup>
          {experience.map((x, i) => (
            <Fold key={x.company + x.start} title={x.role} sub={`${x.company} · ${x.start} – ${x.end}`} start={i === 0}>
              <span className="text-[13.5px] text-muted">
                {x.location} · {x.type}
              </span>
              <ul className="mt-2 space-y-2.5">
                {x.highlights.map((h) => (
                  <li key={h} className="flex gap-2.5">
                    <span aria-hidden className="mt-[8px] size-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </Fold>
          ))}
        </ListGroup>

        <Skills />

        <Head>{t("Education", "Pendidikan")}</Head>
        <ListGroup>
          {education.map((e) => (e.detail ? <Fold key={e.degree} title={e.degree} sub={`${e.school} · ${e.period}`}>{e.detail}</Fold> : <Line key={e.degree} title={e.degree} sub={`${e.school} · ${e.period}`} />))}
        </ListGroup>

        <Head>{t("Certifications & courses", "Sertifikasi & kursus")}</Head>
        <ListGroup>
          {certifications.map((c) => {
            const [name, ...by] = c.name.split(" · ");
            return <Line key={c.name} title={name} sub={[...by, c.year].join(" · ")} />;
          })}
        </ListGroup>

        <Head>{t("Publications", "Publikasi")}</Head>
        <ListGroup>
          {publications.map((p) => (
            <Line key={p.url} title={getLang() === "id" ? p.title : p.english} sub={`${p.venue} · ${p.year}`} onClick={() => openUrl(p.url)} />
          ))}
        </ListGroup>

        <Head>{t("Languages & recognition", "Bahasa & penghargaan")}</Head>
        <ListGroup>
          {languages.map((l) => (
            <Line key={l.name} title={l.name} sub={l.level} />
          ))}
          {awards.map((a) => (
            <Line key={a.name} title={a.name} sub={a.year} />
          ))}
        </ListGroup>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-(--group) from-60% to-transparent px-4 pt-8 pb-[max(30px,calc(env(safe-area-inset-bottom)+22px))]">
        <div className="pointer-events-auto flex gap-2.5">
          <a href={profile.resumePdf} download className="flex h-[50px] flex-1 items-center justify-center gap-2 rounded-full bg-accent text-[17px] font-semibold text-accent-ink active:opacity-80">
            <I.download size={19} /> Download CV
          </a>
          <button onClick={() => useOS.getState().open("mail", `compose:${t("Let's work together", "Ajakan kerja sama")}`)} aria-label={t("Contact me", "Hubungi saya")} className="capsule grid size-[50px] place-items-center text-accent active:opacity-60">
            <I.mail size={22} />
          </button>
        </div>
      </div>
    </div>
  );
}
