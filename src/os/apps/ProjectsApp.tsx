"use client";

import { useState } from "react";
import { projects, projectCategories, getProject } from "@/content/projects";
import { ProjectCover } from "@/components/ProjectCover";
import { ProjectDetail } from "@/components/ProjectDetail";
import { github } from "@/content/activity";
import { useOS } from "../store";
import { openUrl } from "./browser/store";
import { I } from "../icons";
import { Segmented, Sidebar, SidebarItem, SidebarSection } from "../ui";

export function openProject(slug: string) {
  const p = getProject(slug);
  if (p) useOS.getState().open("project", slug, `${p.name} · Case Study`);
}

export function ProjectsApp() {
  const [cat, setCat] = useState("All");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [q, setQ] = useState("");
  const list = projects.filter(
    (p) =>
      (cat === "All" || p.category === cat) &&
      (!q || `${p.name} ${p.tagline} ${p.stack.join(" ")}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div className="flex h-full">
      <Sidebar className="max-md:hidden">
        <SidebarSection title="Favorites">
          {projectCategories.map((c) => (
            <SidebarItem
              key={c}
              active={cat === c}
              onClick={() => setCat(c)}
              icon={c === "All" ? <I.folder size={15} /> : <I.tag size={15} />}
              label={c === "All" ? "All Projects" : c}
              count={c === "All" ? projects.length : projects.filter((p) => p.category === c).length}
            />
          ))}
        </SidebarSection>
        <SidebarSection title="Locations">
          <SidebarItem icon={<I.github size={15} />} label="GitHub" onClick={() => openUrl(github.url, "GitHub")} />
          <SidebarItem icon={<I.globe size={15} />} label="Work archive" onClick={() => openUrl("/work")} />
        </SidebarSection>
        <div className="mt-auto rounded-lg border border-line bg-win/60 p-3 text-[11.5px] leading-relaxed text-muted">
          Click a project to open its case study in a new window.
        </div>
      </Sidebar>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-12 shrink-0 items-center gap-3 border-b border-line px-4">
          <div className="min-w-0">
            <div className="truncate text-[15px] font-bold text-fg">{cat === "All" ? "All Projects" : cat}</div>
          </div>
          <span className="text-[12px] text-faint">{list.length} items</span>
          <div className="ml-auto flex items-center gap-2">
            <Segmented
              size="sm"
              value={view}
              onChange={setView}
              options={[
                { value: "grid", label: <I.grid size={14} /> },
                { value: "list", label: <I.list size={14} /> },
              ]}
            />
            <label className="flex items-center gap-1.5 rounded-md border border-line-strong bg-win px-2 py-1 text-muted focus-within:border-accent">
              <I.search size={13} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-28 bg-transparent text-[12.5px] text-fg outline-none placeholder:text-faint" />
            </label>
          </div>
        </div>

        <div className="os-scroll min-h-0 flex-1">
          {cat === "All" && !q && (
            <div className="px-5 pt-5">
              <div className="relative overflow-hidden rounded-2xl bg-[#111214] text-white">
                <div className="absolute inset-0 opacity-60" style={{ background: "radial-gradient(60% 90% at 85% 10%, color-mix(in oklab, var(--accent) 55%, transparent), transparent 70%)" }} />
                <div className="relative grid gap-6 p-7 md:grid-cols-[1.4fr_1fr]">
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#ffd60a]">Finder / Selected work</div>
                    <h2 className="mt-3 text-3xl font-bold tracking-tight">Code is the easy part.</h2>
                    <p className="mt-2 max-w-md text-[14px] leading-relaxed text-white/70">
                      Commerce, ERP and ordering systems, from data model to deployment. Each case study says what state the project is in and the trade-offs I made along the way.
                    </p>
                  </div>
                  <pre className="hidden self-end rounded-xl bg-white/[.06] p-4 font-mono text-[11.5px] leading-relaxed text-white/80 md:block">
{`$ ls ~/work
${projects.map((p) => p.slug).join("\n")}`}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {view === "grid" ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4 p-5">
              {list.map((p) => (
                <button
                  key={p.slug}
                  onClick={() => openProject(p.slug)}
                  className="group rounded-2xl border border-line bg-win p-2 text-left transition hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus-visible:ring-3 focus-visible:ring-accent/40"
                >
                  <div className="overflow-hidden rounded-xl">
                    <ProjectCover project={p} index={projects.indexOf(p) + 1} className="transition duration-500 group-hover:scale-[1.03]" />
                  </div>
                  <div className="px-2 pt-3 pb-2">
                    <div className="flex items-center gap-1.5 font-semibold text-fg">
                      {p.name}
                      <I.arrowUpRight size={14} className="text-muted opacity-0 transition group-hover:opacity-100" />
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-muted">{p.tagline}</p>
                    <div className="mt-3 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-wider text-faint">
                      <span>{p.category}</span>
                      <span>{p.year}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <table className="mt-2 w-full text-left text-[13px]">
              <thead className="sticky top-0 bg-win text-[11px] text-muted">
                <tr className="border-b border-line">
                  <th className="px-5 py-2 font-medium">Name</th>
                  <th className="px-2 py-2 font-medium">Category</th>
                  <th className="px-2 py-2 font-medium max-lg:hidden">Stack</th>
                  <th className="px-5 py-2 text-right font-medium">Year</th>
                </tr>
              </thead>
              <tbody>
                {list.map((p, i) => (
                  <tr
                    key={p.slug}
                    onClick={() => openProject(p.slug)}
                    className={`cursor-pointer ${i % 2 ? "bg-black/[.025] dark:bg-white/[.03]" : ""} hover:bg-accent/10`}
                  >
                    <td className="px-5 py-2">
                      <div className="flex items-center gap-2.5">
                        <span className="size-3 rounded-[4px]" style={{ background: p.theme.bg }} />
                        <span className="font-medium text-fg">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-2 py-2 text-muted">{p.category}</td>
                    <td className="px-2 py-2 font-mono text-[11.5px] text-muted max-lg:hidden">{p.stack.slice(0, 4).join(", ")}</td>
                    <td className="px-5 py-2 text-right text-muted tabular-nums">{p.year}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {list.length === 0 && <p className="p-10 text-center text-sm text-muted">No projects match “{q}”.</p>}
        </div>
      </div>
    </div>
  );
}

export function ProjectViewer({ slug }: { slug: string }) {
  const project = getProject(slug);
  if (!project) return <p className="p-8 text-muted">Project not found.</p>;
  const i = projects.indexOf(project);
  const next = projects[(i + 1) % projects.length];
  return (
    <div className="os-scroll h-full">
      <ProjectDetail
        project={project}
        compact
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
