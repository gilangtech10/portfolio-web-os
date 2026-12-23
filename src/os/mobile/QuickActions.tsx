"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { projects } from "@/content/projects";
import { articles } from "@/content/journal";
import { newNote, openNoteWindow } from "../apps/notes/store";
import { profile } from "@/content/profile";
import { useOS, useSettings, wallpapers } from "../store";
import type { AppId } from "../meta";
import { AppIcon, I } from "../icons";
import { openProject } from "../finder/files";
import { openArticle } from "../apps/JournalApp";
import { newBrowserTab, openUrl } from "../apps/browser/store";
import { IOS_EASE, useFreshTouch } from "./gesture";
import { hideApp, useHome } from "./home";
import { launch, markLaunch } from "./tasks";
import { t } from "@/lib/i18n";

interface Action {
  label: string;
  icon: ReactNode;
  /** `from` is the held icon, so whatever opens grows out of it. */
  run: (from: Element) => void;
  danger?: boolean;
}

const open = (app: AppId, payload?: string) => (from: Element) => launch(app, from, () => useOS.getState().open(app, payload));
/** A new message: always opens Mail on a fresh draft, even if it was left open on something else. */
const compose = (subject: string) => (from: Element) => {
  markLaunch("mail", from);
  useOS.getState().open("mail", `compose:${subject}`);
};

function actionsFor(app: AppId): Action[] {
  switch (app) {
    case "projects":
      return projects.slice(0, 3).map((p) => ({
        label: p.name,
        icon: <I.folder size={18} />,
        run: (from) => launch(`project:${p.slug}`, from, () => openProject(p.slug)),
      }));
    case "journal":
      return articles.slice(0, 2).map((a) => ({
        label: a.title,
        icon: <I.file size={18} />,
        run: (from) => launch(`article:${a.slug}`, from, () => openArticle(a.slug)),
      }));
    case "notes":
      return [
        {
          label: t("New Note", "Catatan Baru"),
          icon: <I.compose size={18} />,
          run: (from) => {
            const id = newNote();
            launch(`note:${id}`, from, () => openNoteWindow(id));
          },
        },
      ];
    case "mail":
      return [
        { label: t("New Message", "Pesan Baru"), icon: <I.compose size={18} />, run: compose("") },
        { label: t("Contact Me", "Hubungi Saya"), icon: <I.send size={18} />, run: compose(t("Message from your portfolio", "Pesan dari portofolio Anda")) },
      ];
    case "browser":
      return [
        { label: t("New Tab", "Tab Baru"), icon: <I.plus size={18} />, run: (from) => (markLaunch("browser", from), newBrowserTab()) },
        ...profile.socials.map((s) => ({
          label: s.label,
          icon: s.label === "GitHub" ? <I.github size={18} /> : <I.globe size={18} />,
          run: (from: Element) => (markLaunch("browser", from), openUrl(s.url, s.label)),
        })),
      ];
    case "about":
      return [
        { label: t("Get in Touch", "Hubungi Saya"), icon: <I.mail size={18} />, run: compose("") },
        { label: t("Resume", "CV"), icon: <I.file size={18} />, run: open("resume") },
      ];
    case "resume":
      return [
        { label: "Download CV", icon: <I.download size={18} />, run: () => window.open(profile.resumePdf, "_blank", "noopener") },
        { label: t("Let's Work Together", "Ajak Kerja Sama"), icon: <I.mail size={18} />, run: compose(t("Let's work together", "Ajakan kerja sama")) },
      ];
    case "settings": {
      const dark = typeof document !== "undefined" && document.documentElement.dataset.theme === "dark";
      return [
        {
          label: dark ? "Light Mode" : "Dark Mode",
          icon: dark ? <I.sun size={18} /> : <I.moon size={18} />,
          run: () => useSettings.getState().update({ theme: dark ? "light" : "dark" }),
        },
        {
          label: t("Next Wallpaper", "Wallpaper Berikutnya"),
          icon: <I.sparkle size={18} />,
          run: () => {
            const s = useSettings.getState();
            const i = wallpapers.findIndex((w) => w.id === s.wallpaper);
            s.update({ wallpaper: wallpapers[(i + 1) % wallpapers.length].id });
          },
        },
      ];
    }
    default:
      return [];
  }
}

