"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { STATUS_COLOR, projects, statusLabel } from "@/content/projects";
import { formatDate } from "@/content/journal";
import type { Project } from "@/content/types";
import { ArticleView } from "@/components/ArticleView";
import { ProjectCover } from "@/components/ProjectCover";
import { ProjectDetail } from "@/components/ProjectDetail";
import { CodeBlock } from "@/components/Rich";
import { I } from "../icons";
import { Btn } from "../ui";
import { FileIcon } from "./FileIcon";
import { demoOf, filesIn, openFile, openProject, type FileItem } from "./files";
import { useOS } from "../store";
import { appMeta } from "../meta";
import { t } from "@/lib/i18n";

const ResumeContent = dynamic(() => import("@/components/ResumeContent").then((m) => m.ResumeContent), { ssr: false });

function Status({ project }: { project: Project }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2 rounded-full" style={{ background: STATUS_COLOR[project.status] }} />
      {statusLabel(project.status)}
    </span>
  );
}

/** What there is to know about a file: in the Finder's preview and in its Info window. */
export function factsOf(f: FileItem): [string, ReactNode][] {
  if (f.article) {
    return [
      [t("Category", "Kategori"), f.article.category],
      [t("Written", "Ditulis"), formatDate(f.article.date, { day: "numeric", month: "short", year: "numeric" })],
      [t("Length", "Durasi baca"), f.article.readTime],
    ];
  }
  if (f.type === "link") return [[t("Where", "Alamat"), f.href!.replace(/^https?:\/\//, "").replace(/\/$/, "")]];
  if (f.project && (f.type === "folder" || f.type === "case")) {
    const p = f.project;
    return [
      ["Status", <Status key="s" project={p} />],
      [t("Role", "Role"), p.role],
      [t("Client", "Klien"), p.client],
      [t("Team", "Tim"), p.team],
      ["Timeline", `${p.year} · ${p.duration}`],
    ];
  }
  return f.project ? [[t("Project", "Proyek"), f.project.name]] : [];
}

export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="text-[12px]">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4 border-t border-line py-[5px] first:border-0">
          <dt className="shrink-0 text-muted">{k}</dt>
          <dd className="selectable min-w-0 text-right text-fg [overflow-wrap:anywhere]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Tags({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span key={item} className="rounded-full bg-black/[.06] px-2 py-0.5 text-[11.5px] text-fg/85 dark:bg-white/[.1]">
          {item}
        </span>
      ))}
    </div>
  );
}

export const Cover = ({ project }: { project: Project }) => <ProjectCover project={project} index={projects.indexOf(project) + 1} />;

