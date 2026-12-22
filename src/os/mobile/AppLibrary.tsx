"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type MouseEvent } from "react";
import { appMeta, type AppId } from "../meta";
import { useOS } from "../store";
import { AppIcon, I } from "../icons";
import { IOS_EASE, useLongPress } from "./gesture";
import { GROUPS } from "./groups";
import { liftUp } from "./Lift";
import { hideApp, isHidden, unhideApp } from "./home";
import { launch } from "./tasks";
import { openSearchFromTap } from "./Panels";
import { t } from "@/lib/i18n";

const label = (app: AppId) => (app === "settings" ? t("Settings", "Pengaturan") : appMeta[app].title);
const open = (app: AppId, el: Element) => launch(app, el, () => useOS.getState().open(app));

/** An app in the library. Held, it can be put back on the home screen, or taken off it. */
function LibraryApp({ app, size, named, onTap }: { app: AppId; size: number; named?: boolean; onTap: (e: MouseEvent) => boolean }) {
  const hold = useLongPress((el) =>
    liftUp(el.querySelector<HTMLElement>("[data-library]")!, [
      { label: t("Open", "Buka"), icon: <I.arrowUpRight size={18} />, run: () => useOS.getState().open(app) },
      isHidden(app)
        ? { label: t("Add to Home Screen", "Tambah ke Layar Home"), icon: <I.plus size={18} />, run: () => unhideApp(app) }
        : { label: t("Remove from Home Screen", "Hapus dari Layar Home"), icon: <I.minus size={18} />, danger: true, run: () => hideApp(app) },
    ]),
  );
  return (
    <button {...hold} onClick={(e) => onTap(e) || open(app, e.currentTarget.firstElementChild!)} aria-label={t(`Open ${label(app)}`, `Buka ${label(app)}`)} className="no-callout flex flex-col items-center gap-1.5">
      <span data-library className="icon-press block" style={{ borderRadius: size * 0.25 }}>
        <AppIcon app={app} size={size} />
      </span>
      {named && <span className="text-[12px] font-medium">{label(app)}</span>}
    </button>
  );
}

/** The last home page: every app, sorted into labelled boxes. */
export function AppLibrary({ onEditingTap }: { onEditingTap: (e: MouseEvent) => boolean }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const group = GROUPS.find((g) => g.name === expanded);

  return (
    <>
      <button
        onClick={(e) => onEditingTap(e) || openSearchFromTap()}
        className="glass mb-4 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-white/20 text-[15px] text-white/80 [text-shadow:none]"
      >
        <I.search size={16} /> App Library
      </button>
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        {GROUPS.map((g) => {
          // A box shows four apps; with more, the fourth corner is a little cluster that opens the whole group.
          const big = g.apps.length > 4 ? g.apps.slice(0, 3) : g.apps;
          const more = g.apps.length > 4 ? g.apps.slice(3) : [];
          return (
            <section key={g.name} aria-label={g.name}>
              <div className="glass grid aspect-square grid-cols-2 place-items-center gap-2 rounded-[24px] bg-white/18 p-3">
                {big.map((app) => (
                  <LibraryApp key={app} app={app} size={58} onTap={onEditingTap} />
                ))}
                {more.length > 0 && (
                  <button
                    onClick={(e) => onEditingTap(e) || setExpanded(g.name)}
                    aria-label={t(`Show all ${g.apps.length} apps in ${g.name}`, `Tampilkan ${g.apps.length} app di ${g.name}`)}
                    className="grid size-[58px] grid-cols-2 place-items-center gap-1 rounded-[14px] p-1 icon-press"
                  >
                    {more.slice(0, 4).map((app) => (
                      <AppIcon key={app} app={app} size={24} />
                    ))}
                  </button>
                )}
              </div>
              <div className="mt-1.5 text-center text-[12px] font-medium [text-shadow:0_1px_2px_rgba(0,0,0,.4)]">{g.name}</div>
            </section>
          );
        })}
      </div>

      <AnimatePresence>
        {group && (
          <motion.div
            key={group.name}
            className="fixed inset-0 z-[56] grid place-items-center bg-black/30 px-8 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => {
              e.stopPropagation();
              if (e.target === e.currentTarget) setExpanded(null);
            }}
            role="dialog"
            aria-label={group.name}
          >
            <motion.div initial={{ scale: 0.85 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} transition={{ duration: 0.32, ease: IOS_EASE }} className="w-full max-w-[340px]">
              <h3 className="mb-3 text-center text-[24px] font-bold [text-shadow:0_1px_3px_rgba(0,0,0,.35)]">{group.name}</h3>
              <div className="glass grid grid-cols-3 gap-y-5 rounded-[30px] bg-white/18 p-5">
                {group.apps.map((app) => (
                  <LibraryApp key={app} app={app} size={62} named onTap={() => (setExpanded(null), false)} />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
