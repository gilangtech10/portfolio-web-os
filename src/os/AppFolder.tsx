"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { getFile, useAppFolder, type FileItem } from "./finder/files";
import { useViewport } from "./hooks";
import { AppIcon } from "./icons";
import { appMeta, type AppId } from "./meta";
import { MENUBAR_H, dockSpace, openFrom, useOS } from "./store";

type Place = { x: number; y: number };

const COLUMN = 104;
const ROW = 102;

const close = () => useAppFolder.setState({ id: null });

/** An open folder of apps: a sheet of glass that grows out of its icon on the desktop. Without one (it is in the Trash) it opens in the middle. */
export function AppFolderPanel({ at, iconWidth }: { at?: Place; iconWidth: number }) {
  const item = getFile(useAppFolder((s) => s.id));
  return <AnimatePresence>{item?.apps && <Panel key={item.id} item={item} at={at} iconWidth={iconWidth} />}</AnimatePresence>;
}

function Panel({ item, at, iconWidth }: { item: FileItem; at?: Place; iconWidth: number }) {
  const { vw, vh } = useViewport();
  const panel = useRef<HTMLDivElement>(null);
  const apps = item.apps!;
  const cols = apps.length <= 4 ? 2 : 3;
  const w = cols * COLUMN + 24;
  const h = Math.ceil(apps.length / cols) * ROW + 58;

  // Beside its icon, on the side with room, and clear of the menu bar and the Dock.
  const onLeft = !!at && at.x > vw / 2;
  const left = at ? (onLeft ? at.x - w - 6 : at.x + iconWidth + 6) : (vw - w) / 2;
  const top = Math.max(MENUBAR_H + 8, Math.min(at ? at.y - 8 : (vh - h) / 2, vh - dockSpace() - h - 8));
  const originY = at ? Math.max(0, Math.min(at.y + 37 - top, h)) : h / 2;

  useEffect(() => {
    const down = (e: PointerEvent) => {
      const el = e.target as Element;
      // Its own icon shuts it by itself.
      if (!panel.current?.contains(el) && !el.closest?.(`[data-icon="${CSS.escape(item.id)}"]`)) close();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("keydown", key);
    window.addEventListener("blur", close);
    return () => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("keydown", key);
      window.removeEventListener("blur", close);
    };
  }, [item.id]);

  function launch(app: AppId, el: HTMLElement) {
    const r = el.getBoundingClientRect();
    close();
    openFrom({ x: r.x + r.width / 2, y: r.y + 34 }, () => useOS.getState().open(app));
  }

  return (
    <motion.div
      ref={panel}
      role="dialog"
      aria-label={item.name}
      className="glass panel absolute z-[690] rounded-[26px]! p-3 text-fg"
      style={{ left, top, width: w, transformOrigin: at ? `${onLeft ? "100%" : "0%"} ${originY}px` : "50% 50%" }}
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <h2 className="px-2 pt-1 pb-2 text-[13px] leading-[20px] font-semibold">{item.name}</h2>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, ${COLUMN}px)` }}>
        {apps.map((app, i) => (
          <button
            key={app}
            // From the keyboard the first app is next; a pointer needs no ring around it.
            autoFocus={i === 0}
            onClick={(e) => launch(app, e.currentTarget)}
            title={appMeta[app].hint}
            className="group flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl px-1 pt-2.5 outline-none transition-colors duration-150 hover:bg-hover focus-visible:ring-2 focus-visible:ring-accent"
            style={{ height: ROW }}
          >
            <span className="transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
              <AppIcon app={app} size={56} />
            </span>
            <span className="line-clamp-1 max-w-full text-center text-[12px] leading-[16px] font-medium">{appMeta[app].title}</span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}