/** The text files in a project's folder. */
function TextFile({ item }: { item: FileItem }) {
  const p = item.project!;
  if (item.type === "code") return <CodeBlock code={p.snippet!.code} lang={p.snippet!.lang} file={p.snippet!.file} />;
  const parts =
    item.type === "architecture"
      ? p.architecture.map((l) => ({
          heading: l.layer,
          body: (
            <ul className="mt-1 list-disc space-y-0.5 pl-5 marker:text-faint">
              {l.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          ),
        }))
      : p.challenges.map((c) => ({ heading: c.title, body: <p className="mt-1">{c.body}</p> }));
  return (
    <div className="selectable text-[13.5px] leading-relaxed text-fg/80">
      <h2 className="text-[19px] font-bold tracking-tight text-fg">{item.name}</h2>
      <p className="text-[12.5px] text-muted">{p.name}</p>
      {parts.map((s) => (
        <section key={s.heading} className="mt-4">
          <h3 className="text-[14px] font-semibold text-fg">{s.heading}</h3>
          {s.body}
        </section>
      ))}
    </div>
  );
}

/** The right-hand side of the Finder window. */
export function PreviewPane({ item }: { item: FileItem }) {
  const p = item.project;
  const demo = demoOf(p);
  if (p && (item.type === "folder" || item.type === "case")) {
    return (
      <div className="mx-auto max-w-[460px] p-4">
        <div className="overflow-hidden rounded-lg shadow-[0_0_0_.5px_rgba(0,0,0,.15),0_6px_18px_rgba(0,0,0,.14)]">
          <Cover project={p} />
        </div>
        <h2 className="mt-4 text-[17px] font-bold tracking-tight text-fg">{p.name}</h2>
        <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{p.tagline}</p>
        <Btn variant="primary" className="mt-3 w-full" onClick={() => openProject(p.slug)}>
          {t("Open Case Study", "Buka Studi Kasus")}
        </Btn>
        {demo && (
          <Btn className="mt-2 w-full" onClick={() => useOS.getState().open(demo.app)}>
            <I.play size={12} /> {t("Try It", "Coba Langsung")}
          </Btn>
        )}
        <h3 className="mt-5 mb-1 text-[12px] font-bold text-fg">{t("Information", "Informasi")}</h3>
        <Facts rows={factsOf(item)} />
        <h3 className="mt-4 mb-2 text-[12px] font-bold text-fg">Stack</h3>
        <Tags items={p.stack} />
      </div>
    );
  }
  if (p && item.type !== "link" && item.type !== "app") {
    return (
      <div className="p-5">
        <TextFile item={item} />
      </div>
    );
  }
  return (
    <div className="mx-auto flex max-w-[460px] flex-col items-center p-6">
      <FileIcon item={item} size={112} />
      <h2 className="mt-4 text-center text-[16px] font-bold tracking-tight text-fg">{item.article?.title ?? item.name}</h2>
      <p className="text-[12px] text-muted">{item.kind}</p>
      {item.app && <p className="mt-3 text-[13px] text-fg/80">{appMeta[item.app].hint}</p>}
      {item.article && <p className="mt-3 text-[13px] leading-relaxed text-fg/80">{item.article.excerpt}</p>}
      <Btn variant="primary" className="my-4 w-full" onClick={() => openFile(item)}>
        Open
      </Btn>
      <div className="w-full">
        <Facts rows={factsOf(item)} />
      </div>
    </div>
  );
}

/** The whole file, as Quick Look shows it. */
export function FullPreview({ item }: { item: FileItem }) {
  const p = item.project;
  if (item.article) return <ArticleView article={item.article} compact />;
  if (item.type === "pdf") return <ResumeContent />;
  if (p && item.type === "case") return <ProjectDetail project={p} compact />;
  if (p && item.type === "folder") {
    return (
      <div className="grid gap-6 p-6 md:grid-cols-[1.35fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-xl shadow-[0_0_0_.5px_rgba(0,0,0,.15),0_10px_30px_rgba(0,0,0,.18)]">
            <Cover project={p} />
          </div>
          <p className="selectable mt-4 text-[13.5px] leading-relaxed text-fg/85">{p.summary}</p>
        </div>
        <div>
          <h2 className="text-[22px] font-bold tracking-tight text-fg">{p.name}</h2>
          <p className="mb-3 text-[12px] text-muted">
            {item.kind} · {t(`${filesIn(item.id).length} items`, `${filesIn(item.id).length} item`)}
          </p>
          <Facts rows={factsOf(item)} />
          <div className="mt-4">
            <Tags items={p.stack} />
          </div>
        </div>
      </div>
    );
  }
  if (p && item.type !== "link" && item.type !== "app") {
    return (
      <div className="mx-auto max-w-2xl p-7">
        <TextFile item={item} />
      </div>
    );
  }
  return (
    <div className="grid h-full place-items-center p-8 text-center">
      <div>
        <div className="mb-4 flex justify-center">
          <FileIcon item={item} size={140} />
        </div>
        <h2 className="text-[18px] font-bold text-fg">{item.name}</h2>
        <p className="selectable mt-1 text-[13px] text-muted [overflow-wrap:anywhere]">{item.app ? appMeta[item.app].hint : item.href}</p>
      </div>
    </div>
  );
}
