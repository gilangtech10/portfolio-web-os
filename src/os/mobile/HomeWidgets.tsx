"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { playlist, workingHours } from "@/content/activity";
import { profile } from "@/content/profile";
import { ClockFace, WidgetRows, presence, sky, zoned } from "../Widgets";
import { Artwork, Glyph, PAUSE, PLAY, toggle, usePlayer } from "../apps/player";
import { formatHour, useNow, useWeather } from "../hooks";
import { I, WeatherIcon, weatherLabel } from "../icons";
import { appMeta, type AppId } from "../meta";
import { useOS } from "../store";
import { useLift } from "./Lift";
import { haptic } from "./gesture";
import { useHome } from "./home";
import { launch } from "./tasks";
import { locale, t } from "@/lib/i18n";

/*
 * The two widgets above the icons on the first home page: today in Calendar, and a stack to swipe through.
 * What they show is in the apps too; the profile and the projects have their icons and the Today page.
 */

const open = (app: AppId, el: Element) => launch(app, el, () => useOS.getState().open(app));

/** While icons jiggle, a tap doesn't open anything: MobileHome ends the editing. */
const busy = () => useHome.getState().editing;

const editAction = () => ({ label: t("Edit Home Screen", "Edit Layar Home"), icon: <I.grid size={18} />, run: () => useHome.getState().setEditing(true) });

/** As wide as two icons and the space between them, with its app's name below. */
function Slot({ label, children }: { label: string; children: ReactNode }) {
  const editing = useHome((s) => s.editing);
  return (
    <div className="min-w-0 px-[9px] text-center">
      <div className={`relative aspect-square w-full text-left ${editing ? "jiggle" : ""}`}>{children}</div>
      <span className="mt-1.5 block truncate text-[12px] font-medium [text-shadow:0_1px_2px_rgba(0,0,0,.4)]">{label}</span>
    </div>
  );
}

/** One widget. `data-widget`: its app opens out of it, and closes back into it. */
function Face({ app, label, surface, children }: { app: AppId; label: string; surface?: string; children: ReactNode }) {
  const hold = useLift(() => [{ label: t(`Open ${appMeta[app].title}`, `Buka ${appMeta[app].title}`), icon: <I.arrowUpRight size={18} />, run: () => open(app, document.querySelector(`[data-widget="${app}"]`) ?? document.body) }, editAction()]);
  return (
    <div
      {...hold}
      data-widget={app}
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={(e: MouseEvent<HTMLElement>) => busy() || open(app, e.currentTarget)}
      onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && open(app, e.currentTarget)}
      className={`widget no-callout size-full shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-accent ${surface ? "w-has-surface" : ""}`}
    >
      {surface && <div className="w-surface" style={{ background: surface }} />}
      <div className="relative h-full p-3.5">{children}</div>
    </div>
  );
}

/** Today, and below it whether I am around. */
function CalendarFace() {
  const now = useNow(30_000);
  if (!now) return <div className="widget size-full" />;
  const own = zoned(now, profile.timezone);
  const { online, text } = presence(own);
  const hour = (h: number) => formatHour(h, 0).replace(":00", "");
  const weekday = now.toLocaleDateString(locale(), { weekday: "long" });
  return (
    <Face app="calendar" label={t(`Calendar. ${weekday} ${now.getDate()}. ${profile.availability}. ${text}`, `Kalender. ${weekday} ${now.getDate()}. ${profile.availability}. ${text}`)}>
      <div className="flex h-full flex-col">
        <div className="truncate text-[12px] leading-[14px] font-semibold text-(--w-red) uppercase">{weekday}</div>
        <div className="text-[38px] leading-[42px] font-normal tracking-[-0.02em] tabular-nums">{now.getDate()}</div>
        <WidgetRows
          rows={[
            { title: t("Open to work", "Siap bekerja"), sub: t("Jobs & freelance", "Tetap & freelance"), bar: "bg-(--w-green-dot)" },
            { title: text, sub: `${hour(workingHours.start)} – ${hour(workingHours.end)} ${workingHours.label}`, bar: online ? "bg-(--w-blue)" : "bg-(--w-grey-dot)" },
          ]}
        />
      </div>
    </Face>
  );
}

