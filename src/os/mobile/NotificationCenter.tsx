"use client";

import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect } from "react";
import { useOS, type Notice } from "../store";
import { appMeta } from "../meta";
import { AppIcon } from "../icons";
import { bigTime, useNow } from "../hooks";
import { IOS_EASE, usePan } from "./gesture";
import { closeSheetThen, settlePull, sheetProgress } from "./sheets";
import { runNotice, timeAgo, useNotices, type Delivered } from "./notices";
import { locale, t } from "@/lib/i18n";

/** Notification Centre: pulled down from the top left, like a lock screen with everything that arrived. */
export function NotificationCenter() {
  const items = useNotices((s) => s.items);
  const clear = useNotices((s) => s.clear);
  const now = useNow(15000);
  const H = window.innerHeight;

  // The sheet's bottom edge sits under the finger (and never drops past the top of the screen).
  const y = useTransform(sheetProgress, (v) => Math.min(0, (v - 1) * H));
  // What is behind dims as the sheet comes down.
  const dim = useTransform(sheetProgress, [0, 1], [0, 0.3]);
  // The content trails the sheet a little and fades in, so it arrives in layers instead of all at once.
  const contentY = useTransform(sheetProgress, (v) => Math.max(0, 1 - v) * H * 0.3);
  const headOpacity = useTransform(sheetProgress, [0.2, 0.75], [0, 1]);
  const listY = useTransform(sheetProgress, [0.3, 1], [36, 0]);
  const listOpacity = useTransform(sheetProgress, [0.35, 0.9], [0, 1]);

  // Swipe up on the bottom edge (or the clock) to put it away; it follows the finger 1:1 here too.
  const up = usePan({
    onStart: () => sheetProgress.stop(),
    onMove: ({ dy }) => sheetProgress.set(Math.max(0, Math.min(1, 1 + dy / H))),
    onEnd: ({ dy, vy }) => settlePull(!(dy < -H * 0.18 || vy < -0.35), (vy * 1000) / H),
  });

  return (
    <>
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-[64] bg-black" style={{ opacity: dim }} />
      <motion.div
        className="absolute inset-0 z-[65] text-white shadow-[0_24px_60px_rgba(0,0,0,.35)] will-change-transform"
        style={{ y }}
        role="dialog"
        aria-label="Notification Center"
      >
        <div className="absolute inset-0 bg-[rgba(18,18,24,.55)] backdrop-blur-2xl" />
        <motion.div className="relative flex h-full flex-col" style={{ y: contentY }}>
          <motion.div {...up} style={{ opacity: headOpacity }} className="shrink-0 touch-none px-6 pt-[calc(env(safe-area-inset-top)+30px)] pb-5 text-center">
            <div className="text-[17px] font-semibold text-white/85">{now ? now.toLocaleDateString(locale(), { weekday: "long", month: "long", day: "numeric" }) : ""}</div>
            <div className="text-[84px] leading-none font-bold tracking-tight tabular-nums">
              {now ? bigTime(now) : "9:41"}
            </div>
          </motion.div>

          <motion.div className="flex min-h-0 flex-1 flex-col" style={{ y: listY, opacity: listOpacity }}>
            <div className="flex shrink-0 items-center justify-between px-5 pb-2">
              <span className="text-[19px] font-bold">Notification Center</span>
              {items.length > 0 && (
                <button onClick={clear} className="rounded-full bg-white/20 px-3 py-1 text-[13px] font-semibold active:bg-white/35">
                  Clear
                </button>
              )}
            </div>

            <div className="os-scroll min-h-0 flex-1 space-y-2.5 overscroll-contain px-4 pb-14">
              <AnimatePresence initial={false}>
                {items.map((n) => (
                  <NoticeCard key={n.id} n={n} />
                ))}
              </AnimatePresence>
              {items.length === 0 && <p className="pt-10 text-center text-[15px] text-white/60">{t("No Older Notifications", "Tidak Ada Notifikasi Lama")}</p>}
            </div>
          </motion.div>
        </motion.div>

        <div {...up} role="button" aria-label={t("Close Notification Center", "Tutup Notification Center")} className="absolute inset-x-0 bottom-0 flex touch-none justify-center pt-3 pb-[max(10px,env(safe-area-inset-bottom))]">
          <span className="home-bar block h-[5px] w-[134px] rounded-full bg-white/85" />
        </div>
      </motion.div>
    </>
  );
}

