"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { playlist } from "@/content/activity";
import { cancelTimer, fmtTimer, pauseTimer, resumeTimer, swElapsed, swToggle, useClock } from "../apps/clockState";
import { Artwork, Glyph, NEXT, PAUSE, PLAY, mmss, position, skip, toggle, usePlayer } from "../apps/player";
import { useNow } from "../hooks";
import type { AppId } from "../meta";
import { useOS } from "../store";
import { useLongPress } from "./gesture";
import { visibleStack } from "./history";
import { useHome } from "./home";
import { useSheet } from "./sheets";
import { launch, useTasks } from "./tasks";
import { t } from "@/lib/i18n";

/** Bars that move with the music. */
const Bars = ({ color }: { color: string }) => (
  <span className="flex h-[15px] items-center gap-[2.5px]" aria-hidden>
    {[0.5, 0.9, 0.65, 1, 0.45].map((h, i) => (
      <i key={i} className="island-bar block w-[2.5px] rounded-full" style={{ height: `${h * 100}%`, background: color, animationDelay: `${i * -0.23}s` }} />
    ))}
  </span>
);

const TimerIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#ff9f0a" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l2.5 2.5M9.5 2.5h5" />
  </svg>
);

function Round({ label, onClick, className = "bg-white/15", children }: { label: string; onClick: () => void; className?: string; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} className={`grid size-12 shrink-0 place-items-center rounded-full active:opacity-60 ${className}`}>
      {children}
    </button>
  );
}

interface Activity {
  id: "timer" | "stopwatch" | "music";
  app: AppId;
  label: string;
  left: ReactNode;
  right: ReactNode;
  full: ReactNode;
}

/** What is going on: a timer first, then the stopwatch, then music. */
function useActivity(): Activity | null {
  const clock = useClock();
  const player = usePlayer();
  // Nothing going on: no need to look at the time four times a second.
  const now = useNow(clock.timerEnd || clock.swStart || player.playing ? 250 : 60_000)?.getTime() ?? 0;

  if (clock.timerEnd || clock.timerLeft !== null) {
    const paused = !clock.timerEnd;
    const left = fmtTimer(paused ? clock.timerLeft! : Math.max(0, clock.timerEnd! - now));
    return {
      id: "timer",
      app: "clock",
      label: t(`Timer, ${left} left`, `Timer, sisa ${left}`),
      left: <TimerIcon size={19} />,
      right: <span className="text-[14px] font-semibold text-[#ff9f0a] tabular-nums">{left}</span>,
      full: (
        <div className="flex h-full items-center gap-3 px-5">
          <Round label={paused ? t("Resume timer", "Lanjutkan timer") : t("Pause timer", "Jeda timer")} onClick={paused ? resumeTimer : pauseTimer} className="bg-[#ff9f0a]/25 text-[#ff9f0a]">
            <Glyph d={paused ? PLAY : PAUSE} />
          </Round>
          <Round label={t("Cancel timer", "Batalkan timer")} onClick={cancelTimer}>
            <Glyph d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
          </Round>
          <span className="ml-auto text-right">
            <span className="block text-[13px] font-medium text-[#ff9f0a]/80">Timer</span>
            <span className="block text-[38px] leading-none font-light text-[#ff9f0a] tabular-nums">{left}</span>
          </span>
        </div>
      ),
    };
  }
  if (clock.swStart) {
    const time = mmss(swElapsed(clock, Math.max(now, clock.swStart)) / 1000);
    return {
      id: "stopwatch",
      app: "clock",
      label: `Stopwatch, ${time}`,
      left: <TimerIcon size={19} />,
      right: <span className="text-[14px] font-semibold text-[#ff9f0a] tabular-nums">{time}</span>,
      full: (
        <div className="flex h-full items-center px-5">
          <Round label={t("Stop stopwatch", "Hentikan stopwatch")} onClick={swToggle} className="bg-[#ff453a]/25 text-[#ff453a]">
            <Glyph d={PAUSE} />
          </Round>
          <span className="ml-auto text-right">
            <span className="block text-[13px] font-medium text-[#ff9f0a]/80">Stopwatch</span>
            <span className="block text-[38px] leading-none font-light text-[#ff9f0a] tabular-nums">{time}</span>
          </span>
        </div>
      ),
    };
  }
  if (player.playing) {
    const track = playlist[player.index];
    const at = position(player, Math.max(now, player.since));
    return {
      id: "music",
      app: "music",
      label: t(`Playing ${track.title}`, `Memutar ${track.title}`),
      left: <Artwork t={track} className="size-[22px] rounded-[6px]" />,
      right: <Bars color={track.art.sun} />,
      full: (
        <div className="flex h-full flex-col px-5 pt-4 pb-3">
          <div className="flex items-center gap-3.5">
            <Artwork t={track} className="size-14 rounded-[13px]" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[16px] font-semibold">{track.title}</span>
              <span className="block truncate text-[15px] text-white/60">{track.artist}</span>
            </span>
            <Bars color={track.art.sun} />
          </div>
          <div className="mt-3 flex items-center gap-2.5 text-[12px] text-white/60 tabular-nums">
            {mmss(at)}
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25">
              <span className="block h-full origin-left rounded-full bg-white" style={{ transform: `scaleX(${at / track.durationSec})` }} />
            </span>
            −{mmss(track.durationSec - at)}
          </div>
          <div className="mt-auto flex items-center justify-center gap-8">
            <Round label={t("Previous", "Sebelumnya")} onClick={() => skip(-1)} className="">
              <Glyph d={NEXT} size={28} flip />
            </Round>
            <Round label={t("Pause", "Jeda")} onClick={toggle} className="">
              <Glyph d={PAUSE} size={34} />
            </Round>
            <Round label={t("Next", "Berikutnya")} onClick={() => skip(1)} className="">
              <Glyph d={NEXT} size={28} />
            </Round>
          </div>
        </div>
      ),
    };
  }
  return null;
}

