import type { ReactNode } from "react";
import type { Project } from "@/content/types";
import { STATUS_COLOR, projects, statusLabel } from "@/content/projects";
import { galleryOf } from "@/content/gallery";
import { ProjectCover } from "./ProjectCover";
import { ProjectGallery } from "./ProjectGallery";
import { I } from "@/os/icons";
import { t } from "@/lib/i18n";

const button = "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold";
const quiet = `${button} border border-line-strong text-fg hover:bg-hover`;

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-[19px] font-bold tracking-tight text-fg">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/**
 * A case study for someone who hires: what it is, my part in it, what came of it, and the real screens.
 * How it is built stays one click away, for the engineers on the panel. `untitled`: the name is above it already.
 */
export function ProjectDetail({ project, action, footer, compact = false, untitled = false }: { project: Project; action?: ReactNode; footer?: ReactNode; compact?: boolean; untitled?: boolean }) {
  const index = projects.findIndex((p) => p.slug === project.slug) + 1;
  const { brief, links } = project;
  return (
    // Sized by its container, not the screen: it also lives in a window and in Quick Look.
    <article className={`${untitled ? "pt-6!" : "page-top"} @container mx-auto w-full ${compact ? "max-w-3xl px-6 py-8" : "max-w-4xl px-6 py-10"}`}>
      <header>
        {!untitled && (
        <>
        <p className="flex flex-wrap items-center gap-x-2 text-[13px] font-medium text-muted">
          {project.category}
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ background: STATUS_COLOR[project.status] }} />
            {statusLabel(project.status)}
          </span>
        </p>
        <h1 className={`mt-2 font-bold tracking-tight text-balance text-fg ${compact ? "text-[34px] leading-tight" : "text-4xl md:text-5xl"}`}>{project.name}</h1>
        <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-muted">{project.tagline}</p>
        </>
        )}

        {(action || links.live || links.repo || links.paper) && (
          <div className={`flex flex-wrap gap-2 ${untitled ? "" : "mt-5"}`}>
            {action}
            {links.live && (
              <a href={links.live} target="_blank" rel="noreferrer" className={action ? quiet : `${button} bg-accent text-accent-ink hover:opacity-90`}>
                <I.globe size={15} /> {links.liveLabel ?? t("Live site", "Live site")}
              </a>
            )}
            {links.repo && (
              <a href={links.repo} target="_blank" rel="noreferrer" className={quiet}>
                <I.github size={15} /> {t("Source code", "Source code")}
              </a>
            )}
            {links.paper && (
              <a href={links.paper} target="_blank" rel="noreferrer" className={quiet}>
                <I.file size={15} /> {t("Read the paper", "Baca paper")}
              </a>
            )}
          </div>
        )}
      </header>

      <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 @2xl:grid-cols-4">
        {[
          [t("My role", "Peran saya"), project.role],
          [t("Made for", "Dibuat untuk"), project.client],
          [t("Period", "Periode"), `${project.year} · ${project.duration}`],
          [t("Team", "Tim"), project.team],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-[12.5px] text-muted">{k}</dt>
            <dd className="mt-0.5 text-[14px] leading-snug font-semibold text-fg">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-7">
        {galleryOf(project.slug) ? (
          <ProjectGallery project={project} />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-line shadow-sm">
            <ProjectCover project={project} index={index} />
          </div>
        )}
      </div>

      <div className="mt-10 grid gap-x-12 gap-y-9 @2xl:grid-cols-[minmax(0,1fr)_220px]">
        <div className="selectable space-y-9 text-[15.5px] leading-relaxed text-fg/85">
          <Part title={t("Overview", "Gambaran")}>
            <p>{brief.overview}</p>
          </Part>
          <Part title={t("What I did", "Yang saya kerjakan")}>
            <ul className="space-y-2.5">
              {brief.did.map((x) => (
                <li key={x} className="flex gap-3">
                  <I.check size={16} className="mt-[5px] shrink-0 text-accent" />
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </Part>
          <Part title={t("Result", "Hasil")}>
            <p>{brief.result}</p>
          </Part>
        </div>

        <aside>
          <h2 className="text-[13px] font-semibold text-muted">{t("Technology", "Teknologi")}</h2>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {project.stack.map((s) => (
              <li key={s} className="rounded-full border border-line bg-win-2 px-2.5 py-1 text-[12.5px] text-fg">
                {s}
              </li>
            ))}
          </ul>
          {project.confidential && <p className="mt-4 text-[12.5px] leading-snug text-muted">{project.confidential}</p>}
        </aside>
      </div>

      <details className="group mt-10 border-y border-line">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-semibold text-fg [&::-webkit-details-marker]:hidden">
          {t("Technical details", "Detail teknis")}
          <I.chevronRight size={16} className="shrink-0 text-muted transition group-open:rotate-90" />
        </summary>
        <div className="selectable space-y-7 pt-1 pb-6">
          <dl className="space-y-2 text-[14px] leading-relaxed">
            {project.architecture.map((a) => (
              <div key={a.layer} className="grid gap-x-6 @lg:grid-cols-[140px_1fr]">
                <dt className="font-semibold text-fg">{a.layer}</dt>
                <dd className="text-muted">{a.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
          <div className="space-y-5">
            {project.challenges.map((c) => (
              <div key={c.title}>
                <h3 className="text-[14.5px] font-semibold text-fg">{c.title}</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-muted">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </details>

      {footer && <div className="mt-8">{footer}</div>}
    </article>
  );
}
