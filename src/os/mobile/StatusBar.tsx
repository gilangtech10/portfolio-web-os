"use client";

import { bigTime, useNow } from "../hooks";
import { I } from "../icons";
import { useNotices } from "./notices";
import { t } from "@/lib/i18n";

const Signal = () => (
  <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" aria-hidden>
    <rect x="0" y="8" width="3" height="4" rx="1" />
    <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
    <rect x="10" y="3" width="3" height="9" rx="1" />
    <rect x="15" y="0" width="3" height="12" rx="1" />
  </svg>
);

const Wifi = () => (
  <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor" aria-hidden>
    <path d="M8.5 2.6c2.3 0 4.4.9 6 2.4.1.1.3.1.4 0l1.1-1.2c.1-.1.1-.3 0-.4A11 11 0 0 0 8.5.3C5.6.3 3 1.5 1 3.4c-.1.1-.1.3 0 .4L2.1 5c.1.1.3.1.4 0a8.7 8.7 0 0 1 6-2.4zm0 3.8c1.3 0 2.5.5 3.4 1.3.1.1.3.1.4 0l1.1-1.2c.1-.1.1-.3 0-.4a7.2 7.2 0 0 0-9.8 0c-.1.1-.1.3 0 .4l1.1 1.2c.1.1.3.1.4 0 .9-.8 2.1-1.3 3.4-1.3zm2.3 2.7c.1-.1.1-.3 0-.4a3.7 3.7 0 0 0-4.6 0c-.1.1-.1.3 0 .4l2.1 2.2c.1.1.3.1.4 0z" />
  </svg>
);

const Battery = () => (
  <svg width="27" height="13" viewBox="0 0 27 13" fill="none" aria-hidden>
    <rect x=".5" y=".5" width="23" height="12" rx="3.8" stroke="currentColor" opacity=".4" />
    <rect x="2" y="2" width="20" height="9" rx="2.5" fill="currentColor" />
    <path d="M25 4.2v4.6c.9-.4 1.5-1.3 1.5-2.3s-.6-1.9-1.5-2.3z" fill="currentColor" opacity=".5" />
  </svg>
);

export const StatusIcons = () => (
  <span className="flex items-center gap-[5px]">
    <Signal />
    <Wifi />
    <Battery />
  </span>
);

/**
 * The time, signal and battery along the top, over the home screen and over every app. Its height is
 * --status (globals.css). Installed, the phone draws its own bar there and this one stays empty.
 */
export function StatusRow({ className = "" }: { className?: string }) {
  const now = useNow(15000);
  const dnd = useNotices((s) => s.dnd);
  return (
    <div className={`phone-status flex h-(--status) shrink-0 items-center justify-between px-7 pt-1 text-[16px] font-semibold ${className}`}>
      <span className="flex items-center gap-1.5 tabular-nums">
        {now ? bigTime(now) : "9:41"}
        {dnd && <I.moon size={13} fill="currentColor" aria-label={t("Focus on", "Focus aktif")} />}
      </span>
      <StatusIcons />
    </div>
  );
}
