"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { profile } from "@/content/profile";
import { useSettings } from "../store";
import { formatTime, useMediaQuery, useNow } from "../hooks";
import { Tabbed } from "../mobile/TabBar";
import { ClockFace, pad, zoned } from "../Widgets";
import { I } from "../icons";
import { cancelTimer, fmtTimer, pauseTimer, resumeTimer, startTimer, swLapOrReset, swToggle, useClock } from "./clockState";
import { t } from "@/lib/i18n";

/** The current time, refreshed on every animation frame while `on` (for the stopwatch's hundredths). */
function useTicker(on: boolean) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!on) return;
    let id = requestAnimationFrame(function tick() {
      setT(Date.now());
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [on]);
  return t;
}

function fmtStopwatch(ms: number) {
  const m = Math.floor(ms / 60000);
  const s = Math.floor(ms / 1000) % 60;
  const cs = Math.floor(ms / 10) % 100;
  return `${pad(m)}:${pad(s)},${pad(cs)}`;
}

/* ───────────────────────── App ───────────────────────── */

type Tab = "world" | "stopwatch" | "timer";

export function ClockApp() {
  const [tab, setTab] = useState<Tab>("world");
  const phone = useMediaQuery("(max-width: 767px)");
  const tabs: { id: Tab; label: string; icon: ReactNode }[] = [
    { id: "world", label: t("World Clock", "Jam Dunia"), icon: <I.globe size={22} /> },
    { id: "stopwatch", label: "Stopwatch", icon: <I.clock size={22} /> },
    { id: "timer", label: "Timer", icon: <TimerGlyph /> },
  ];
  const page = (
    <>
      {tab === "world" && <WorldClock />}
      {tab === "stopwatch" && <Stopwatch />}
      {tab === "timer" && <Timer />}
    </>
  );
  if (phone)
    return (
      <div className="h-full bg-black text-white">
        <Tabbed tabs={tabs} active={tab} onChange={setTab} label={t("Clock", "Jam")} dark tint="text-[#ff9f0a]">
          {/* The list goes on under the bar; the others keep clear of it. */}
          <div className={`h-full ${tab === "world" ? "" : "pb-24"}`}>{page}</div>
        </Tabbed>
      </div>
    );
  return (
    <div className="flex h-full flex-col bg-black text-white">
      <div className="min-h-0 flex-1">
        {page}
      </div>
      <nav className="flex shrink-0 justify-around border-t border-white/10 bg-[#121214] pt-1.5 pb-[max(6px,calc(env(safe-area-inset-bottom)+14px))]" aria-label={t("Clock", "Jam")}>
        {tabs.map((tab_) => (
          <button
            key={tab_.id}
            onClick={() => setTab(tab_.id)}
            aria-current={tab === tab_.id ? "page" : undefined}
            className={`flex w-24 flex-col items-center gap-0.5 text-[10.5px] font-medium ${tab === tab_.id ? "text-[#ff9f0a]" : "text-white/50"}`}
          >
            {tab_.icon}
            {tab_.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

function TimerGlyph() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 2.5M9.5 2.5h5" />
    </svg>
  );
}

/* ───────────────────────── World clock ───────────────────────── */

const CITIES: { name: string; tz: string }[] = [
  { name: "London", tz: "Europe/London" },
  { name: "New York", tz: "America/New_York" },
  { name: "Tokyo", tz: "Asia/Tokyo" },
  { name: "Sydney", tz: "Australia/Sydney" },
];

function WorldClock() {
  const now = useNow(1000);
  const clock24 = useSettings((s) => s.clock24);
  const visitorTz = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);
  const rows = [
    { name: profile.coords.city, tz: profile.timezone, note: `${profile.firstName}'s desk` },
    // Visitors in the same timezone would just see the first row twice.
    ...(visitorTz === profile.timezone ? [] : [{ name: "Your time", tz: visitorTz, note: visitorTz.replace(/_/g, " ").split("/").pop() ?? "" }]),
    ...CITIES.filter((c) => c.tz !== visitorTz && c.tz !== profile.timezone).map((c) => ({ ...c, note: "" })),
  ];
  if (!now) return null;
  const you = zoned(now, visitorTz);

  return (
    <div className="os-scroll h-full px-5 pt-4 max-md:pb-28">
      <h2 className="mb-2 text-[30px] font-bold">{t("World Clock", "Jam Dunia")}</h2>
      {rows.map((r) => {
        const z = zoned(now, r.tz);
        const diffH = (z.off - you.off) / 60;
        const dayShift = z.y * 400 + z.mo * 32 + z.d - (you.y * 400 + you.mo * 32 + you.d);
        const day = dayShift > 0 ? t("Tomorrow", "Besok") : dayShift < 0 ? t("Yesterday", "Kemarin") : t("Today", "Hari ini");
        const rel = diffH === 0 ? "" : `, ${diffH > 0 ? "+" : "−"}${Math.abs(diffH)}${t("HRS", " JAM")}`;
        return (
          <div key={r.name} className="flex items-center gap-4 border-b border-white/10 py-3.5">
            <ClockFace h={z.h} m={z.m} s={z.s} size={50} />
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] text-white/50">
                {day}
                {rel}
              </div>
              <div className="truncate text-[21px] font-medium">{r.name}</div>
              {r.note && <div className="truncate text-[12px] text-white/45">{r.note}</div>}
            </div>
            <div className="text-[38px] font-light tracking-tight tabular-nums">
              {clock24 ? pad(z.h) : z.h % 12 || 12}:{pad(z.m)}
              {!clock24 && <span className="ml-1 text-[15px]">{z.h < 12 ? "AM" : "PM"}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ───────────────────────── Stopwatch ───────────────────────── */

function RoundButton({ label, onClick, tone, disabled }: { label: string; onClick: () => void; tone: "grey" | "green" | "red" | "orange"; disabled?: boolean }) {
  const tones = {
    grey: "bg-[#333335] text-white",
    green: "bg-[#0a3a1b] text-[#30d158]",
    red: "bg-[#3a0f0d] text-[#ff453a]",
    orange: "bg-[#3a2508] text-[#ff9f0a]",
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`grid size-[78px] place-items-center rounded-full text-[15.5px] font-medium transition active:brightness-150 disabled:opacity-40 ${tones[tone]}`}
      style={{ boxShadow: "0 0 0 3px #000, 0 0 0 5px currentColor" }}
    >
      {label}
    </button>
  );
}

function Stopwatch() {
  const s = useClock();
  const running = s.swStart !== null;
  const tick = useTicker(running);
  const total = s.swStart ? s.swBank + Math.max(0, tick - s.swStart) : s.swBank;
  const lapDone = s.laps.reduce((a, b) => a + b, 0);
  const current = total - lapDone;
  const best = s.laps.length >= 2 ? Math.min(...s.laps) : -1;
  const worst = s.laps.length >= 2 ? Math.max(...s.laps) : -1;


  return (
    <div className="flex h-full flex-col">
      <div className="grid min-h-[38%] flex-1 place-items-center text-[clamp(52px,17vw,84px)] font-thin tracking-tight tabular-nums">{fmtStopwatch(total)}</div>
      <div className="flex justify-between px-6 pb-4">
        <RoundButton label={running || total === 0 ? "Lap" : "Reset"} tone="grey" onClick={swLapOrReset} disabled={!running && total === 0} />
        <RoundButton label={running ? t("Stop", "Stop") : t("Start", "Mulai")} tone={running ? "red" : "green"} onClick={swToggle} />
      </div>
      <div className="os-scroll min-h-0 flex-1 px-5">
        {(running || s.laps.length > 0) && (
          <Lap label={`Lap ${s.laps.length + 1}`} ms={current} />
        )}
        {s.laps
          .map((ms, i) => ({ ms, i }))
          .reverse()
          .map(({ ms, i }) => (
            <Lap key={i} label={`Lap ${i + 1}`} ms={ms} tone={ms === best ? "text-[#30d158]" : ms === worst ? "text-[#ff453a]" : ""} />
          ))}
      </div>
    </div>
  );
}

function Lap({ label, ms, tone = "" }: { label: string; ms: number; tone?: string }) {
  return (
    <div className={`flex justify-between border-t border-white/10 py-2.5 text-[16px] tabular-nums ${tone}`}>
      <span>{label}</span>
      <span>{fmtStopwatch(ms)}</span>
    </div>
  );
}

/* ───────────────────────── Timer ───────────────────────── */

const PRESETS = [1, 3, 5, 10, 25];

function Timer() {
  const s = useClock();
  const running = s.timerEnd !== null;
  const paused = s.timerLeft !== null;
  const active = running || paused;
  const now = useNow(250);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);

  const left = running ? (now ? Math.max(0, s.timerEnd! - now.getTime()) : s.timerTotal) : paused ? s.timerLeft! : (minutes * 60 + seconds) * 1000;
  const progress = active && s.timerTotal ? left / s.timerTotal : 1;

  const R = 46;
  const C = 2 * Math.PI * R;

  return (
    <div className="os-scroll flex h-full flex-col items-center px-6 pt-4">
      <div className="relative my-2 grid aspect-square w-[min(270px,72%)] place-items-center">
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r={R} fill="none" stroke="#2c2c2e" strokeWidth="2.6" />
          <circle cx="50" cy="50" r={R} fill="none" stroke="#ff9f0a" strokeWidth="2.6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} style={{ transition: running ? "stroke-dashoffset .25s linear" : undefined }} />
        </svg>
        {active ? (
          <div className="text-center">
            <div className="text-[clamp(44px,14vw,64px)] font-thin tabular-nums">{fmtTimer(left)}</div>
            <div className="mt-1 text-[13px] text-white/50">{paused ? t("Paused", "Dijeda") : t(`Ends ${formatTime(new Date(s.timerEnd!))}`, `Selesai ${formatTime(new Date(s.timerEnd!))}`)}</div>
          </div>
        ) : (
          <div className="flex items-center gap-3 tabular-nums">
            <Stepper value={minutes} max={180} onChange={setMinutes} label={t("min", "mnt")} />
            <span className="pb-6 text-[40px] font-thin">:</span>
            <Stepper value={seconds} max={59} step={5} onChange={setSeconds} label={t("sec", "dtk")} />
          </div>
        )}
      </div>

      <div className="mt-2 flex w-full justify-between">
        <RoundButton label={t("Cancel", "Batal")} tone="grey" onClick={cancelTimer} disabled={!active} />
        {running ? (
          <RoundButton label={t("Pause", "Jeda")} tone="orange" onClick={pauseTimer} />
        ) : paused ? (
          <RoundButton label={t("Resume", "Lanjut")} tone="green" onClick={resumeTimer} />
        ) : (
          <RoundButton label={t("Start", "Mulai")} tone="green" onClick={() => startTimer((minutes * 60 + seconds) * 1000)} disabled={minutes * 60 + seconds === 0} />
        )}
      </div>

      {!active && (
        <div className="mt-6 flex flex-wrap justify-center gap-2 pb-4">
          {PRESETS.map((m) => (
            <button key={m} onClick={() => startTimer(m * 60_000)} className="rounded-full bg-[#1c1c1e] px-4 py-2 text-[14px] font-medium text-white/85 active:bg-[#3a3a3c]">
              {m === 25 ? "25 min · Focus" : `${m} min`}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Stepper({ value, max, step = 1, onChange, label }: { value: number; max: number; step?: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <button onClick={() => onChange(Math.min(max, value + step))} aria-label={t(`More ${label}`, `Tambah ${label}`)} className="rounded-full p-1 text-white/60 active:text-white">
        <I.chevronDown size={22} className="rotate-180" />
      </button>
      <span className="text-[48px] leading-none font-thin">{pad(value)}</span>
      <button onClick={() => onChange(Math.max(0, value - step))} aria-label={t(`Fewer ${label}`, `Kurangi ${label}`)} className="rounded-full p-1 text-white/60 active:text-white">
        <I.chevronDown size={22} />
      </button>
      <span className="text-[11px] tracking-wide text-white/45 uppercase">{label}</span>
    </div>
  );
}
