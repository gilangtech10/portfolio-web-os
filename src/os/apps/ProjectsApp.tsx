"use client";

import { useState } from "react";
import { STATUS_COLOR, getProject, projects, statusLabel } from "@/content/projects";
import type { Project } from "@/content/types";
import { ProjectCover } from "@/components/ProjectCover";
import { ProjectDetail } from "@/components/ProjectDetail";
import { Finder } from "../finder/Finder";
import { demoOf, openProject } from "../finder/files";
import { useMediaQuery } from "../hooks";
import { useLift } from "../mobile/Lift";
import { SearchField } from "../mobile/List";
import { linkActions } from "../mobile/share";
import { I } from "../icons";
import { useOS, type Win } from "../store";
import { t } from "@/lib/i18n";

function ProjectCard({ p }: { p: Project }) {
  const hold = useLift(() => {
    const demo = demoOf(p);
    return [
      { label: t("Open Case Study", "Buka Studi Kasus"), icon: <I.eye size={18} />, run: () => openProject(p.slug) },
      ...(demo ? [{ label: t("Try It", "Coba Langsung"), icon: <I.play size={17} />, run: () => useOS.getState().open(demo.app) }] : []),
      ...linkActions(`/work/${p.slug}`, p.name),
      { label: t("Ask About This", "Tanya Soal Ini"), icon: <I.mail size={18} />, run: () => useOS.getState().open("mail", `compose:${p.name}`) },
    ];
  });
  return (
    <button {...hold} onClick={() => openProject(p.slug)} className="no-callout rounded-[22px] bg-(--cell) p-2 text-left transition-transform duration-200 active:scale-[.98]">
      <div className="overflow-hidden rounded-[15px]">
        <ProjectCover project={p} index={projects.indexOf(p) + 1} />
      </div>
      <div className="px-2 pt-3 pb-2">
        <div className="text-[17px] font-semibold text-fg">{p.name}</div>
        <p className="mt-0.5 line-clamp-2 text-[14.5px] leading-snug text-muted">{p.tagline}</p>
        <div className="mt-2.5 flex items-center gap-1.5 text-[12px] text-muted">
          <span className="size-2 rounded-full" style={{ background: STATUS_COLOR[p.status] }} /> {statusLabel(p.status)} · {p.year}
        </div>
      </div>
    </button>
  );
}

/** On a phone there is no room for columns, so each project is a picture to tap. */
function ProjectCards() {
  const [q, setQ] = useState("");
  const list = projects.filter((p) => !q || `${p.name} ${p.tagline} ${p.category} ${p.stack.join(" ")}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="os-scroll h-full px-4 pb-10">
      <h2 className="mb-2 px-1 text-[34px] leading-tight font-bold tracking-tight text-fg">{t("Projects", "Proyek")}</h2>
      <SearchField value={q} onChange={setQ} label={t("Search projects", "Cari proyek")} />
      <div className="grid gap-4">
        {list.map((p) => (
          <ProjectCard key={p.slug} p={p} />
        ))}
      </div>
      {!list.length && <p className="p-8 text-center text-sm text-muted">No projects match “{q}”.</p>}
    </div>
  );
}

export function ProjectsApp({ win }: { win: Win }) {
  const phone = useMediaQuery("(max-width: 767px)");
  return phone ? <ProjectCards /> : <Finder win={win} />;
}

export function ProjectViewer({ slug }: { slug: string }) {
  const project = getProject(slug);
  if (!project) return <p className="p-8 text-muted">{t("Project not found.", "Proyek tidak ditemukan.")}</p>;
  const i = projects.indexOf(project);
  const next = projects[(i + 1) % projects.length];
  const demo = demoOf(project);
  return (
    <div className="os-scroll h-full">
      <ProjectDetail
        project={project}
        compact
        action={
          demo && (
            <button onClick={() => useOS.getState().open(demo.app)} className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:opacity-90">
              <I.play size={13} /> {t("Try it", "Coba langsung")}
            </button>
          )
        }
        footer={
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button onClick={() => useOS.getState().open("projects")} className="flex items-center gap-1.5 text-sm text-muted hover:text-fg">
              <I.arrowLeft size={15} /> {t("All projects", "Semua proyek")}
            </button>
            <button onClick={() => openProject(next.slug)} className="group text-right">
              <div className="text-[12px] text-muted">{t("Next project", "Proyek berikutnya")}</div>
              <div className="flex items-center gap-1.5 text-lg font-bold text-fg">
                {next.name} <I.arrowRight size={16} className="transition group-hover:translate-x-1" />
              </div>
            </button>
          </div>
        }
      />
    </div>
  );
}
