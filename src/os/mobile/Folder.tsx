"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AppIcon } from "../icons";
import type { AppId } from "../meta";
import type { HomeFolder } from "../store";
import { IOS_EASE } from "./gesture";
import { folderName, isFolder, renameFolder, useHome, useLayout } from "./home";
import { t } from "@/lib/i18n";

/** A folder on the home screen: its first nine apps, small, behind glass. */
export function FolderIcon({ folder, size, bare }: { folder: HomeFolder; size: number; bare?: boolean }) {
  const mini = size * 0.225;
  return (
    <span
      className="glass grid grid-cols-3 content-start bg-white/30 shadow-[inset_0_0_0_.5px_rgba(255,255,255,.35),0_2px_7px_rgba(0,0,0,.18)]"
      style={{ width: size, height: size, borderRadius: size * 0.25, padding: size * 0.12, gap: size * 0.04 }}
      aria-hidden
    >
      {folder.apps.slice(0, 9).map((app) => (
        // An app put away with the folder shut goes back into its place here.
        <span key={app} data-launch={bare ? undefined : app} className="block">
          <AppIcon app={app} size={mini} />
        </span>
      ))}
    </span>
  );
}

/** The open folder, over the home screen. `tile` draws an app as it is drawn on the home screen. */
export function FolderView({ tile }: { tile: (app: AppId, index: number) => ReactNode }) {
  const id = useHome((s) => s.folder);
  const { grid } = useLayout();
  const folder = grid.filter(isFolder).find((f) => f.id === id);
  return <AnimatePresence>{folder && <Open key={folder.id} folder={folder} tile={tile} />}</AnimatePresence>;
}

function Open({ folder, tile }: { folder: HomeFolder; tile: (app: AppId, index: number) => ReactNode }) {
  const editing = useHome((s) => s.editing);
  const renaming = useHome((s) => s.renaming);
  // An app was dragged out of it: out of sight, but there until the finger lets go of what it holds.
  const leaving = useHome((s) => s.leaving);
  const close = () => useHome.getState().openFolder(null);
  const field = useRef<HTMLInputElement>(null);

  // Out of its icon, and back into it.
  const [from] = useState(() => {
    const r = document.querySelector(`[data-tile="${CSS.escape(folder.id)}"] [data-folder]`)?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0, scale: 0.6, opacity: 0 };
    return { x: r.left + r.width / 2 - window.innerWidth / 2, y: r.top + r.height / 2 - window.innerHeight / 2, scale: 0.2, opacity: 0 };
  });

  useEffect(() => {
    if (renaming) field.current?.select();
  }, [renaming]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && useHome.getState().openFolder(null);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const save = (value: string) => renameFolder(folder.id, value);

  return (
    <motion.div
      className={`absolute inset-0 z-[44] grid place-items-center ${leaving ? "pointer-events-none" : ""}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: leaving ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onClick={(e) => e.target === e.currentTarget && close()}
      role="dialog"
      aria-label={folderName(folder)}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-black/25 backdrop-blur-xl" />
      <motion.div className="w-[min(320px,calc(100%-40px))]" initial={from} animate={{ x: 0, y: 0, scale: 1, opacity: 1 }} exit={{ ...from, transition: { duration: 0.26, ease: IOS_EASE } }} transition={{ type: "spring", stiffness: 420, damping: 36 }}>
        {editing || renaming ? (
          <input
            ref={field}
            defaultValue={folderName(folder)}
            onBlur={(e) => {
              save(e.target.value);
              useHome.setState({ renaming: false });
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              e.stopPropagation();
            }}
            aria-label={t("Folder name", "Nama folder")}
            maxLength={24}
            enterKeyHint="done"
            autoComplete="off"
            className="mb-5 h-12 w-full rounded-2xl bg-white/25 text-center text-[26px] font-bold outline-none"
          />
        ) : (
          <h2 className="mb-5 h-12 truncate text-center text-[32px] leading-[48px] font-bold [text-shadow:0_1px_4px_rgba(0,0,0,.3)]">{folderName(folder)}</h2>
        )}
        <div data-folder-view={folder.id} className="glass min-h-[300px] rounded-[38px] bg-white/28 p-5 shadow-[inset_0_0_0_.5px_rgba(255,255,255,.3)]">
          <div className="grid grid-cols-3 gap-y-5">{folder.apps.map(tile)}</div>
        </div>
      </motion.div>
    </motion.div>
  );
}
