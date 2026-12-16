"use client";

import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect } from "react";
import { useOS, type Win } from "../store";
import { appMeta, type AppId } from "../meta";
import { AppIcon } from "../icons";
import { AppScreen } from "./AppScreen";
import { IOS_EASE, usePan } from "./gesture";
import { visibleStack } from "./history";
import { quit, switchTo, useTasks } from "./tasks";
import { useHome } from "./home";
import { t } from "@/lib/i18n";

/** Cards are the screen scaled down to this share. */
const CARD = 0.64;

function appLabel(w: Win) {
  if (w.id in appMeta) {
    return w.id === "settings" ? t("Settings", "Pengaturan") : appMeta[w.id as AppId].title;
  }
  return w.title.split(" · ")[0];
}

/**
 * The app switcher: every app left open, as a card showing where it was.
 * Swipe sideways to browse, tap a card to go back to it, flick it up to quit it.
 */
export function Switcher() {
  const open = useTasks((s) => s.switcher);
  return <AnimatePresence>{open && <SwitcherView key="switcher" />}</AnimatePresence>;
}

function SwitcherView() {
  const windows = useOS((s) => s.windows);
  const tasks = useTasks((s) => s.tasks);
  const setSwitcher = useTasks((s) => s.setSwitcher);
  const byId = new Map(windows.map((w) => [w.id, w]));
  const current = visibleStack(windows).map((w) => w.id);

  const items = [...(current.length ? [{ ids: current, current: true }] : []), ...tasks.map((t) => ({ ids: t.screens, current: false }))]
    .map((it) => ({ ...it, wins: it.ids.map((id) => byId.get(id)).filter((w): w is Win => !!w) }))
    .filter((it) => it.wins.length > 0);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") useTasks.getState().setSwitcher(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  function pick(ids: string[], isCurrent: boolean) {
    setSwitcher(false);
    if (!isCurrent) switchTo(ids);
  }

  return (
    <motion.div
      className="absolute inset-0 z-[60] bg-black/45 backdrop-blur-2xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: IOS_EASE }}
      role="dialog"
      aria-label={t("Open apps", "App yang terbuka")}
    >
      <motion.div
        className="flex h-full snap-x snap-mandatory items-center gap-5 overflow-x-auto overflow-y-hidden px-[18vw] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        initial={{ scale: 1.15 }}
        animate={{ scale: 1 }}
        exit={{ scale: 1.15 }}
        transition={{ duration: 0.36, ease: IOS_EASE }}
        onClick={(e) => e.target === e.currentTarget && setSwitcher(false)}
      >
        {items.map((it) => (
          <Card key={it.ids[0]} wins={it.wins} current={it.current} onPick={() => pick(it.ids, it.current)} onQuit={() => quit(it.ids)} />
        ))}
        {items.length === 0 && <p className="w-full text-center text-[15px] text-white/70">{t("No open apps", "Tidak ada app yang terbuka")}</p>}
      </motion.div>
    </motion.div>
  );
}

function Card({ wins, current, onPick, onQuit }: { wins: Win[]; current: boolean; onPick: () => void; onQuit: () => void }) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const root = wins[0];
  const top = wins[wins.length - 1];
  const rootApp = root.id in appMeta ? (root.id as AppId) : null;

  const y = useMotionValue(0);
  const opacity = useTransform(y, [-H * 0.45, 0], [0, 1]);

  const pan = usePan({
    onStart: () => y.stop(),
    onMove: ({ dy }) => y.set(dy < 0 ? dy : dy * 0.2),
    onEnd: ({ dx, dy, vy, cancelled }) => {
      if (!cancelled && (dy < -H * 0.15 || vy < -0.6)) {
        animate(y, -H, { duration: 0.24, ease: IOS_EASE, onComplete: onQuit });
      } else if (!cancelled && Math.abs(dx) < 8 && Math.abs(dy) < 8) {
        onPick();
      } else {
        animate(y, 0, { type: "spring", stiffness: 500, damping: 40 });
      }
    },
  });

  return (
    <motion.div className="flex shrink-0 snap-center flex-col" style={{ y, opacity, width: W * CARD }}>
      <div className="mb-2.5 flex items-center gap-2 px-1 text-white">
        {rootApp && <AppIcon app={rootApp} size={26} />}
        <span className="truncate text-[13.5px] font-semibold">{appLabel(root)}</span>
      </div>
      <div
        {...pan}
        role="button"
        tabIndex={0}
        aria-label={current ? t(`Back to ${appLabel(root)}. Swipe up to close.`, `Kembali ke ${appLabel(root)}. Swipe ke atas untuk menutup.`) : t(`Open ${appLabel(root)}. Swipe up to close.`, `Buka ${appLabel(root)}. Swipe ke atas untuk menutup.`)}
        onKeyDown={(e) => e.key === "Enter" && onPick()}
        className="relative touch-pan-x overflow-hidden rounded-[24px] bg-win shadow-[0_18px_50px_rgba(0,0,0,.45)]"
        style={{ height: H * CARD }}
      >
        <div className="pointer-events-none absolute top-0 left-0 origin-top-left bg-win text-fg" style={{ width: W, height: H, transform: `scale(${CARD})` }} inert>
          <AppScreen win={top} still />
        </div>
      </div>
    </motion.div>
  );
}

/** The bar at the bottom of the home screen: swipe up for the app switcher. */
export function HomeBar() {
  const lift = useMotionValue(0);
  const pan = usePan({
    onStart: () => lift.stop(),
    onMove: ({ dy }) => lift.set(Math.min(0, dy) * 0.3),
    onEnd: ({ dy, vy }) => {
      animate(lift, 0, { type: "spring", stiffness: 500, damping: 36 });
      if (dy < -40 || vy < -0.4) {
        // Like a phone: swiping up while icons jiggle just ends editing.
        if (useHome.getState().editing) useHome.getState().setEditing(false);
        else useTasks.getState().setSwitcher(true);
      }
    },
  });
  return (
    <div {...pan} role="button" aria-label={t("Show open apps", "Tampilkan app yang terbuka")} className="absolute inset-x-0 bottom-0 z-40 flex touch-none justify-center pt-2 pb-[max(6px,env(safe-area-inset-bottom))]">
      <motion.span className="home-bar block h-[5px] w-[134px] rounded-full bg-white/85" style={{ y: lift }} />
    </div>
  );
}
