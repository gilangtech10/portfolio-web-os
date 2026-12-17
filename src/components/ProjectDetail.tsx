import type { ReactNode } from "react";
import type { Project } from "@/content/types";
import { STATUS_COLOR, projects, statusLabel } from "@/content/projects";
import { galleryOf } from "@/content/gallery";
import { ProjectCover } from "./ProjectCover";
import { ProjectGallery } from "./ProjectGallery";
import { CodeBlock, Kicker } from "./Rich";
import { I } from "@/os/icons";
import { t } from "@/lib/i18n";

export function ProjectDetail({ project, action, footer, compact = false }: { project: Project; action?: ReactNode; footer?: ReactNode; compact?: boolean }) {
  const index = projects.findIndex((p) => p.slug === project.slug) + 1;
  return (
    <article className={`page-top mx-auto w-full ${compact ? "max-w-3xl px-6 py-8" : "max-w-4xl px-6 py-14"}`}>
      <Kicker>
        Case study {String(index).padStart(2, "0")} / {project.category}
      </Kicker>
      <h1 className={`mt-3 font-bold tracking-tight text-fg ${compact ? "text-4xl" : "text-5xl md:text-6xl"}`}>{project.name}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{project.summary}</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {action}
        {project.links.live && (
          <a href={project.links.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:opacity-90">
            <I.globe size={15} /> {project.links.liveLabel ?? t("Live site", "Live site")}
          </a>
        )}
        {project.links.repo && (
          <a href={project.links.repo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-sm font-semibold text-fg hover:bg-hover">
            <I.github size={15} /> {t("Source code", "Source code")}
          </a>
        )}
        {project.links.paper && (
          <a href={project.links.paper} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-sm font-semibold text-fg hover:bg-hover">
            <I.file size={15} /> {t("Read the paper", "Baca paper")}
          </a>
        )}
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-2 text-xs font-medium text-muted">
          <span className="size-1.5 rounded-full" style={{ background: STATUS_COLOR[project.status] }} />
          {statusLabel(project.status)}
        </span>
      </div>
      {project.confidential && <p className="mt-3 text-[13px] text-muted">{project.confidential}</p>}

      {galleryOf(project.slug) ? (
        <div className="mt-8">
          <ProjectGallery project={project} />
        </div>
      ) : (
        <div className="mt-8 overflow-hidden rounded-2xl border border-line shadow-sm">
          <ProjectCover project={project} index={index} />
        </div>
      )}

      <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-line py-6 md:grid-cols-4">
        {[
          [t("Client", "Klien"), project.client],
          [t("Role", "Peran"), project.role],
          [t("Timeline", "Timeline"), `${project.year} · ${project.duration}`],
          [t("Team", "Tim"), project.team],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">{k}</dt>
            <dd className="mt-1.5 text-sm font-medium leading-snug text-fg">{v}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {project.metrics.map((m) => (
          <div key={m.label} className="rounded-2xl border border-line bg-win-2 p-4">
            <div className="text-2xl font-bold tracking-tight text-fg">{m.value}</div>
            <div className="mt-1 text-xs text-muted">{m.label}</div>
          </div>
        ))}
      </section>

      <section className="mt-10">
        <Kicker>Stack</Kicker>
        <div className="mt-3 flex flex-wrap gap-2">
          {project.stack.map((s) => (
            <span key={s} className="rounded-md border border-line bg-win-2 px-2.5 py-1 font-mono text-xs text-fg">
              {s}
            </span>
          ))}
        </div>
      </section>

      <section className="mt-12 space-y-10">
        {project.sections.map((s, i) => (
          <div key={s.heading} className="grid gap-2 md:grid-cols-[140px_1fr] md:gap-8">
            <div className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")} /</div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-fg">{s.heading}</h2>
              <p className="selectable mt-2 leading-relaxed text-fg/80">{s.body}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="mt-14">
        <Kicker>{t("Architecture", "Arsitektur")}</Kicker>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-fg">{t("How it fits together", "Cara semuanya terhubung")}</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-4">
          {project.architecture.map((layer, i) => (
            <div key={layer.layer} className="relative rounded-2xl border border-line bg-win-2 p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-widest text-accent">
                  {String(i + 1).padStart(2, "0")} · {layer.layer}
                </span>
              </div>
              <ul className="mt-3 space-y-1.5 text-sm text-fg">
                {layer.items.map((it) => (
                  <li key={it} className="flex items-start gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full" style={{ background: project.theme.accent }} />
                    {it}
                  </li>
                ))}
              </ul>
              {i < project.architecture.length - 1 && (
                <I.arrowRight className="absolute top-1/2 -right-3 z-10 hidden -translate-y-1/2 rounded-full border border-line bg-win p-0.5 text-muted md:block" size={18} />
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <Kicker>{t("Hard parts", "Bagian tersulit")}</Kicker>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-fg">{t("Challenges & trade-offs", "Tantangan & trade-off")}</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {project.challenges.map((c) => (
            <div key={c.title} className="rounded-2xl border border-line p-5">
              <h3 className="font-semibold text-fg">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      {project.snippet && (
        <section className="mt-14">
          <Kicker>{t("From the codebase", "Dari codebase")}</Kicker>
          <CodeBlock code={project.snippet.code} lang={project.snippet.lang} file={project.snippet.file} />
          <p className="text-xs text-muted">{t("Shortened excerpt from the project's source.", "Potongan singkat dari source code proyek.")}</p>
        </section>
      )}

      {footer && <div className="mt-14 border-t border-line pt-8">{footer}</div>}
    </article>
  );
}
