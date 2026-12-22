"use client";

import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { useRef, useState } from "react";
import { profile } from "@/content/profile";
import type { Notice } from "../store";
import { IOS_EASE, haptic, usePan, type Pan } from "./gesture";
import { NoticeBody } from "./NotificationCenter";
import { runNotice, timeAgo, useNotices } from "./notices";
import { t } from "@/lib/i18n";

/** What the lock screen does with a finger that goes up or down. */
export interface LockPan {
  start: () => void;
  move: (p: Pan) => void;
  end: (p: Pan) => void;
}

interface Item extends Pick<Notice, "app" | "title" | "body" | "action"> {
  id: string;
  when: string;
}

/** Cards that show at the edge of a closed pile. */
const PEEK = 2;

/**
 * The notifications on the phone's lock screen: a pile, with a hello on top. A tap spreads it out; then a tap on
 * one unlocks and opens it, and a swipe to the left clears it.
 */
export function LockNotices({ pan, unlock }: { pan: LockPan; unlock: (then?: () => void) => void }) {
  const items = useNotices((s) => s.items);
  const remove = useNotices((s) => s.remove);
  const [greeted, setGreeted] = useState(true);
  const [spread, setSpread] = useState(false);

  const all: Item[] = [
    ...(greeted ? [{ id: "hello", app: "mail" as const, title: profile.name, body: t("Thanks for stopping by 👋 Swipe up to look around.", "Terima kasih sudah mampir 👋 Swipe ke atas untuk mulai melihat-lihat."), when: t("now", "sekarang") }] : []),
    ...items.slice(0, 5).map((n) => ({ ...n, when: timeAgo(n.at) })),
  ];
  const open = spread || all.length < 2;
  const shown = open ? all : all.slice(0, PEEK + 1);

  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, type: "spring", stiffness: 300, damping: 28 }} className="[text-shadow:none]">
      {spread && all.length > 1 && (
        <div className="mb-2 flex items-center justify-between px-2">
          <span className="text-[17px] font-bold">{t("Notifications", "Notifikasi")}</span>
          <button onPointerDown={(e) => e.stopPropagation()} onClick={() => setSpread(false)} className="glass rounded-full bg-white/22 px-3 py-1 text-[13px] font-semibold active:bg-white/35">
            {t("Show Less", "Ringkas")}
          </button>
        </div>
      )}
      <div className={`no-scrollbar relative ${open ? "max-h-[38dvh] overflow-y-auto overscroll-contain rounded-[22px]" : ""}`}>
        <AnimatePresence initial={false}>
          {shown.map((n, i) => (
            <Card
              key={n.id}
              n={n}
              // In a pile, each lies a little lower and smaller than the one over it.
              under={open ? 0 : i}
              first={i === 0}
              pan={pan}
              label={open ? undefined : t(`${all.length} notifications. Show all`, `${all.length} notifikasi. Tampilkan semua`)}
              onTap={() => {
                if (!open) {
                  haptic();
                  setSpread(true);
                } else unlock(n.action ? () => runNotice(n) : undefined);
              }}
              onClear={open ? () => (n.id === "hello" ? setGreeted(false) : remove(n.id)) : undefined}
            />
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function Card({ n, under, first, pan: lock, label, onTap, onClear }: { n: Item; under: number; first: boolean; pan: LockPan; label?: string; onTap: () => void; onClear?: () => void }) {
  const x = useMotionValue(0);
  const axis = useRef<"x" | "y" | null>(null);
  const pan = usePan({
    onStart: () => {
      x.stop();
      axis.current = null;
    },
    onMove: (p) => {
      if (!axis.current && Math.hypot(p.dx, p.dy) > 8) {
        axis.current = Math.abs(p.dx) > Math.abs(p.dy) ? "x" : "y";
        if (axis.current === "y") lock.start();
      }
      if (axis.current === "y") lock.move(p);
      else if (axis.current === "x") x.set(onClear ? Math.min(0, p.dx) : p.dx * 0.12);
    },
    onEnd: (p) => {
      if (!axis.current) return p.cancelled ? undefined : onTap();
      if (axis.current === "y") return lock.end(p);
      if (!p.cancelled && onClear && (p.dx < -110 || p.vx < -0.5)) animate(x, -window.innerWidth, { duration: 0.22, ease: IOS_EASE, onComplete: onClear });
      else animate(x, 0, { type: "spring", stiffness: 500, damping: 40 });
    },
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: under > 1 ? 0.55 : under ? 0.8 : 1, scale: 1 - under * 0.055 }}
      exit={{ opacity: 0, height: 0, marginTop: 0, transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 380, damping: 34 }}
      className={under ? "absolute inset-x-0 overflow-hidden rounded-[22px]" : first ? "relative" : "relative mt-2"}
      style={{ x, zIndex: 5 - under, ...(under ? { bottom: under * -9, height: 60, transformOrigin: "50% 100%" } : {}) }}
      inert={under > 0}
    >
      <div
        {...pan}
        onPointerDown={(e) => {
          // The lock screen follows the finger too, but only once it goes up: see onMove.
          e.stopPropagation();
          pan.onPointerDown(e);
        }}
        role="button"
        tabIndex={0}
        aria-label={label ?? `${n.title}. ${n.body}`}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.stopPropagation();
          onTap();
        }}
        className={`glass touch-none rounded-[22px] bg-white/25 p-3 text-left active:bg-white/35 ${under ? "h-full" : ""}`}
      >
        <div className={under ? "invisible" : ""}>
          <NoticeBody n={n} when={n.when} />
        </div>
      </div>
    </motion.div>
  );
}
