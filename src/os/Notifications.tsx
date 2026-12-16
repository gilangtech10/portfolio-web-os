"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { useOS, type Notice } from "./store";
import { AppIcon, I } from "./icons";
import { appMeta } from "./meta";
import { runNotice, useNotices } from "./mobile/notices";
import { t } from "@/lib/i18n";

function Toast({ n }: { n: Notice }) {
  const dismiss = useOS((s) => s.dismiss);
  useEffect(() => {
    const t = setTimeout(() => dismiss(n.id), 8000);
    return () => clearTimeout(t);
  }, [n.id, dismiss]);
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 380 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 380, transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 380, damping: 32 }}
      className="group glass panel pointer-events-auto relative w-[350px] cursor-pointer rounded-[22px]! p-3.5 text-fg"
      onClick={() => {
        runNotice(n);
        useNotices.getState().remove(n.id);
        dismiss(n.id);
      }}
      role="status"
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          dismiss(n.id);
        }}
        aria-label={t("Dismiss notification", "Tutup notifikasi")}
        className="absolute -top-2 -left-2 grid size-5 place-items-center rounded-full border border-line bg-menu text-muted opacity-0 shadow transition group-hover:opacity-100"
      >
        <I.x size={10} strokeWidth={3} />
      </button>
      <div className="flex gap-3">
        <AppIcon app={n.app} size={36} />
        <div className="min-w-0 flex-1">
          <div className="flex justify-between gap-2 text-[11px] text-muted">
            <span className="uppercase tracking-wide">{appMeta[n.app].title}</span>
            <span>{t("now", "sekarang")}</span>
          </div>
          <div className="text-[13px] font-semibold">{n.title}</div>
          <div className="line-clamp-3 text-[12.5px] leading-snug text-fg/80">{n.body}</div>
        </div>
      </div>
    </motion.div>
  );
}

export function Notifications() {
  const notices = useOS((s) => s.notices);
  const dnd = useNotices((s) => s.dnd);
  // With Focus on they go to Notification Center without a banner.
  useEffect(() => {
    if (dnd) notices.forEach((n) => useOS.getState().dismiss(n.id));
  }, [dnd, notices]);
  return (
    <div className="pointer-events-none fixed top-9 right-3 z-[920] flex flex-col gap-2">
      <AnimatePresence>
        {(dnd ? [] : notices).map((n) => (
          <Toast key={n.id} n={n} />
        ))}
      </AnimatePresence>
    </div>
  );
}
