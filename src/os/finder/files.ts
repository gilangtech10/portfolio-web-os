import { create } from "zustand";
import { articles } from "@/content/journal";
import { profile } from "@/content/profile";
import { STATUS_COLOR, getProject, projects } from "@/content/projects";
import type { Article, Project } from "@/content/types";
import { openArticle } from "../apps/JournalApp";
import { openUrl } from "../apps/browser/store";
import type { AppId } from "../meta";
import { useOS } from "../store";
import { getLang, inLang, perLang, t } from "@/lib/i18n";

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
const DEMOS: Record<string, { app: AppId; readonly name: string }> = {
  "cryptography-app": { app: "crypto", get name() { return t("Cryptography", "Kriptografi"); } },
  "itech-commerce": { app: "itech", get name() { return "iTECH Store"; } },
};
export const demoOf = (p: Project | undefined) => (p ? DEMOS[p.slug] : undefined);

/** Short names, for people who don't read file extensions. */
const NOTE_NAMES: Record<string, { en: string; id: string }> = {
  "shipping-api-stopped-answering": { en: "Shipping API Fix", id: "Perbaikan API Pengiriman" },
  "safety-gates-trucking-erp": { en: "Safety Gates", id: "Gerbang Keselamatan" },
  "headless-commerce-thesis": { en: "Thesis Notes", id: "Catatan Skripsi" },
};

// Built once per language (names and kinds are words), so switching language needs no rebuild.
export const folders: FileItem[] = perLang(() =>
  projects.map((p) => ({ id: `project:${p.slug}`, name: p.name, type: "folder" as const, kind: t("Folder", "Folder"), project: p, href: `/work/${p.slug}` })),
);

export const notes: FileItem[] = perLang(() =>
  articles.map((a) => ({
    id: `note:${a.slug}`,
    name: NOTE_NAMES[a.slug] ? t(NOTE_NAMES[a.slug].en, NOTE_NAMES[a.slug].id) : a.title,
    type: "note" as const,
    kind: t("Journal article", "Artikel jurnal"),
    article: a,
    href: `/journal/${a.slug}`,
  })),
);

export const resumeFile: FileItem = perLang(() => ({ id: "pdf:resume", name: t("Resume.pdf", "CV.pdf"), type: "pdf" as const, kind: t("PDF document", "Dokumen PDF"), href: profile.resumePdf }));

function buildContents() {
  return new Map<string, FileItem[]>(
    projects.map((p) => {
      const file = (type: FileItem["type"], name: string, kind: string, href?: string): FileItem => ({ id: `${type}:${p.slug}:${name}`, name, type, kind, project: p, href });
      const { live, liveLabel, repo, paper } = p.links;
      const demo = demoOf(p);
      const text = t("Text document", "Dokumen teks");
      const web = t("Web location", "Link web");
      return [
        `project:${p.slug}`,
        [
          file("case", t("Case Study", "Studi Kasus"), t("Case study", "Studi kasus"), `/work/${p.slug}`),
          ...(demo ? [{ ...file("app", demo.name, t("Application", "App")), app: demo.app }] : []),
          file("architecture", t("Architecture", "Arsitektur"), text),
          file("challenges", t("Hard Parts", "Tantangan"), text),
          ...(p.snippet ? [file("code", p.snippet.file.split(" ")[0].split("/").pop()!, t("Source code", "Source code"))] : []),
          ...(live ? [file("link", liveLabel ?? t("Live site", "Live site"), web, live)] : []),
          ...(repo ? [file("link", t("Source Code", "Source Code"), web, repo)] : []),
          ...(paper ? [file("link", t("Published Paper", "Paper Terbit"), web, paper)] : []),
        ],
      ];
    }),
  );
}
const contents = { en: inLang("en", buildContents), id: inLang("id", buildContents) };

export const filesIn = (id: string | null) => (id && contents[getLang()].get(id)) || [];

// Ids differ by language (they carry the file name), so both are kept: an id from either still finds its file.
const byId = new Map(
  (["en", "id"] as const).flatMap((lang) =>
    inLang(lang, () => [...folders, ...notes, resumeFile, ...[...contents[lang].values()].flat()].map((f) => [f.id, f] as const)),
  ),
);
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
  if (p) useOS.getState().open("project", slug, `${p.name} · ${t("Case Study", "Studi Kasus")}`);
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

export const getInfo = (f: FileItem) => useOS.getState().open("info", f.id, t(`${f.name} Info`, `Info ${f.name}`));
