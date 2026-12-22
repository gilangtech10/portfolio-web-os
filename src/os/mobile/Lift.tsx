"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { create } from "zustand";
import { IOS_EASE, useFreshTouch, useLongPress } from "./gesture";
import { t } from "@/lib/i18n";

/*
 * Press and hold a card, a row or a photo: it lifts off the page, everything behind it blurs, and what can be
 * done with it is listed below, as in any iOS app. (Icons on the home screen have their own: QuickActions.)
 */

export interface LiftAction {
  label: string;
  icon: ReactNode;
  run: () => void;
  danger?: boolean;
}

interface Lifted {
  el: HTMLElement;
  actions: LiftAction[];
}

const useLifted = create<{ lifted: Lifted | null }>(() => ({ lifted: null }));

const putBack = () => useLifted.setState({ lifted: null });

/** Lift `el` off the page, with these to choose from. */
export const liftUp = (el: HTMLElement, actions: LiftAction[]) => useLifted.setState({ lifted: { el, actions } });

/** Handlers for what can be held. `actions` is read at the moment it is. */
export const useLift = (actions: () => LiftAction[]) => useLongPress((el) => liftUp(el, actions()));

export function LiftMenu() {
  const lifted = useLifted((s) => s.lifted);
  // Whoever leaves the phone layout with something lifted finds it put back.
  useEffect(() => putBack, []);
  return <AnimatePresence>{lifted && <Menu key="lift" {...lifted} />}</AnimatePresence>;
}

const MENU_W = 250;
const ROW_H = 46;
const GAP = 12;

/** Out of sight, keeping its place, until the returned function is called. */
function hide(el: HTMLElement) {
  const before = el.style.visibility;
  el.style.visibility = "hidden";
  return () => {
    el.style.visibility = before;
  };
}

function Menu({ el, actions }: Lifted) {
  const copy = useRef<HTMLDivElement>(null);
  const fresh = useFreshTouch();

  const [place] = useState(() => {
    const r = el.getBoundingClientRect();
    const W = window.innerWidth;
    const H = window.innerHeight;
    const menu = actions.length * ROW_H;
    // As large as it was, or a little larger; smaller if the menu would not fit under it.
    const scale = Math.min(1.03, (W - 24) / r.width, (H - menu - GAP - 130) / r.height);
    const h = r.height * scale;
    const w = r.width * scale;
    const top = Math.max(64, Math.min(r.top - (h - r.height) / 2, H - 48 - menu - GAP - h));
    const left = Math.max(12, Math.min(r.left - (w - r.width) / 2, W - 12 - w));
    const onLeft = r.left + r.width / 2 <= W / 2 + 1;
    return {
      r: { left: r.left, top: r.top, width: r.width, height: r.height },
      to: { x: left - r.left, y: top - r.top, scale },
      menu: { top: top + h + GAP, left: Math.max(12, Math.min(W - MENU_W - 12, onLeft ? left : left + w - MENU_W)), origin: onLeft ? "0% 0%" : "100% 0%" },
      /** On the home screen things have a background of their own. */
      own: !el.closest(".phone-app"),
      round: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 16,
    };
  });

  // A picture of it is what lifts off; the thing itself stays in its place, unseen until this is over.
  useLayoutEffect(() => {
    const twin = el.cloneNode(true) as HTMLElement;
    twin.style.width = "100%";
    twin.style.height = "100%";
    twin.style.margin = "0";
    copy.current?.replaceChildren(twin);
    return hide(el);
  }, [el]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && putBack();
    // The page goes back a screen: nothing to hold on to any more.
    window.addEventListener("keydown", key);
    window.addEventListener("popstate", putBack);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("popstate", putBack);
    };
  }, []);

  return (
    <motion.div {...fresh} className="absolute inset-0 z-[61]" onClick={putBack} onContextMenu={(e) => e.preventDefault()}>
      <motion.div className="absolute inset-0 bg-black/20 backdrop-blur-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.24 }} />
      <motion.div
        aria-hidden
        inert
        className={`phone-lift pointer-events-none absolute origin-top-left overflow-hidden text-left text-fg shadow-[0_24px_60px_rgba(0,0,0,.35)]`}
        style={{ ...place.r, borderRadius: place.round, background: place.own ? undefined : "var(--cell)" }}
        initial={{ x: 0, y: 0, scale: 0.97 }}
        animate={place.to}
        exit={{ x: 0, y: 0, scale: 1, transition: { duration: 0.24, ease: IOS_EASE } }}
        transition={{ type: "spring", stiffness: 420, damping: 30 }}
      >
        <div ref={copy} className="size-full" />
      </motion.div>
      <motion.ul
        role="menu"
        aria-label={t("Actions", "Aksi")}
        className="absolute overflow-hidden rounded-[18px] bg-[rgba(246,246,248,.9)] text-[#1d1d1f] shadow-[0_16px_50px_rgba(0,0,0,.28)] backdrop-blur-xl dark:bg-[rgba(44,44,48,.9)] dark:text-white"
        style={{ left: place.menu.left, top: place.menu.top, width: MENU_W, transformOrigin: place.menu.origin }}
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
                putBack();
                a.run();
              }}
              className={`flex w-full items-center justify-between gap-3 px-4 text-left text-[16px] active:bg-black/10 dark:active:bg-white/10 ${a.danger ? "text-[#ff3b30] dark:text-[#ff453a]" : ""}`}
              style={{ height: ROW_H }}
            >
              <span className="truncate">{a.label}</span>
              <span className="shrink-0 opacity-85">{a.icon}</span>
            </button>
          </li>
        ))}
      </motion.ul>
    </motion.div>
  );
}