function WeatherFace() {
  const w = useWeather();
  const now = useNow(60_000);
  const h = now ? zoned(now, profile.timezone).h : 12;
  return (
    <Face app="weather" label={`${t("Weather in", "Cuaca di")} ${profile.coords.city}: ${w ? `${w.temp}°, ${weatherLabel(w.code)}` : t("loading", "memuat")}`} surface={sky(w?.code, h < 6 || h >= 18)}>
      <div className="flex h-full flex-col justify-between">
        <div>
          <div className="truncate text-[14px] leading-[18px] font-semibold">{profile.coords.city}</div>
          <div className="text-[42px] leading-[44px] font-light tracking-[-0.02em]">{w ? `${w.temp}°` : "--°"}</div>
        </div>
        <div className="text-[12px] leading-[15px] font-semibold">
          <WeatherIcon code={w?.code} size={16} />
          <div className="mt-1 truncate">{weatherLabel(w?.code)}</div>
          <div>{w ? `${t("H", "T")}:${w.high}° ${t("L", "R")}:${w.low}°` : t("Loading…", "Memuat…")}</div>
        </div>
      </div>
    </Face>
  );
}

/** The song, with a button that plays it right here. */
function MusicFace() {
  const player = usePlayer();
  const track = playlist[player.index];
  const { art } = track;
  return (
    <Face app="music" label={`${player.playing ? t("Now playing", "Sedang diputar") : t("Paused", "Dijeda")}: ${track.title}, ${track.artist}`} surface={`radial-gradient(120% 90% at 0% 0%, ${art.via} 0%, transparent 70%), linear-gradient(170deg, ${art.from} 0%, ${art.hill} 100%)`}>
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between">
          <Artwork t={track} className="size-[58px] rounded-[10px] shadow-[0_4px_14px_rgba(0,0,0,.3)]" />
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              if (busy()) return;
              e.stopPropagation();
              haptic();
              toggle();
            }}
            aria-label={player.playing ? t("Pause", "Jeda") : t("Play", "Putar")}
            className="-m-1.5 grid size-11 place-items-center rounded-full"
          >
            <span className="grid size-8 place-items-center rounded-full bg-white/25 text-white">
              <Glyph d={player.playing ? PAUSE : PLAY} size={16} />
            </span>
          </button>
        </div>
        <div className="mt-auto">
          <div className="truncate text-[14px] leading-[18px] font-semibold">{track.title}</div>
          <div className="truncate text-[12.5px] leading-[16px] text-(--w-muted)">{track.artist}</div>
        </div>
      </div>
    </Face>
  );
}

function ClockFaces() {
  const now = useNow(1000);
  const own = now && zoned(now, profile.timezone);
  return (
    <Face app="clock" label={`${t("Clock", "Jam")}, ${profile.coords.city}${own ? ` ${formatHour(own.h, own.m)}` : ""}`}>
      <div className="flex h-full flex-col items-center justify-between">
        {own && <ClockFace h={own.h} m={own.m} s={own.s} size={98} />}
        <div className="text-[12px] font-semibold">{profile.coords.city}</div>
      </div>
    </Face>
  );
}

const STACK: { app: AppId; Card: () => ReactNode }[] = [
  { app: "weather", Card: WeatherFace },
  { app: "music", Card: MusicFace },
  { app: "clock", Card: ClockFaces },
];

/** Where the stack was left, also after an app was opened from it or the language changed. */
let turnedTo = 0;

/** Several widgets in one place. The dots beside it show while it turns, and for a moment at first. */
function SmartStack() {
  const [at, setAt] = useState(turnedTo);
  const [dots, setDots] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTop = el.clientHeight * turnedTo;
    timer.current = setTimeout(() => setDots(false), 5000);
    return () => clearTimeout(timer.current);
  }, []);

  return (
    <Slot label={appMeta[STACK[at].app].title}>
      <div
        ref={list}
        data-stack
        onScroll={(e) => {
          const el = e.currentTarget;
          const i = Math.max(0, Math.min(STACK.length - 1, Math.round(el.scrollTop / el.clientHeight)));
          if (i !== at) {
            haptic(5);
            turnedTo = i;
            setAt(i);
          }
          setDots(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setDots(false), 1200);
        }}
        className="widget-stack absolute inset-0 overflow-y-auto rounded-[22px] shadow-[0_12px_32px_rgba(0,0,0,.16)]"
      >
        {STACK.map(({ app, Card }) => (
          <div key={app} className="size-full">
            <Card />
          </div>
        ))}
      </div>
      <div aria-hidden className={`pointer-events-none absolute inset-y-0 -right-[9px] flex flex-col items-center justify-center gap-[5px] transition-opacity duration-300 ${dots ? "" : "opacity-0"}`}>
        {STACK.map((s, i) => (
          <span key={s.app} className={`size-[5px] rounded-full ${i === at ? "bg-white" : "bg-white/45"}`} />
        ))}
      </div>
    </Slot>
  );
}

export function HomeWidgets() {
  return (
    <div className="widgets mb-4 grid grid-cols-2 gap-x-3">
      <Slot label={appMeta.calendar.title}>
        <CalendarFace />
      </Slot>
      <SmartStack />
    </div>
  );
}
