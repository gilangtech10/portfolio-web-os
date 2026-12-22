"use client";

import { AnimatePresence, animate, motion, motionValue, useMotionValue, useTransform } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { useSettings, wallpapers, type WallpaperId } from "./store";
import { I } from "./icons";
import { StatusIcons } from "./mobile/StatusBar";
import { Avatar } from "./ui";
import { bigTime, useMediaQuery, useNow, useWeather } from "./hooks";
import { IOS_EASE, usePan } from "./mobile/gesture";
import { getLang, inLang, locale, t } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

/**
 * How far the visitor is through unlocking: 0 while the lock screen is up,
 * 1 once in. The phone's home screen zooms in with it, as on an iPhone.
 */
export const unlockProgress = motionValue(1);

type Phase = "hello" | "lock";

/** When the intro ends: as long as .intro plays in globals.css. */
const INTRO_MS = 3600;

/** "hello" and "halo" in one stroke of the pen, as on a new Mac or iPhone. */
const HELLO = {
  en: "M8 152C34 138 62 96 74 58C82 32 76 16 64 20C48 26 44 70 40 160C44 122 60 92 78 92C96 92 94 116 90 136C87 154 96 162 112 156C132 148 150 128 150 110C150 90 126 88 118 114C111 142 124 162 146 160C164 158 178 144 188 128C206 100 222 62 222 40C222 14 202 16 196 48C190 84 186 116 192 140C197 160 214 164 230 144C248 100 264 62 264 40C264 14 244 16 238 48C232 84 228 116 234 140C239 160 256 164 272 144C279 135 284 122 290 112C298 98 308 92 318 92C296 92 283 110 283 129C283 148 294 160 310 160C330 160 342 144 342 124C342 105 332 92 318 92C324 110 348 114 372 100",
  id: "M8 152C34 138 62 96 74 58C82 32 76 16 64 20C48 26 44 70 40 160C44 122 60 92 78 92C96 92 94 116 90 136C87 154 95 163 107 155C119 147 121 128 131 112C140 98 150 92 161 92C173 92 182 97 186 105C180 96 170 91 158 93C136 97 125 116 125 135C125 151 134 160 146 160C166 160 181 128 187 98C182 128 179 160 198 160C211 160 221 146 228 130C246 100 262 62 262 40C262 14 242 16 236 48C230 84 226 116 232 140C237 160 254 164 270 144C277 135 282 122 288 112C296 98 306 92 316 92C294 92 281 110 281 129C281 148 292 160 308 160C328 160 340 144 340 124C340 105 330 92 316 92C322 110 346 114 370 100",
};

/** Both languages are in the page, as the server can't know which one it will be; the CSS shows one. */
const INTRO = {
  en: { name: `I'm ${profile.name}`, role: inLang("en", () => profile.role), skip: "Click or press any key to skip", tap: "Tap to skip" },
  id: { name: `Saya ${profile.name}`, role: inLang("id", () => profile.role), skip: "Klik atau tekan tombol apa saja untuk lewati", tap: "Ketuk untuk lewati" },
};
const LANGS = ["en", "id"] as const;

/**
 * The intro: a handwritten hello, and who this is. A first visit goes on to the desktop from there.
 * `lock`: the lock screen comes after it (iOS on phones, the macOS login on desktops) and waits for the
 * visitor to swipe up or press Enter. `first`: the one the server renders.
 */
