"use client";

import { useState } from "react";
import { STATUS_COLOR, getProject, projects } from "@/content/projects";
import { ProjectCover } from "@/components/ProjectCover";
import { ProjectDetail } from "@/components/ProjectDetail";
import { Finder } from "../finder/Finder";
import { demoOf, openProject } from "../finder/files";
import { useMediaQuery } from "../hooks";
import { I } from "../icons";
import { useOS, type Win } from "../store";

/** On a phone there is no room for columns, so each project is a picture to tap. */
function ProjectCards() {
  const [q, setQ] = useState("");
  const list = projects.filter((p) => !q || `${p.name} ${p.tagline} ${p.category} ${p.stack.join(" ")}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="os-scroll h-full px-4 pb-10">
      <h2 className="mb-2 px-1 text-[34px] leading-tight font-bold tracking-tight text-fg">Projects</h2>
      <label className="mb-4 flex items-center gap-2 rounded-xl bg-black/[.06] px-3 py-2 text-muted dark:bg-white/[.1]">
        <I.search size={15} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search projects" className="w-full bg-transparent text-[16px] text-fg outline-none placeholder:text-faint" />
      </label>
      <div className="grid gap-4">
        {list.map((p) => (
          <button key={p.slug} onClick={() => openProject(p.slug)} className="rounded-2xl border border-line bg-win p-2 text-left active:bg-hover">
            <div className="overflow-hidden rounded-xl">
              <ProjectCover project={p} index={projects.indexOf(p) + 1} />
            </div>
            <div className="px-2 pt-3 pb-2">
              <div className="font-semibold text-fg">{p.name}</div>
              <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted">{p.tagline}</p>
              <div className="mt-2.5 flex items-center gap-1.5 text-[12px] text-muted">
                <span className="size-2 rounded-full" style={{ background: STATUS_COLOR[p.status] }} /> {p.status} · {p.year}
              </div>
            </div>
          </button>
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
  if (!project) return <p className="p-8 text-muted">Project not found.</p>;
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
              <I.play size={13} /> Try it
            </button>
          )
        }
        footer={
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button onClick={() => useOS.getState().open("projects")} className="flex items-center gap-1.5 text-sm text-muted hover:text-fg">
              <I.arrowLeft size={15} /> All projects
            </button>
            <button onClick={() => openProject(next.slug)} className="group text-right">
              <div className="font-mono text-[10.5px] uppercase tracking-widest text-muted">Next case study</div>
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
