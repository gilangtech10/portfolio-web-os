"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useOS, type Notice } from "./store";
import { AppIcon, I } from "./icons";
import { appMeta } from "./meta";
import { runNotice, useNotices } from "./mobile/notices";
import { t } from "@/lib/i18n";

const GAP = 10;
/** Cards that show below the first one in a closed pile, and how far each sticks out. */
const PEEK = 2;
const EDGE = 9;
/** How long a banner stays, and how long it still has once the pointer has left it. */
const STAY = 8000;
const LINGER = 3000;
/** Past the edge of the screen: the card's width, its margin and its shadow. */
const AWAY = 400;

function Toast({ n, index, spread, y, height, onHeight }: { n: Notice; index: number; spread: boolean; y: number; height?: number; onHeight: (id: string, height: number) => void }) {
  const dismiss = useOS((s) => s.dismiss);
  const content = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const read = useRef(false);
  const under = !spread && index > 0;

  // The clock stands still while the pile is being read.
  useEffect(() => {
    if (spread) {
      read.current = true;
      return;
    }
    const timer = setTimeout(() => dismiss(n.id), read.current ? LINGER : STAY);
    return () => clearTimeout(timer);
  }, [n.id, spread, dismiss]);

  // Cards lie on top of each other, so each has to know how tall it is.
  useLayoutEffect(() => {
    const el = content.current!;
    const measure = () => onHeight(n.id, el.offsetHeight);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [n.id, onHeight]);

  const body = (
    <>
      <AppIcon app={n.app} size={38} />
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-2">
          <b className="truncate text-[13px] leading-[18px] font-semibold">{n.title}</b>
          <span className="relative shrink-0 text-[11.5px] leading-[18px] text-muted">
            <span className={n.action ? "transition-opacity group-focus-within:opacity-0 group-hover:opacity-0" : ""}>{t("now", "sekarang")}</span>
            {n.action && (
              <span aria-hidden className="absolute -top-px right-0 grid size-5 scale-60 place-items-center rounded-full bg-accent text-accent-ink opacity-0 transition group-focus-within:scale-100 group-focus-within:opacity-100 group-hover:scale-100 group-hover:opacity-100">
                <I.arrowUpRight size={12} strokeWidth={2.4} />
              </span>
            )}
          </span>
        </span>
        <span className="line-clamp-2 text-[12.5px] leading-[17px] text-fg/80 group-focus-within:line-clamp-none group-hover:line-clamp-none">{n.body}</span>
        <span className="sr-only">, {t("from", "dari")} {appMeta[n.app].title}</span>
      </span>
    </>
  );
  const row = "flex w-full items-center gap-3 rounded-[22px] p-3.5 text-left";

  return (
    <motion.li
      initial={{ x: AWAY, y: 0, opacity: 0, scale: 1 }}
      animate={{ x: 0, y, height: height ?? "auto", scale: under ? 1 - index * 0.05 : 1, opacity: under && index > PEEK ? 0 : 1 }}
      exit={{ x: AWAY, opacity: 0, transition: { duration: 0.28, ease: [0.4, 0, 0.8, 0.4] } }}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      drag={under ? false : "x"}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={{ left: 0.04, right: 1 }}
      dragMomentum={false}
      onPointerDown={() => (dragged.current = false)}
      onDragStart={() => (dragged.current = true)}
      onDragEnd={(_, { offset, velocity }) => (offset.x > 90 || velocity.x > 450) && dismiss(n.id)}
      style={{ zIndex: 100 - index, transformOrigin: "50% 100%" }}
      inert={under}
      // Solid instead of glass: blur would have to be redrawn for every frame of the way in.
      className="group panel pointer-events-auto absolute inset-x-0 top-0 rounded-[22px]! bg-win! text-fg select-none dark:bg-[#2c2c2f]!"
    >
      <div ref={content} className={`transition-opacity duration-200 ${under ? "opacity-0" : ""}`}>
        {n.action ? (
          <button
            onClick={() => {
              if (dragged.current) return;
              runNotice(n);
              useNotices.getState().remove(n.id);
              dismiss(n.id);
            }}
            className={`${row} cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent`}
          >
            {body}
          </button>
        ) : (
          <div className={row}>{body}</div>
        )}
      </div>
      <button
        onClick={() => dismiss(n.id)}
        aria-label={t("Dismiss notification", "Tutup notifikasi")}
        className="absolute -top-1.5 -left-1.5 grid size-[22px] scale-75 cursor-pointer place-items-center rounded-full border border-line bg-win text-muted opacity-0 shadow-md transition outline-none group-focus-within:scale-100 group-focus-within:opacity-100 group-hover:scale-100 group-hover:opacity-100 hover:text-fg focus-visible:ring-2 focus-visible:ring-accent pointer-coarse:scale-100 pointer-coarse:opacity-100 dark:bg-[#3a3a3e]"
      >
        <I.x size={10} strokeWidth={3} />
      </button>
    </motion.li>
  );
}

/** Banners in the corner, the newest first. Several lie in a pile, which spreads out under the pointer. */
export function Notifications() {
  const notices = useOS((s) => s.notices);
  const dnd = useNotices((s) => s.dnd);
  const [over, setOver] = useState(false);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const onHeight = useCallback((id: string, height: number) => setHeights((h) => (h[id] === height ? h : { ...h, [id]: height })), []);

  // With Focus on they go to Notification Center without a banner.
  useEffect(() => {
    if (dnd) notices.forEach((n) => useOS.getState().dismiss(n.id));
  }, [dnd, notices]);

  const shown = dnd ? [] : [...notices].reverse();
  // The last one can go from under the pointer, which then never leaves.
  if (over && !shown.length) setOver(false);

  const heightOf = (n: Notice) => heights[n.id] ?? 72;
  const front = shown[0] && heights[shown[0].id];
  const tops = shown.map((_, i) => (over ? shown.slice(0, i).reduce((sum, n) => sum + heightOf(n) + GAP, 0) : Math.min(i, PEEK) * EDGE));
  const last = shown.length - 1;

  return (
    <ul
      aria-live="polite"
      onPointerEnter={() => setOver(true)}
      onPointerLeave={() => setOver(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setOver(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOver(false)}
      className={`fixed top-10 right-3 z-[920] w-[350px] ${over ? "pointer-events-auto" : "pointer-events-none"}`}
      // Spread out it also covers the gaps between the cards, so crossing one doesn't close it.
      style={{ height: over && shown.length ? tops[last] + heightOf(shown[last]) : 0 }}
    >
      <AnimatePresence>
        {shown.map((n, i) => (
          <Toast key={n.id} n={n} index={i} spread={over} y={tops[i]} height={over || i === 0 ? heights[n.id] : front} onHeight={onHeight} />
        ))}
      </AnimatePresence>
    </ul>
  );
}
