"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { formatTime } from "./hooks";
import { AppIcon, I } from "./icons";
import { appMeta } from "./meta";
import { runNotice, timeAgo, useNotices, type Delivered } from "./mobile/notices";
import { useOS } from "./store";
import { t } from "@/lib/i18n";

/** Solid instead of glass: this many blurred cards would be slow to move in. */
const SOLID = "panel bg-win! text-fg dark:bg-[#2c2c2f]!";
const CARD = `${SOLID} rounded-[22px]!`;

function NoticeCard({ n, onOpen }: { n: Delivered; onOpen: () => void }) {
  return (
    <motion.li layout="position" exit={{ opacity: 0, x: 60, transition: { duration: 0.16 } }} transition={{ type: "spring", stiffness: 420, damping: 36 }} className={`group relative ${CARD}`}>
      <button
        onClick={() => {
          useNotices.getState().remove(n.id);
          runNotice(n);
          onOpen();
        }}
        className="flex w-full gap-3 rounded-[22px] p-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <AppIcon app={n.app} size={36} />
        <span className="min-w-0 flex-1">
          <span className="flex justify-between gap-2">
            <b className="truncate text-[13px] font-semibold">{n.title}</b>
            <span className="shrink-0 text-[11.5px] text-muted">{timeAgo(n.at)}</span>
          </span>
          <span className="line-clamp-3 text-[12.5px] leading-snug text-fg/80">{n.body}</span>
          <span className="sr-only">, from {appMeta[n.app].title}</span>
        </span>
      </button>
      <button
        onClick={() => useNotices.getState().remove(n.id)}
        aria-label={t(`Clear “${n.title}”`, `Hapus “${n.title}”`)}
        className="absolute -top-1.5 -left-1.5 grid size-5 place-items-center rounded-full border border-line bg-win text-muted opacity-0 shadow transition group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
      >
        <I.x size={10} strokeWidth={3} />
      </button>
    </motion.li>
  );
}

/**
 * Behind the clock: what arrived, with the calendar below it. Slides in from the side of the screen.
 * It is part of the menu bar, which closes it on a click anywhere else.
 */
export function NotificationCenter({ open, close, now, calendar }: { open: boolean; close: () => void; now: Date | null; calendar: ReactNode }) {
  const items = useNotices((s) => s.items);
  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          role="dialog"
          aria-label={t("Notification Center", "Notification Center")}
          // The room on the left is for the cards' shadows, which a scrolling box would cut off.
          className="absolute top-[34px] right-0 max-h-[calc(100dvh-34px)] w-[386px] overflow-y-auto pt-1.5 pr-2.5 pb-12 pl-10 text-left [scrollbar-width:none]"
          initial={{ x: 380 }}
          animate={{ x: 0 }}
          exit={{ x: 380, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
          transition={{ type: "spring", stiffness: 340, damping: 34 }}
        >
          {items.length > 0 ? (
            <>
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className={`${SOLID} rounded-full! px-3 py-1 text-[12.5px] font-bold`}>{t("Notifications", "Notifikasi")}</h2>
                <button onClick={useNotices.getState().clear} className={`${SOLID} rounded-full! px-3 py-1 text-[12px] font-medium`}>
                  {t("Clear All", "Hapus Semua")}
                </button>
              </div>
              <ul className="space-y-2.5">
                <AnimatePresence initial={false} mode="popLayout">
                  {items.map((n) => (
                    <NoticeCard key={n.id} n={n} onOpen={close} />
                  ))}
                </AnimatePresence>
              </ul>
            </>
          ) : (
            <p className={`py-4 text-center text-[13px] font-medium ${CARD}`}>{t("No New Notifications", "Tidak Ada Notifikasi Baru")}</p>
          )}

          <div className={`mt-3 p-4 ${CARD}`}>
            {calendar}
            <div className="mt-3 space-y-1.5 border-t border-line pt-3 text-[12px] font-normal">
              <div className="flex justify-between">
                <span className="text-muted">{t("Your time", "Waktu Anda")}</span>
                <span className="tabular-nums">{now && formatTime(now)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">
                  {profile.coords.city} ({profile.timezoneLabel})
                </span>
                <span className="tabular-nums">{now && formatTime(now, { timeZone: profile.timezone })}</span>
              </div>
            </div>
          </div>
          <div className="mt-3 flex justify-center">
            <button
              onClick={() => {
                close();
                useOS.getState().open("settings", "widgets");
              }}
              className={`${SOLID} rounded-full! px-3.5 py-1 text-[12px] font-medium`}
            >
              {t("Edit Widgets", "Edit Widget")}
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