/** Press and hold an app icon: its shortcuts, plus "Edit Home Screen". */
export function QuickActions() {
  const menu = useHome((s) => s.menu);
  return <AnimatePresence>{menu && <Menu key={`${menu.app}-${menu.rect.left}-${menu.rect.top}`} {...menu} />}</AnimatePresence>;
}

const MENU_W = 250;
const ROW_H = 45;

function Menu({ app, el, rect }: { app: AppId; el: Element; rect: { left: number; top: number; width: number; height: number } }) {
  const close = () => useHome.getState().setMenu(null);
  const fresh = useFreshTouch();
  const actions: Action[] = [
    ...actionsFor(app),
    { label: t("Edit Home Screen", "Edit Layar Home"), icon: <I.grid size={18} />, run: () => useHome.getState().setEditing(true) },
    { label: t("Remove from Home Screen", "Hapus dari Layar Home"), icon: <I.minus size={18} />, danger: true, run: () => hideApp(app) },
  ];

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") useHome.getState().setMenu(null);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const W = window.innerWidth;
  const H = window.innerHeight;
  const height = actions.length * ROW_H;
  const below = rect.top + rect.height + 14 + height < H - 24;
  const onLeft = rect.left + rect.width / 2 < W / 2;
  const left = Math.max(12, Math.min(W - MENU_W - 12, onLeft ? rect.left : rect.left + rect.width - MENU_W));
  const origin = `${onLeft ? "left" : "right"} ${below ? "top" : "bottom"}`;

  return (
    <motion.div {...fresh} className="absolute inset-0 z-[55]" onClick={close} onContextMenu={(e) => e.preventDefault()}>
      <motion.div
        className="absolute inset-0 bg-black/25 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      />
      <motion.div
        aria-hidden
        className="absolute"
        style={{ left: rect.left, top: rect.top }}
        initial={{ scale: 1 }}
        animate={{ scale: 1.08 }}
        exit={{ scale: 1, opacity: 0, transition: { duration: 0.15 } }}
        transition={{ type: "spring", stiffness: 500, damping: 26 }}
      >
        <AppIcon app={app} size={rect.width} />
      </motion.div>
      <motion.ul
        role="menu"
        aria-label={t("Quick actions", "Aksi cepat")}
        className="absolute overflow-hidden rounded-[14px] bg-[rgba(246,246,248,.88)] text-[#1d1d1f] shadow-[0_16px_50px_rgba(0,0,0,.3)] backdrop-blur-xl dark:bg-[rgba(44,44,48,.88)] dark:text-white"
        style={{ left, width: MENU_W, transformOrigin: origin, ...(below ? { top: rect.top + rect.height + 14 } : { bottom: H - rect.top + 14 }) }}
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.16 } }}
        transition={{ duration: 0.32, ease: IOS_EASE }}
      >
        {actions.map((a, i) => (
          <li key={a.label} className={i > 0 ? "border-t border-black/10 dark:border-white/10" : ""}>
            <button
              role="menuitem"
              onClick={(e) => {
                e.stopPropagation();
                close();
                a.run(el);
              }}
              className={`flex w-full items-center justify-between gap-3 px-4 text-left text-[15.5px] active:bg-black/10 dark:active:bg-white/10${a.danger ? " text-[#ff3b30] dark:text-[#ff453a]" : ""}`}
              style={{ height: ROW_H }}
            >
              <span className="truncate">{a.label}</span>
              <span className="shrink-0 opacity-80">{a.icon}</span>
            </button>
          </li>
        ))}
      </motion.ul>
    </motion.div>
  );
}
