"use client";

import { AnimatePresence, animate, motion, motionValue, useMotionValue, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { profile } from "@/content/profile";
import { useSettings, wallpapers, type WallpaperId } from "./store";
import { I } from "./icons";
import { StatusIcons } from "./mobile/StatusBar";
import { Avatar } from "./ui";
import { bigTime, useMediaQuery, useNow, useWeather } from "./hooks";
import { IOS_EASE, usePan } from "./mobile/gesture";
import { getLang, inLang, locale, t, type Lang } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

/**
 * How far the visitor is through unlocking: 0 while the lock screen is up,
 * 1 once in. The phone's home screen zooms in with it, as on an iPhone.
 */
export const unlockProgress = motionValue(1);

type Phase = "hello" | "lock";

/** In their own words, so everyone finds theirs. */
const LANGUAGES = [
  { id: "en", name: "English" },
  { id: "id", name: "Bahasa Indonesia" },
] as const;

/**
 * The intro: a handwritten hello, who this is, and the choice of a language, which leads on to the desktop.
 * It is the same for everyone, as no language has been picked yet.
 * `lock`: the lock screen comes after it (iOS on phones, the macOS login on desktops) and waits for the
 * visitor to swipe up or press Enter. `first`: the one the server renders.
 */
export function BootScreen({ onDone, active, first, start, lock }: { onDone: () => void; active: boolean; first: boolean; start: Phase; lock: boolean }) {
  const [phase, setPhase] = useState<Phase>(start);
  const phone = useMediaQuery("(max-width: 767px)");
  // Re-render, not remount, when the language changes on the lock screen.
  useLang();

  useEffect(() => {
    unlockProgress.set(0);
    return () => unlockProgress.set(1);
  }, []);

  function finish() {
    animate(unlockProgress, 1, { duration: 0.5, ease: IOS_EASE });
    onDone();
  }

  function choose(language: Lang) {
    if (!active) return;
    useSettings.getState().update({ language, introduced: true });
    if (lock) setPhase("lock");
    else finish();
  }

  // The lock screen opens with Enter, Space or Esc.
  useEffect(() => {
    if (!active || phase !== "lock") return;
    const key = (e: KeyboardEvent) => {
      if (e.repeat || (e.key !== "Enter" && e.key !== " " && e.key !== "Escape")) return;
      e.preventDefault();
      finish();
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
            role="dialog"
            aria-label="Choose your language / Pilih bahasa"
            className="intro absolute inset-0 flex flex-col items-center justify-center overflow-y-auto px-6 py-8 text-center"
            exit={{ opacity: 0, transition: { duration: 0.6, ease: "easeInOut" } }}
          >
            <div className="intro-hello shrink-0 px-6 pb-2 font-script text-[clamp(104px,min(24vw,30vh),220px)] leading-none" aria-hidden>
              hello.
            </div>
            <div className="intro-name mt-[clamp(12px,3vh,32px)]">
              <p className="text-[clamp(28px,4.4vw,48px)] leading-tight font-bold tracking-[-0.02em]">{profile.name}</p>
              <p className="mt-2 text-[clamp(18px,2vw,24px)] font-medium text-white/75">{inLang("en", () => profile.role)}</p>
            </div>
            <div className="relative mt-[clamp(28px,7vh,72px)] w-full max-w-[440px]">
              <div className="intro-bar pointer-events-none absolute inset-x-0 top-6 mx-auto h-[5px] w-[min(210px,46vw)] overflow-hidden rounded-full bg-white/20" aria-hidden>
                <div className="h-full origin-left rounded-full bg-white" />
              </div>
              <div className="intro-choice">
                <p className="text-[15px] font-medium text-white/75">
                  Choose your language · <span lang="id">Pilih bahasa</span>
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.id}
                      lang={l.id}
                      onClick={() => choose(l.id)}
                      className="h-[52px] rounded-full border border-white/20 bg-white/12 text-[17px] font-semibold text-white transition outline-none hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black active:scale-[.97] active:bg-white active:text-black"
                    >
                      {l.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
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