export function BootScreen({ onDone, active, first, start, lock }: { onDone: () => void; active: boolean; first: boolean; start: Phase; lock: boolean }) {
  const [phase, setPhase] = useState<Phase>(start);
  const phone = useMediaQuery("(max-width: 767px)");
  // Re-render, not remount, when the language changes on the lock screen.
  useLang();
  const intro = useRef<HTMLDivElement>(null);

  useEffect(() => {
    unlockProgress.set(0);
    return () => unlockProgress.set(1);
  }, []);

  function finish() {
    animate(unlockProgress, 1, { duration: 0.5, ease: IOS_EASE });
    onDone();
  }
  const next = () => (phase === "hello" && lock ? setPhase("lock") : finish());

  const end = useEffectEvent(next);
  useEffect(() => {
    if (!active || phase !== "hello") return;
    // It has been playing since the first paint, while the scripts loaded: only wait for what is left.
    const played = Number(intro.current?.getAnimations()[0]?.currentTime ?? 0);
    const t = setTimeout(() => end(), Math.max(200, INTRO_MS - played));
    return () => clearTimeout(t);
  }, [active, phase]);

  // Any key skips the intro. The lock screen opens with Enter, Space or Esc.
  useEffect(() => {
    if (!active) return;
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || ["Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
      if (phase === "lock" && e.key !== "Enter" && e.key !== " " && e.key !== "Escape") return;
      e.preventDefault();
      if (!e.repeat) next();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return (
    <motion.div
      className={`fixed inset-0 z-[1000] overflow-hidden text-white select-none ${first ? "intro-first" : ""}`}
      exit={{ opacity: 0, scale: 1.03, filter: "blur(10px)" }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
    >
      {phase === "lock" && (phone ? <PhoneLock onUnlock={onDone} /> : <DesktopLock onUnlock={finish} />)}

      <AnimatePresence>
        {phase === "hello" && (
          <motion.div
            key="hello"
            ref={intro}
            onClick={next}
            className="intro absolute inset-0 flex cursor-pointer flex-col items-center justify-center px-6 text-center"
            exit={{ opacity: 0, transition: { duration: 0.6, ease: "easeInOut" } }}
          >
            {LANGS.map((l) => (
              <div key={l} data-in={l} lang={l} className="flex flex-col items-center">
                <svg viewBox="0 6 380 164" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" className="w-[min(400px,68vw)] overflow-visible" role="img" aria-label={l === "id" ? "halo" : "hello"}>
                  <path d={HELLO[l]} pathLength={1} className="intro-pen" />
                </svg>
                <div className="intro-name mt-[clamp(32px,6vh,60px)]">
                  <p className="text-[clamp(28px,4.4vw,48px)] leading-tight font-bold tracking-[-0.02em]">{INTRO[l].name}</p>
                  <p className="mt-2 text-[clamp(18px,2vw,24px)] font-medium text-white/85">{INTRO[l].role}</p>
                </div>
                <p className="absolute inset-x-6 bottom-[calc(env(safe-area-inset-bottom)+28px)] text-[14px] text-white/70">
                  <span className="pointer-coarse:hidden">{INTRO[l].skip}</span>
                  <span className="hidden pointer-coarse:inline">{INTRO[l].tap}</span>
                </p>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function clock(now: Date | null) {
  return now ? bigTime(now) : "9:41";
}

function longDate(now: Date | null) {
  return now ? now.toLocaleDateString(locale(), { weekday: "long", month: "long", day: "numeric" }) : "";
}

/** A padlock whose shackle springs open on unlock. */
function Padlock({ open }: { open: boolean }) {
  return (
    <svg width="22" height="28" viewBox="0 0 22 28" fill="none" aria-hidden>
      <motion.path
        d="M5 13V8.5a6 6 0 0 1 12 0V13"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        animate={open ? { y: -3, rotate: 26 } : { y: 0, rotate: 0 }}
        style={{ originX: "100%", originY: "100%" }}
        transition={{ type: "spring", stiffness: 500, damping: 22 }}
      />
      <rect x="2" y="12" width="18" height="14" rx="3.5" fill="currentColor" />
    </svg>
  );
}

/* ───────────────────────── Phone: iOS lock screen ───────────────────────── */

function PhoneLock({ onUnlock }: { onUnlock: () => void }) {
  const wallpaper = useSettings((s) => s.wallpaper);
  const theme = useSettings((s) => s.theme);
  const update = useSettings((s) => s.update);
  const now = useNow(10000);
  const weather = useWeather();
  const [opening, setOpening] = useState(false);
  const y = useMotionValue(0);
  const fade = useTransform(y, (v) => 1 + v / (window.innerHeight * 0.5));

  function unlock() {
    if (opening) return;
    setOpening(true);
    const H = window.innerHeight;
    animate(y, -H, { duration: 0.42, ease: IOS_EASE, delay: 0.12 });
    animate(unlockProgress, 1, { duration: 0.5, ease: IOS_EASE, delay: 0.12, onComplete: onUnlock });
  }

  // The whole screen follows the finger up; let go high enough (or flick) to open.
  const pan = usePan({
    onStart: () => {
      y.stop();
      unlockProgress.stop();
    },
    onMove: ({ dy }) => {
      if (opening) return;
      const v = dy < 0 ? dy : dy * 0.12;
      y.set(v);
      unlockProgress.set(Math.max(0, Math.min(1, -v / window.innerHeight)));
    },
    onEnd: ({ dy, vy }) => {
      if (opening) return;
      if (-dy > window.innerHeight * 0.16 || vy < -0.5) unlock();
      else {
        animate(y, 0, { type: "spring", stiffness: 420, damping: 36 });
        animate(unlockProgress, 0, { type: "spring", stiffness: 420, damping: 36 });
      }
    },
  });

  const dark = theme === "dark";

  return (
    <motion.div
      {...pan}
      className="absolute inset-0 touch-none"
      style={{ y }}
      initial={{ opacity: 0, scale: 1.06 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: IOS_EASE }}
      role="dialog"
      aria-label={t("Lock screen", "Layar kunci")}
    >
      <div className={`wp wp-${wallpaper} noise`} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/45" />

      <motion.div className="relative flex h-full flex-col" style={{ opacity: fade }}>
        <div className="phone-status flex h-(--status) items-center justify-between px-7 pt-1 text-[15px] font-semibold">
          <span>{profile.osName}</span>
          <StatusIcons />
        </div>

        <div className="flex flex-col items-center [text-shadow:0_2px_12px_rgba(0,0,0,.25)]">
          <Padlock open={opening} />
          <div className="mt-3 text-[19px] font-semibold text-white/90">{longDate(now)}</div>
          <div className="-mt-1 text-[clamp(84px,25vw,112px)] leading-[1.02] font-bold tracking-[-0.03em] tabular-nums">{clock(now)}</div>
          <div className="mt-2 flex flex-wrap justify-center gap-2 px-4 text-[13px] font-semibold [text-shadow:none]">
            <span className="glass flex items-center gap-1.5 rounded-2xl bg-white/18 px-3 py-2">
              <I.cloudSun size={16} /> {weather ? `${weather.temp}°` : "--°"} {profile.coords.city}
            </span>
            <span className="glass flex items-center gap-1.5 rounded-2xl bg-white/18 px-3 py-2">
              <span className="size-2 rounded-full bg-[#5fe07d]" /> {profile.availability}
            </span>
          </div>
        </div>

        <div className="mt-auto px-3">
          <motion.button
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, type: "spring", stiffness: 300, damping: 28 }}
            onClick={unlock}
            className="glass flex w-full gap-3 rounded-[22px] bg-white/22 p-3 text-left [text-shadow:none] active:bg-white/30"
          >
            <span className="grid size-[38px] shrink-0 place-items-center rounded-[10px] bg-gradient-to-b from-[#5ac8fa] to-[#0a84ff]">
              <I.mail size={20} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex justify-between text-[12px] text-white/70">
                <span className="font-semibold tracking-wide uppercase">Mail</span>
                <span>{t("now", "sekarang")}</span>
              </span>
              <span className="block text-[14.5px] font-semibold">{profile.name}</span>
              <span className="block text-[13.5px] leading-snug text-white/85">{t("Thanks for stopping by 👋 Swipe up to look around.", "Terima kasih sudah mampir 👋 Swipe ke atas untuk mulai melihat-lihat.")}</span>
            </span>
          </motion.button>
        </div>

        <div className="flex items-center justify-between px-11 pt-6 pb-4">
          <button
            onClick={(e) => {
              e.stopPropagation();
              update({ theme: dark ? "light" : "dark" });
            }}
            aria-label={dark ? t("Switch to light mode", "Ganti ke mode terang") : t("Switch to dark mode", "Ganti ke mode gelap")}
            aria-pressed={dark}
            className={`glass grid size-[50px] place-items-center rounded-full transition-colors ${dark ? "bg-white text-black" : "bg-black/30"}`}
          >
            {dark ? <I.moon size={22} /> : <I.sun size={22} />}
          </button>
          <LangSwitch />
          <button
            onClick={(e) => {
              e.stopPropagation();
              update({ wallpaper: nextWallpaper(wallpaper) });
            }}
            aria-label={t("Next wallpaper", "Wallpaper berikutnya")}
            className="glass grid size-[50px] place-items-center rounded-full bg-black/30"
          >
            <I.sparkle size={22} />
          </button>
        </div>

        <button onClick={unlock} className="flex flex-col items-center gap-2.5 pb-[max(10px,env(safe-area-inset-bottom))]">
          <motion.span
            className="text-[14px] font-medium text-white/85"
            animate={{ opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          >
            {t("Swipe up to open", "Swipe ke atas untuk membuka")}
          </motion.span>
          <span className="home-bar block h-[5px] w-[134px] rounded-full bg-white" />
        </button>
      </motion.div>
    </motion.div>
  );
}

/** Switches between the two languages. On the lock screen, so a visitor can pick one before anything else. */
function LangSwitch({ className = "" }: { className?: string }) {
  const id = getLang() === "id";
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        useSettings.getState().update({ language: id ? "en" : "id" });
      }}
      onPointerDown={(e) => e.stopPropagation()}
      aria-label={id ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
      className={`glass flex h-8 items-center gap-1 rounded-full bg-black/25 p-1 text-[12px] font-semibold [text-shadow:none] ${className}`}
    >
      <span className={`rounded-full px-2.5 py-1 ${id ? "text-white/70" : "bg-white text-black"}`}>EN</span>
      <span className={`rounded-full px-2.5 py-1 ${id ? "bg-white text-black" : "text-white/70"}`}>ID</span>
    </button>
  );
}

function nextWallpaper(id: WallpaperId) {
  return wallpapers[(wallpapers.findIndex((w) => w.id === id) + 1) % wallpapers.length].id;
}

/* ───────────────────────── Desktop: macOS login ───────────────────────── */

function DesktopLock({ onUnlock }: { onUnlock: () => void }) {
  const wallpaper = useSettings((s) => s.wallpaper);
  const now = useNow(10000);

  return (
    <motion.div
      className="absolute inset-0 cursor-pointer"
      initial={{ opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.9, ease: IOS_EASE }}
      onClick={onUnlock}
      role="dialog"
      aria-label={t("Login screen", "Layar login")}
    >
      <div className={`wp wp-${wallpaper} noise scale-110 blur-xl`} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-black/20 to-black/55" />
      <LangSwitch className="absolute top-4 right-5 z-10" />

      <div className="relative flex h-full flex-col items-center [text-shadow:0_2px_16px_rgba(0,0,0,.25)]">
        <div className="mt-[9vh] text-[22px] font-semibold text-white/90">{longDate(now)}</div>
        <div className="text-[clamp(96px,13vw,168px)] leading-none font-bold tracking-[-0.03em] text-white/95 tabular-nums">{clock(now)}</div>

        <div className="mt-auto mb-[11vh] flex flex-col items-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6, ease: IOS_EASE }} className="flex flex-col items-center">
            <span className="block overflow-hidden rounded-full shadow-[0_10px_30px_rgba(0,0,0,.35)] ring-1 ring-white/30">
              <Avatar size={78} />
            </span>
            <div className="mt-3 text-[22px] font-semibold">{profile.name}</div>
            <div className="mt-0.5 text-[15px] font-medium text-white/90">
              {profile.role} · {profile.location}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onUnlock();
              }}
              autoFocus
              className="glass mt-5 flex h-11 w-[290px] items-center justify-between rounded-full bg-black/40 pr-1.5 pl-5 text-[15px] font-medium text-white [text-shadow:none] outline-none hover:bg-black/50 focus-visible:ring-2 focus-visible:ring-white/70"
            >
              {t("Press Enter to unlock", "Tekan Enter untuk membuka")}
              <span className="grid size-8 place-items-center rounded-full bg-white/30 text-white">
                <I.arrowRight size={15} />
              </span>
            </button>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
