"use client";

import { useState, type CSSProperties, type UIEvent } from "react";
import { AppContent, pageOf } from "../AppContent";
import { SketchTitleActions } from "../apps/sketch/TitleActions";
import { I } from "../icons";
import type { AppId } from "../meta";
import type { Win } from "../store";
import { StatusRow } from "./StatusBar";
import { shareLink } from "./share";
import { t } from "@/lib/i18n";

/**
 * How an app sits on the phone.
 *
 * bar "scroll": an empty bar above the app's own large heading; the title appears in it once that heading
 *   has scrolled away. "title": the title is always there. "none": the app fills the screen itself.
 * bleed: the app's picture runs up behind the status bar. It keeps clear of it with --phone-top.
 * light: white text in the status bar, whatever the theme.
 */
interface Chrome {
  bar: "scroll" | "title" | "none";
  bleed?: boolean;
  light?: boolean;
  bg?: string;
  /** The colour at the top of what it draws there itself. */
  top?: string;
  /** A picture on top ([data-hero] in the app), and the text over it. The bar comes in once it has scrolled away. */
  hero?: "light" | "dark";
}

const CHROME: Partial<Record<AppId, Chrome>> = {
  project: { bar: "none", bleed: true, hero: "light" },
  about: { bar: "none", bleed: true, hero: "dark", bg: "var(--group)", top: "#e6f0ff" },
  resume: { bar: "scroll", bg: "var(--group)" },
  weather: { bar: "none", bleed: true, light: true, top: "#4a7fb5" },
  music: { bar: "none", bleed: true, light: true, top: "#2a3343" },
  maps: { bar: "none", bleed: true, top: "#a9d8f5" },
  compose: { bar: "none", top: "#000000" },
  calculator: { bar: "none", light: true, bg: "#000" },
  clock: { bar: "none", light: true, bg: "#000" },
  terminal: { bar: "none", light: true, bg: "#141416" },
  messages: { bar: "none" },
  browser: { bar: "none", bg: "var(--win-2)" },
  notes: { bar: "scroll", bg: "var(--group)" },
  projects: { bar: "scroll", bg: "var(--group)" },
  journal: { bar: "scroll", bg: "var(--group)" },
  settings: { bar: "scroll", bg: "var(--group)" },
  setting: { bar: "title", bg: "var(--group)" },
  sketch: { bar: "title" },
  crypto: { bar: "scroll", bg: "var(--group)" },
  cipher: { bar: "scroll", bg: "var(--group)" },
};

const BAR = "2.75rem";

export const topColor = (app: AppId) => CHROME[app]?.top;

/** Dark whatever the theme: what lies over it has to be white. */
export const isDark = (app: AppId) => !!CHROME[app]?.light;

export const shortTitle = (w: Win) => {
  return w.app === "settings" ? t("Settings", "Pengaturan") : w.title.split(" · ")[0];
};

function Share({ win, href }: { win: Win; href: string }) {
  return (
    <button onClick={() => void shareLink(href, win.title)} aria-label={t(`Share ${shortTitle(win)}`, `Bagikan ${shortTitle(win)}`)} className="capsule grid size-9 place-items-center text-fg active:opacity-50">
      <I.share size={18} />
    </button>
  );
}

