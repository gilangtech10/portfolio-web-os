"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { MENUBAR_H, dockSpace } from "../store";
import { useViewport } from "../hooks";
import { I } from "../icons";
import { FullPreview } from "./Preview";
import { getFile, openFile, useQuickLook } from "./files";

/**
 * A look inside the selected file without opening it: Space shows it, Space or Esc puts it away.
 * The keyboard stays where it was, so the arrow keys keep moving through the files behind it.
 */
export function QuickLook() {
  const { id, from, close } = useQuickLook();
  const { vw, vh } = useViewport();
  const item = getFile(id);
  const open = !!item;

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.defaultPrevented || (e.key !== " " && e.key !== "Escape")) return;
      if (e.key === " " && (e.target as HTMLElement).closest?.("button,a,input,textarea")) return;
      e.preventDefault();
      close();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, close]);

  const room = vh - MENUBAR_H - dockSpace();
  const w = Math.min(880, vw - 64);
  const h = Math.min(620, room - 24);
  const x = (vw - w) / 2;
  const y = MENUBAR_H + (room - h) / 2;
  const small = { opacity: 0, scale: from ? 0.08 : 0.9, x: from ? from.x - x - w / 2 : 0, y: from ? from.y - y - h / 2 : 0 };

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="quick-look"
          role="dialog"
          aria-label={`Quick Look: ${item.name}`}
          className="fixed z-[780] flex flex-col overflow-hidden rounded-xl bg-win"
          style={{ left: x, top: y, width: w, height: h, boxShadow: "var(--shadow-win)" }}
          initial={small}
          animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
          exit={{ ...small, transition: { duration: 0.2, ease: "easeIn" } }}
          transition={{ type: "spring", stiffness: 420, damping: 36, mass: 0.8 }}
        >
          <header className="flex h-11 shrink-0 items-center gap-3 border-b border-line bg-titlebar px-3">
            <button onClick={close} aria-label="Close Quick Look" className="grid size-[18px] shrink-0 place-items-center rounded-full bg-black/45 text-white hover:bg-black/65 dark:bg-white/30">
              <I.x size={11} strokeWidth={3} />
            </button>
            <div className="min-w-0 flex-1 truncate text-[13px] font-semibold text-fg">{item.name}</div>
            {/* Text has no app of its own: this is where it is read. */}
            {item.type !== "architecture" && item.type !== "challenges" && item.type !== "code" && (
              <button onClick={() => openFile(item)} className="shrink-0 rounded-md border border-line-strong bg-win px-2.5 py-0.5 text-[12px] font-medium text-fg hover:bg-hover">
                {item.type === "folder" ? "Open Folder" : "Open"}
              </button>
            )}
          </header>
          {/* A new file starts at its top. */}
          <div key={item.id} className="os-scroll min-h-0 flex-1">
            <FullPreview item={item} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
