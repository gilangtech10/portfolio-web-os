"use client";

import { useState } from "react";
import { getProject, projects } from "@/content/projects";
import type { Project } from "@/content/types";
import { ProjectDetail } from "@/components/ProjectDetail";
import { Finder } from "../finder/Finder";
import { demoOf, openProject } from "../finder/files";
import { useMediaQuery, useNow } from "../hooks";
import { useLift } from "../mobile/Lift";
import { SearchField } from "../mobile/List";
import { linkActions } from "../mobile/share";
import { I } from "../icons";
import { useOS, type Win } from "../store";
import { ProjectPoster } from "./ProjectPoster";
import { locale, t } from "@/lib/i18n";

function ProjectCard({ p }: { p: Project }) {
  const hold = useLift(() => {
    const demo = demoOf(p);
    return [
      { label: t("Open Case Study", "Buka Studi Kasus"), icon: <I.eye size={18} />, run: () => openProject(p.slug) },
      ...(demo ? [{ label: t("Open Demo", "Buka Demo"), icon: <I.play size={17} />, run: () => useOS.getState().open(demo.app) }] : []),
      ...linkActions(`/work/${p.slug}`, p.name),
      { label: t("Ask About This Project", "Tanyakan Proyek Ini"), icon: <I.mail size={18} />, run: () => useOS.getState().open("mail", `compose:${p.name}`) },
    ];
  });
  return (
    <button {...hold} data-card={`project:${p.slug}`} onClick={() => openProject(p.slug)} aria-label={`${p.name}. ${p.tagline}`} className="no-callout block w-full overflow-hidden rounded-[24px] text-left shadow-[0_8px_26px_rgba(0,0,0,.18)] transition-transform duration-200 active:scale-[.97]">
      <ProjectPoster project={p} />
    </button>
  );
}

/** On a phone: the projects as in the App Store's Today. A card grows into its case study (see AppStack). */
function ProjectCards() {
  const [q, setQ] = useState("");
  const now = useNow(60_000);
  const list = projects.filter((p) => !q || `${p.name} ${p.tagline} ${p.category} ${p.stack.join(" ")}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="os-scroll h-full px-4 pb-10">
      <p className="px-1 text-[13px] font-semibold text-muted uppercase">{now?.toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "long" })}</p>
      <h2 className="mb-2 px-1 text-[34px] leading-tight font-bold tracking-tight text-fg">{t("Projects", "Proyek")}</h2>
      <SearchField value={q} onChange={setQ} label={t("Search projects", "Cari proyek")} />
      <div className="grid gap-6">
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
  const phone = useMediaQuery("(max-width: 767px)");
  const project = getProject(slug);
  if (!project) return <p className="p-8 text-muted">{t("Project not found.", "Proyek tidak ditemukan.")}</p>;
  const i = projects.indexOf(project);
  const next = projects[(i + 1) % projects.length];
  const demo = demoOf(project);
  return (
    <div className="os-scroll h-full">
      {phone && (
        <div data-hero>
          <ProjectPoster project={project} />
        </div>
      )}
      <ProjectDetail
        project={project}
        compact
        untitled={phone}
        action={
          demo && (
            <button onClick={() => useOS.getState().open(demo.app)} className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:opacity-90">
              <I.play size={13} /> {t("Open demo", "Buka demo")}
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