/** Tap to open; swipe left to clear it. */
function NoticeCard({ n }: { n: Delivered }) {
  const remove = useNotices((s) => s.remove);
  const x = useMotionValue(0);
  const pan = usePan({
    onStart: () => x.stop(),
    onMove: ({ dx }) => x.set(Math.min(0, dx)),
    onEnd: ({ dx, dy, vx, cancelled }) => {
      if (!cancelled && (dx < -110 || vx < -0.5)) {
        animate(x, -window.innerWidth, { duration: 0.22, ease: IOS_EASE, onComplete: () => remove(n.id) });
      } else if (!cancelled && Math.abs(dx) < 8 && Math.abs(dy) < 8) {
        remove(n.id);
        closeSheetThen(() => runNotice(n));
      } else {
        animate(x, 0, { type: "spring", stiffness: 500, damping: 40 });
      }
    },
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, height: 0, marginTop: 0, transition: { duration: 0.2 } }}
      style={{ x }}
    >
      <div {...pan} role="button" tabIndex={0} aria-label={`${n.title}. ${n.body}`} className="touch-pan-y rounded-[20px] bg-white/20 p-3 active:bg-white/30">
        <NoticeBody n={n} when={timeAgo(n.at)} />
      </div>
    </motion.div>
  );
}

export function NoticeBody({ n, when }: { n: Pick<Notice, "app" | "title" | "body">; when: string }) {
  return (
    <div className="flex gap-3">
      <AppIcon app={n.app} size={36} />
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-2 text-[11.5px] opacity-65">
          <span className="tracking-wide uppercase">{appMeta[n.app].title}</span>
          <span>{when}</span>
        </div>
        <div className="text-[14.5px] leading-snug font-semibold">{n.title}</div>
        <div className="line-clamp-3 text-[13.5px] leading-snug opacity-85">{n.body}</div>
      </div>
    </div>
  );
}

/* ───────────────────────── Banners ───────────────────────── */

/** New notifications drop in from the top for a few seconds (not in Do Not Disturb). */
export function Banners() {
  const notices = useOS((s) => s.notices);
  const dnd = useNotices((s) => s.dnd);
  const n = notices[0];

  useEffect(() => {
    if (!n) return;
    const t = setTimeout(() => useOS.getState().dismiss(n.id), dnd ? 0 : 5500);
    return () => clearTimeout(t);
  }, [n, dnd]);

  return <AnimatePresence>{n && !dnd && <Banner key={n.id} n={n} />}</AnimatePresence>;
}

function Banner({ n }: { n: Notice }) {
  const y = useMotionValue(0);
  const dismiss = () => useOS.getState().dismiss(n.id);
  const pan = usePan({
    onStart: () => y.stop(),
    onMove: ({ dy }) => y.set(dy < 0 ? dy : dy * 0.15),
    onEnd: ({ dx, dy, vy }) => {
      if (dy < -30 || vy < -0.4) dismiss();
      else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
        dismiss();
        useNotices.getState().remove(n.id);
        runNotice(n);
      } else animate(y, 0, { type: "spring", stiffness: 500, damping: 36 });
    },
  });

  return (
    <motion.div
      className="absolute inset-x-2.5 top-[calc(env(safe-area-inset-top)+8px)] z-[70]"
      initial={{ y: -140, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -140, opacity: 0, transition: { duration: 0.25, ease: IOS_EASE } }}
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
    >
      <motion.div
        {...pan}
        style={{ y }}
        role="status"
        className="glass touch-none rounded-[22px] bg-[rgba(246,246,248,.82)] p-3 text-[#1d1d1f] shadow-[0_12px_40px_rgba(0,0,0,.3)] dark:bg-[rgba(44,44,48,.82)] dark:text-white"
      >
        <NoticeBody n={n} when={t("now", "sekarang")} />
      </motion.div>
    </motion.div>
  );
}
