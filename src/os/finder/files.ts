import { create } from "zustand";
import { articles } from "@/content/journal";
import { profile } from "@/content/profile";
import { STATUS_COLOR, getProject, projects } from "@/content/projects";
import type { Article, Project } from "@/content/types";
import { openArticle } from "../apps/JournalApp";
import { openUrl } from "../apps/browser/store";
import type { AppId } from "../meta";
import { useOS } from "../store";

/*
 * The work as files. A project is a folder holding its case study, notes and links; the desktop,
 * the Finder window, Quick Look and Get Info all show these same items.
 */

export interface FileItem {
  /** "project:itech-commerce": also what a window gets as its payload. */
  id: string;
  name: string;
  type: "folder" | "case" | "app" | "architecture" | "challenges" | "code" | "link" | "note" | "pdf";
  kind: string;
  project?: Project;
  article?: Article;
  href?: string;
  app?: AppId;
}

/** Projects that can be tried right here, as an app. */
const DEMOS: Record<string, { app: AppId; name: string }> = {
  "cryptography-app": { app: "crypto", name: "Cryptography" },
};
export const demoOf = (p: Project | undefined) => (p ? DEMOS[p.slug] : undefined);

const NOTE_NAMES: Record<string, string> = {
  "shipping-api-stopped-answering": "biteship-fix",
  "safety-gates-trucking-erp": "safety-gates",
  "headless-commerce-thesis": "thesis-notes",
};

export const folders: FileItem[] = projects.map((p) => ({ id: `project:${p.slug}`, name: p.name, type: "folder", kind: "Folder", project: p, href: `/work/${p.slug}` }));

export const notes: FileItem[] = articles.map((a) => ({
  id: `note:${a.slug}`,
  name: `${NOTE_NAMES[a.slug] ?? a.slug}.md`,
  type: "note",
  kind: "Markdown document",
  article: a,
  href: `/journal/${a.slug}`,
}));

export const resumeFile: FileItem = { id: "pdf:resume", name: "Résumé.pdf", type: "pdf", kind: "PDF document", href: profile.resumePdf };

const contents = new Map<string, FileItem[]>(
  projects.map((p) => {
    const file = (type: FileItem["type"], name: string, kind: string, href?: string): FileItem => ({ id: `${type}:${p.slug}:${name}`, name, type, kind, project: p, href });
    const { live, liveLabel, repo, paper } = p.links;
    const demo = demoOf(p);
    return [
      `project:${p.slug}`,
      [
        file("case", "Case Study", "Case study", `/work/${p.slug}`),
        ...(demo ? [{ ...file("app", demo.name, "Application"), app: demo.app }] : []),
        file("architecture", "Architecture.md", "Markdown document"),
        file("challenges", "Hard Parts.md", "Markdown document"),
        ...(p.snippet ? [file("code", p.snippet.file.split(" ")[0].split("/").pop()!, "Source code")] : []),
        ...(live ? [file("link", liveLabel ?? "Live site", "Web location", live)] : []),
        ...(repo ? [file("link", "Source Code", "Web location", repo)] : []),
        ...(paper ? [file("link", "Published Paper", "Web location", paper)] : []),
      ],
    ];
  }),
);

export const filesIn = (id: string | null) => (id && contents.get(id)) || [];

const byId = new Map([...folders, ...notes, resumeFile, ...[...contents.values()].flat()].map((f) => [f.id, f]));
export const getFile = (id: string | null | undefined) => (id ? byId.get(id) : undefined);

/** The coloured dot a file carries: where its project stands. */
export const tagOf = (f: FileItem) => (f.type === "folder" && f.project ? STATUS_COLOR[f.project.status] : undefined);

/* ───────────────────────── Quick Look ───────────────────────── */

type Point = { x: number; y: number };

interface QuickLookState {
  id: string | null;
  /** The middle of the icon it grows out of. */
  from?: Point;
  show: (id: string, from?: Point) => void;
  /** Keeps up with the selection while it is open. */
  follow: (id: string, from?: Point) => void;
  close: () => void;
}

export const useQuickLook = create<QuickLookState>()((set, get) => ({
  id: null,
  show: (id, from) => set({ id, from }),
  follow: (id, from) => get().id && set({ id, from }),
  close: () => set({ id: null }),
}));

export function toggleQuickLook(id: string, from?: Point) {
  const ql = useQuickLook.getState();
  if (ql.id) ql.close();
  else ql.show(id, from);
}

/* ───────────────────────── Opening ───────────────────────── */

export function openProject(slug: string) {
  const p = getProject(slug);
  if (p) useOS.getState().open("project", slug, `${p.name} · Case Study`);
}

export function openFile(f: FileItem) {
  useQuickLook.getState().close();
  if (f.type === "folder") useOS.getState().open("projects", f.id);
  else if (f.type === "case") openProject(f.project!.slug);
  else if (f.type === "app") useOS.getState().open(f.app!);
  else if (f.type === "note") openArticle(f.article!.slug);
  else if (f.type === "link") openUrl(f.href!, f.name);
  else if (f.type === "pdf") window.open(f.href, "_blank", "noopener");
  // Text has no app of its own: Quick Look reads it.
  else useQuickLook.getState().show(f.id);
}

export const getInfo = (f: FileItem) => useOS.getState().open("info", f.id, `${f.name} Info`);