const CLOSED = { width: 128, height: 34, borderRadius: 17 };
const OPEN = { music: { height: 178, borderRadius: 42 }, clock: { height: 88, borderRadius: 44 } };
const SPRING = { type: "spring", stiffness: 380, damping: 30, mass: 0.9 } as const;

/**
 * The Dynamic Island: what goes on in an app that isn't in front. Tap to go there, press and hold for its
 * controls. An installed app leaves it to the phone, which may have a real one in that place.
 */
export function Island() {
  const activity = useActivity();
  const front = useOS((s) => visibleStack(s.windows).at(-1)?.app);
  const covered = useSheet((s) => !!s.sheet);
  const switcher = useTasks((s) => s.switcher);
  const editing = useHome((s) => s.editing);
  const banner = useOS((s) => s.notices.length > 0);
  /** Which activity shows its controls. When that one ends, the next starts out small. */
  const [held, setHeld] = useState<Activity["id"] | null>(null);
  const shown = activity && activity.app !== front && !covered && !switcher && !editing && !banner ? activity : null;
  if (held && held !== shown?.id) setHeld(null);
  const open = !!held && held === shown?.id;

  const hold = useLongPress(() => setHeld(shown?.id ?? null));

  // It folds up again by itself.
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => setHeld(null), 7000);
    return () => clearTimeout(timer);
  }, [open]);

  const size = open && shown ? { width: Math.min(window.innerWidth - 20, 380), ...OPEN[shown.app as "music" | "clock"] } : CLOSED;

  return (
    <div className="phone-island">
      {open && <div className="absolute inset-0 z-[59]" onPointerDown={() => setHeld(null)} />}
      <AnimatePresence>
        {shown && (
          <motion.div
            key="island"
            className="absolute inset-x-0 top-[5px] z-[60] mx-auto overflow-hidden bg-black text-white shadow-[0_4px_18px_rgba(0,0,0,.25)]"
            initial={{ ...CLOSED, width: 60, opacity: 0, scale: 0.5 }}
            animate={{ ...size, opacity: 1, scale: 1 }}
            exit={{ width: 60, height: 34, opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
            transition={SPRING}
          >
            <AnimatePresence initial={false} mode="popLayout">
              {open ? (
                <motion.div key="full" className="absolute inset-0" initial={{ opacity: 0, scale: 0.8, filter: "blur(6px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={SPRING}>
                  {shown.full}
                </motion.div>
              ) : (
                <motion.button
                  key="small"
                  {...(hold as object)}
                  onClick={(e) => {
                    // Another app, not a further screen of this one, which stays open in the app switcher.
                    const el = e.currentTarget;
                    useOS.getState().minimizeAll();
                    launch(shown.app, el, () => useOS.getState().open(shown.app));
                  }}
                  aria-label={`${shown.label}. ${t("Open", "Buka")} ${shown.app === "clock" ? t("Clock", "Jam") : t("Music", "Musik")}`}
                  className="no-callout absolute inset-0 flex items-center justify-between px-2.5"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                >
                  {shown.left}
                  {shown.right}
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
