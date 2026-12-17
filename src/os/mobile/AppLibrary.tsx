"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type MouseEvent } from "react";
import { appMeta, launcherApps, type AppId } from "../meta";
import { useOS } from "../store";
import { AppIcon, I } from "../icons";
import { IOS_EASE } from "./gesture";
import { launch } from "./tasks";
import { openSearchFromTap } from "./Panels";
import { t } from "@/lib/i18n";

/** App Library groups, like the last page of an iPhone's home screen. Every app is in exactly one. */
const GROUPS: { readonly name: string; apps: AppId[] }[] = [
  { get name() { return t("Work", "Kerja"); }, apps: ["projects", "store", "crypto", "itech", "photos", "journal", "resume"] },
  { get name() { return t("Credentials", "Kredensial"); }, apps: ["research", "certificates"] },
  { get name() { return t("Get in touch", "Kontak"); }, apps: ["mail", "messages", "about", "calendar"] },
  { get name() { return t("Utilities", "Utilitas"); }, apps: ["browser", "calculator", "clock", "weather", "maps", "settings"] },
  { get name() { return t("Creativity", "Kreativitas"); }, apps: ["notes", "sketch", "reminders", "music", "terminal"] },
];

// Anything added to the launcher later still shows up somewhere.
const grouped = new Set(GROUPS.flatMap((g) => g.apps));
const rest = launcherApps.filter((a) => !grouped.has(a));
if (rest.length) GROUPS[3].apps.push(...rest);

const label = (app: AppId) => (app === "settings" ? t("Settings", "Pengaturan") : appMeta[app].title);
const open = (app: AppId, el: Element) => launch(app, el, () => useOS.getState().open(app));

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
                  <button key={app} onClick={(e) => onEditingTap(e) || open(app, e.currentTarget)} aria-label={t(`Open ${label(app)}`, `Buka ${label(app)}`)} className="no-callout active:scale-95">
                    <AppIcon app={app} size={58} />
                  </button>
                ))}
                {more.length > 0 && (
                  <button
                    onClick={(e) => onEditingTap(e) || setExpanded(g.name)}
                    aria-label={t(`Show all ${g.apps.length} apps in ${g.name}`, `Tampilkan ${g.apps.length} app di ${g.name}`)}
                    className="grid size-[58px] grid-cols-2 place-items-center gap-1 rounded-[14px] p-1 active:scale-95"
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
                  <button
                    key={app}
                    onClick={(e) => {
                      setExpanded(null);
                      open(app, e.currentTarget.firstElementChild ?? e.currentTarget);
                    }}
                    className="flex flex-col items-center gap-1.5 active:scale-95"
                  >
                    <AppIcon app={app} size={62} />
                    <span className="text-[12px] font-medium">{label(app)}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
