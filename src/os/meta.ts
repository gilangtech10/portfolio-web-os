export type AppId =
  | "projects"
  | "about"
  | "resume"
  | "journal"
  | "services"
  | "mail"
  | "terminal"
  | "sketch"
  | "settings"
  | "project"
  | "article"
  | "system";

export interface AppMeta {
  title: string;
  w: number;
  h: number;
  minW: number;
  minH: number;
  resizable?: boolean;
  /** Standalone, SEO-friendly page for this app */
  href?: string;
  /** Short description used by Spotlight */
  hint: string;
}

export const appMeta: Record<AppId, AppMeta> = {
  projects: { title: "Projects", w: 1040, h: 680, minW: 560, minH: 400, href: "/work", hint: "Case studies & selected work" },
  about: { title: "About Me", w: 880, h: 640, minW: 480, minH: 400, href: "/about", hint: "Who I am and how I work" },
  resume: { title: "Résumé", w: 920, h: 700, minW: 520, minH: 420, href: "/resume", hint: "Experience, skills & education" },
  journal: { title: "Journal", w: 1000, h: 660, minW: 560, minH: 400, href: "/journal", hint: "Engineering field notes" },
  services: { title: "Services", w: 900, h: 680, minW: 520, minH: 420, href: "/services", hint: "Ways to work together" },
  mail: { title: "Mail", w: 1020, h: 640, minW: 620, minH: 400, href: "/contact", hint: "Send me a message" },
  sketch: { title: "Sketch", w: 1080, h: 720, minW: 560, minH: 420, hint: "Whiteboard — sketch diagrams & notes" },
  terminal: { title: "Terminal", w: 720, h: 460, minW: 420, minH: 260, hint: "zsh — type help" },
  settings: { title: "System Settings", w: 820, h: 600, minW: 620, minH: 420, hint: "Appearance, wallpaper & dock" },
  project: { title: "Project", w: 980, h: 700, minW: 520, minH: 400, hint: "Case study" },
  article: { title: "Article", w: 820, h: 700, minW: 480, minH: 400, hint: "Journal article" },
  system: { title: "About This Portfolio", w: 300, h: 420, minW: 300, minH: 420, resizable: false, hint: "System information" },
};

export const dockApps: AppId[] = ["projects", "about", "resume", "journal", "services", "mail", "sketch", "terminal"];