/** One screen of an app: status bar, navigation bar and the app. `onBack` is there on screens that were opened from another. */
export function AppScreen({ win, still, backLabel, onBack, grown }: { win: Win; still?: boolean; backLabel?: string; onBack?: () => void; /** It grew out of a card: closed with a cross, as in the App Store. */ grown?: boolean }) {
  const chrome = CHROME[win.app] ?? { bar: "scroll" };
  const { bleed, light, hero } = chrome;
  const bg = chrome.bg ?? "var(--win)";
  /** 1: something has gone under the bar. 2: so has the large heading. */
  const [scrolled, setScrolled] = useState(0);
  const hasBar = chrome.bar !== "none" || !!onBack;
  const href = win.app === "mail" ? undefined : pageOf(win);
  // With nothing in it, the bar takes no room: it comes in over the app once there is a title to show.
  const overlay = chrome.bar === "scroll" && !onBack && !href;

  const onScroll = (e: UIEvent) => {
    const el = e.target as HTMLElement;
    // Only the app's main scroller, not a list inside it or a row that moves sideways.
    if (el.clientWidth < window.innerWidth * 0.8 || el.scrollHeight <= el.clientHeight) return;
    const picture = hero && el.querySelector<HTMLElement>("[data-hero]");
    if (picture) return setScrolled(el.scrollTop > picture.offsetHeight - 92 ? 2 : 0);
    setScrolled(el.scrollTop > 44 ? 2 : el.scrollTop > 4 ? 1 : 0);
  };

  if (hero) {
    const past = scrolled === 2;
    const glass = past ? "capsule text-fg" : hero === "light" ? "glass bg-black/25 text-white" : "glass bg-white/45 text-[#10213c]";
    const round = `grid size-9 place-items-center rounded-full transition-colors duration-200 active:opacity-50 ${glass}`;
    return (
      <div className="phone-app absolute inset-0" style={{ background: bg }}>
        <div className="absolute inset-0" onScrollCapture={onScroll}>
          <AppContent win={win} still={still} />
        </div>
        {/* Not on the card it grows out of: --grown is set in AppStack. */}
        <div className={`pointer-events-none absolute inset-x-0 top-0 z-20 transition-colors duration-200 ${past ? "text-fg" : hero === "light" ? "text-white" : "text-[#10213c]"}`} style={{ opacity: "var(--grown, 1)" }}>
          <div aria-hidden className={`absolute inset-0 backdrop-blur-xl transition-opacity duration-200 ${past ? "opacity-90" : "opacity-0"}`} style={{ background: bg }} />
          <StatusRow className="relative" />
          <div className="relative flex items-center gap-2 px-4" style={{ height: BAR }}>
            {onBack && !grown && (
              <button onClick={onBack} aria-label={t(`Back to ${backLabel}`, `Kembali ke ${backLabel}`)} className={`pointer-events-auto ${round}`}>
                <I.chevronLeft size={22} className="-ml-0.5" />
              </button>
            )}
            <span className={`absolute inset-x-24 truncate text-center text-[17px] font-semibold transition-opacity duration-200 ${past ? "" : "opacity-0"}`}>{shortTitle(win)}</span>
            <span className="pointer-events-auto ml-auto flex gap-2">
              {href && (
                <button onClick={() => void shareLink(href, win.title)} aria-label={t(`Share ${shortTitle(win)}`, `Bagikan ${shortTitle(win)}`)} className={round}>
                  <I.share size={18} />
                </button>
              )}
              {onBack && grown && (
                <button onClick={onBack} aria-label={t("Close", "Tutup")} className={round}>
                  <I.x size={16} strokeWidth={2.6} />
                </button>
              )}
            </span>
          </div>
        </div>
      </div>
    );
  }

  const top = bleed ? { "--phone-top": hasBar ? `calc(var(--status) + ${BAR})` : "var(--status)" } : {};

  return (
    <div className="phone-app absolute inset-0 flex flex-col" style={{ background: bg, ...top } as CSSProperties}>
      <div className={`z-20 shrink-0 ${bleed ? "absolute inset-x-0 top-0" : "relative"} ${light ? "text-white" : "text-fg"}`} style={bleed ? undefined : { background: bg }}>
        <StatusRow className={bleed && scrolled ? "backdrop-blur-md" : ""} />
        {hasBar && (
          <div className={`flex items-center justify-between px-4 ${overlay ? `absolute inset-x-0 top-full transition-opacity duration-200 ${scrolled === 2 ? "" : "pointer-events-none opacity-0"}` : "relative"}`} style={{ height: BAR, background: overlay ? bg : undefined }}>
            {onBack ? (
              <button onClick={onBack} aria-label={t(`Back to ${backLabel}`, `Kembali ke ${backLabel}`)} className={`grid size-9 place-items-center active:opacity-50 ${light ? "glass rounded-full bg-white/20 text-white" : "capsule text-fg"}`}>
                <I.chevronLeft size={22} className="-ml-0.5" />
              </button>
            ) : (
              <span />
            )}
            {win.app === "sketch" && <span className="mr-auto text-[17px] font-semibold">{shortTitle(win)}</span>}
            {!bleed && win.app !== "sketch" && (
              <span className={`pointer-events-none absolute inset-x-16 truncate text-center text-[17px] font-semibold transition-opacity duration-200 ${chrome.bar === "title" || scrolled === 2 ? "" : "opacity-0"}`}>{shortTitle(win)}</span>
            )}
            <span className="flex items-center">{win.app === "sketch" ? <SketchTitleActions /> : href && <Share win={win} href={href} />}</span>
          </div>
        )}
        {/* What scrolls under the bar fades out, instead of being cut off by a line. */}
        {!bleed && <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-full h-5 transition-opacity duration-200 ${overlay && scrolled === 2 ? "translate-y-11" : ""} ${scrolled ? "" : "opacity-0"}`} style={{ background: `linear-gradient(${bg}, transparent)` }} />}
      </div>
      <div className="relative min-h-0 flex-1" onScrollCapture={onScroll}>
        <AppContent win={win} still={still} />
      </div>
    </div>
  );
}
