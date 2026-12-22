"use client";

import { motion } from "motion/react";
import { useId, useRef, useState, type ReactNode, type UIEvent } from "react";
import { prefersLessMotion } from "../hooks";
import { haptic } from "./gesture";

export interface TabItem<T extends string> {
  id: T;
  label: string;
  icon: ReactNode;
}

/** The page's own scroller, not a row in it that moves sideways or a list inside a card. */
const isPage = (el: HTMLElement) => el.clientWidth > window.innerWidth * 0.8 && el.scrollHeight > el.clientHeight;

/**
 * An app with tabs, on the phone. The bar floats over the page as glass; reading on makes it small, going back up
 * brings its names back. A tap on the tab you are on goes to the top.
 */
export function Tabbed<T extends string>({ tabs, active, onChange, label, dark = false, tint = "text-accent", children }: { tabs: TabItem<T>[]; active: T; onChange: (id: T) => void; label: string; /** Dark whatever the theme. */ dark?: boolean; tint?: string; children: ReactNode }) {
  const [small, setSmall] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const last = useRef(0);
  const pill = useId();

  const onScroll = (e: UIEvent) => {
    const el = e.target as HTMLElement;
    if (!isPage(el)) return;
    const moved = el.scrollTop - last.current;
    if (Math.abs(moved) < 8) return;
    last.current = el.scrollTop;
    setSmall(moved > 0 && el.scrollTop > 40);
  };

  const tap = (id: T) => {
    haptic(5);
    setSmall(false);
    if (id !== active) {
      last.current = 0;
      return onChange(id);
    }
    const page = [...(root.current?.querySelectorAll<HTMLElement>(".os-scroll") ?? [])].find(isPage);
    page?.scrollTo({ top: 0, behavior: prefersLessMotion() ? "auto" : "smooth" });
  };

  return (
    <div ref={root} className="relative h-full" onScrollCapture={onScroll}>
      {children}
      <motion.nav
        role="tablist"
        aria-label={label}
        className={`absolute inset-x-0 bottom-[max(26px,calc(env(safe-area-inset-bottom)+8px))] z-20 mx-auto flex max-w-[calc(100%-40px)] items-stretch rounded-full p-1 backdrop-blur-2xl backdrop-saturate-150 ${dark ? "bg-[rgba(44,44,48,.72)] shadow-[inset_0_0_0_.5px_rgba(255,255,255,.18),0_8px_28px_rgba(0,0,0,.5)]" : "bg-white/70 shadow-[inset_0_0_0_.5px_rgba(255,255,255,.7),0_0_0_.5px_rgba(0,0,0,.06),0_8px_28px_rgba(0,0,0,.16)] dark:bg-[rgba(44,44,48,.72)] dark:shadow-[inset_0_0_0_.5px_rgba(255,255,255,.18),0_8px_28px_rgba(0,0,0,.5)]"}`}
        initial={false}
        animate={{ width: small ? tabs.length * 58 + 8 : tabs.length * 92 + 8, height: small ? 46 : 60 }}
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
      >
        {tabs.map((tab) => {
          const on = tab.id === active;
          return (
            <button key={tab.id} role="tab" aria-selected={on} aria-label={tab.label} onClick={() => tap(tab.id)} className={`relative flex min-w-0 flex-1 flex-col items-center justify-center rounded-full transition-colors active:opacity-60 ${on ? tint : dark ? "text-white/85" : "text-fg/80"}`}>
              {on && <motion.span layoutId={pill} aria-hidden className={`absolute inset-0 rounded-full ${dark ? "bg-white/14" : "bg-black/[.07] dark:bg-white/14"}`} transition={{ type: "spring", stiffness: 480, damping: 38 }} />}
              <span className="relative grid h-6 place-items-center">{tab.icon}</span>
              <span className={`relative max-w-full overflow-hidden px-1 text-[10.5px] leading-[13px] font-semibold text-ellipsis whitespace-nowrap transition-all duration-200 ${small ? "h-0 opacity-0" : "mt-0.5 h-[13px]"}`}>{tab.label}</span>
            </button>
          );
        })}
      </motion.nav>
    </div>
  );
}
