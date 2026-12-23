"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { profile } from "@/content/profile";
import { projects, statusLabel } from "@/content/projects";
import { coverOf, shotSrc } from "@/content/gallery";
import { openSource } from "@/content/opensource";
import { experience } from "@/content/resume";
import { bookings, contributionLevels, github, playlist, workingHours } from "@/content/activity";
import { useOS, useSettings, wallpapers } from "./store";
import { I, WeatherIcon, weatherLabel } from "./icons";
import { formatHour, useNow, useViewport, useWeather } from "./hooks";
import { placeWidgets, tidy, widgetList, type WidgetId } from "./widgetLayout";
import { ContextMenu, type MenuItem } from "./ContextMenu";
import { Avatar } from "./ui";
import { usePlayer } from "./apps/player";
import { openProject } from "./finder/files";
import { openUrl } from "./apps/browser/store";
import type { Contributions } from "@/lib/github";
import { locale, t } from "@/lib/i18n";

/* ───────────────────────── Time helpers ───────────────────────── */

const offsetFormats = new Map<string, Intl.DateTimeFormat>();

/** UTC offset of `tz` at instant `d`, in minutes (e.g. Asia/Jakarta → 420). */
export function tzOffset(tz: string, d: Date) {
  let f = offsetFormats.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset" });
    offsetFormats.set(tz, f);
  }
  const name = f.formatToParts(d).find((p) => p.type === "timeZoneName")?.value ?? "GMT";
  const m = name.match(/GMT([+-])(\d{1,2}):?(\d{2})?/);
  if (!m) return 0;
  return (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0));
}

/** Wall-clock fields of instant `d` in `tz`. */
export function zoned(d: Date, tz: string) {
  const off = tzOffset(tz, d);
  const z = new Date(d.getTime() + off * 60_000);
  return { y: z.getUTCFullYear(), mo: z.getUTCMonth(), d: z.getUTCDate(), dow: z.getUTCDay(), h: z.getUTCHours(), m: z.getUTCMinutes(), s: z.getUTCSeconds(), off };
}

export const pad = (n: number) => String(n).padStart(2, "0");
export const isoDate = (y: number, mo: number, d: number) => `${y}-${pad(mo + 1)}-${pad(d)}`;
/** Short weekday name, Sunday = 0. */
const dayName = (dow: number) => new Date(Date.UTC(2026, 0, 4 + dow)).toLocaleDateString(locale(), { weekday: "short", timeZone: "UTC" });

function formatOffset(hours: number) {
  const v = Math.abs(hours);
  return `${hours > 0 ? "+" : "−"}${Number.isInteger(v) ? v : v.toFixed(1)}h`;
}

/* ───────────────────────── Availability ───────────────────────── */

export type DayStatus = "weekend" | "booked" | "off" | "open";

export function dayStatus(y: number, mo: number, d: number): DayStatus {
  const date = new Date(Date.UTC(y, mo, d));
  if (!workingHours.days.includes(date.getUTCDay())) return "weekend";
  const iso = isoDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const hit = bookings.find((b) => iso >= b.from && iso <= b.to);
  return hit ? (hit.kind ?? "booked") : "open";
}

/** First open working day from the given date (inclusive), as a UTC-midnight Date. */
export function nextOpening(y: number, mo: number, d: number) {
  for (let i = 0; i < 400; i++) {
    const date = new Date(Date.UTC(y, mo, d + i));
    if (dayStatus(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) === "open") return { date, today: i === 0 };
  }
  return null;
}

function useAvailability() {
  const now = useNow(60_000);
  if (!now) return null;
  const today = zoned(now, profile.timezone);
  return { today, next: nextOpening(today.y, today.mo, today.d) };
}

/* ───────────────────────── Shell ───────────────────────── */

function Widget({
  children,
  label,
  size = "small",
  delay = 0,
  onOpen,
  surface,
}: {
  children: ReactNode;
  label: string;
  size?: "small" | "medium";
  delay?: number;
  onOpen?: () => void;
  /** Background painted under the content; fades away when widgets are dimmed. */
  surface?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 260, damping: 26 }}
      role={onOpen ? "button" : "group"}
      aria-label={label}
      tabIndex={onOpen ? 0 : undefined}
      onClick={onOpen}
      onKeyDown={
        onOpen
          ? (e) => {
              if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onOpen();
              }
            }
          : undefined
      }
      className={`widget h-[164px] outline-none focus-visible:ring-2 focus-visible:ring-accent ${size === "medium" ? "col-span-2" : ""} ${surface ? "w-has-surface" : ""} ${onOpen ? "cursor-pointer" : ""}`}
    >
      {surface && <div className="w-surface" style={{ background: surface }} />}
      <div className="relative h-full p-4">{children}</div>
      {onOpen && (
        <span className="w-open" aria-hidden>
          <I.arrowUpRight size={12} strokeWidth={2.4} />
        </span>
      )}
    </motion.div>
  );
}

/* ───────────────────────── Profile · medium ───────────────────────── */

function ProfileWidget() {
  const os = useOS.getState();
  const next = useAvailability()?.next;
  const status = !next || next.today ? profile.availability : t("Available from", "Tersedia mulai") + ` ${next.date.toLocaleDateString(locale(), { month: "short", year: "numeric", timeZone: "UTC" })}`;
  const button = "flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold outline-none transition-[background-color,opacity] focus-visible:ring-2 focus-visible:ring-accent";
  return (
    <Widget size="medium" label={`${profile.name}, ${profile.role}`} delay={0.05}>
      <div className="flex h-full flex-col justify-between">
        <button onClick={() => os.open("about")} className="w-part -m-1.5 flex items-center gap-3.5 rounded-2xl p-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <span className="w-media block shrink-0 overflow-hidden rounded-full">
            <Avatar size={68} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[18px] leading-[23px] font-semibold">{profile.name}</span>
            <span className="block truncate text-[13px] leading-[17px] text-(--w-muted)">
              {profile.role} · {profile.coords.city}
            </span>
            <span className="mt-1 flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold text-(--w-green)">
              <span className="size-[7px] shrink-0 rounded-full bg-(--w-green-dot)" />
              <span className="truncate">{status}</span>
            </span>
          </span>
        </button>
        <div className="flex gap-2">
          <button onClick={() => os.open("resume")} className={`${button} bg-(--w-blue) text-(--w-on-blue) hover:opacity-90`}>
            <I.file size={14} /> {t("View resume", "Lihat CV")}
          </button>
          <button onClick={() => os.open("mail", "compose:")} className={`${button} bg-(--w-fill) hover:bg-(--w-fill-hover)`}>
            <I.mail size={14} /> {t("Contact me", "Hubungi saya")}
          </button>
        </div>
      </div>
    </Widget>
  );
}

/* ───────────────────────── Experience · small ───────────────────────── */

const year = (when: string) => when.match(/\d{4}/)?.[0] ?? when;

/** How long in IT, and the two latest roles at the company. Everything comes from the resume. */
function ExperienceWidget() {
  const [years] = profile.stats;
  const now = experience[0];
  const before = experience.find((x) => x !== now && x.company === now.company)!;
  const roles = [
    { role: now.role, when: t(`iTECH, since ${year(now.start)}`, `iTECH, sejak ${year(now.start)}`), bar: "bg-(--w-blue)" },
    { role: before.role, when: `iTECH, ${year(before.start)} – ${year(before.end)}`, bar: "bg-(--w-grey-dot)" },
  ];
  return (
    <Widget label={`${t("Experience", "Pengalaman")}: ${years.value} ${years.label}. ${roles.map((r) => `${r.role}, ${r.when}`).join(". ")}`} delay={0.15} onOpen={() => useOS.getState().open("resume")}>
      <div className="flex h-full flex-col">
        <div className="truncate text-[11px] leading-[13px] font-semibold text-(--w-orange)">{years.label}</div>
        <div className="text-[34px] leading-[38px] font-light tracking-[-0.02em] tabular-nums">{years.value}</div>
        <WidgetRows rows={roles.map((r) => ({ title: r.role, sub: r.when, bar: r.bar }))} />
      </div>
    </Widget>
  );
}

/** Two lines with a coloured bar, as in Apple's "Up Next". */
function WidgetRows({ rows }: { rows: { title: string; sub: string; bar: string }[] }) {
  return (
    <ul className="mt-auto space-y-1.5">
      {rows.map((r, i) => (
        <li key={i} className={`flex gap-2 ${i ? "opacity-80" : ""}`}>
          <span className={`w-[3px] shrink-0 rounded-full ${r.bar}`} />
          <span className="min-w-0">
            <span className="block truncate text-[11.5px] leading-[15px] font-semibold">{r.title}</span>
            <span className="block truncate text-[11px] leading-[14px] text-(--w-muted)">{r.sub}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ───────────────────────── World clock · small ───────────────────────── */

/** An analog face like the ones on Apple's clock widgets: white by day, black by night, numbered, with an orange seconds hand. */
export function ClockFace({ h, m, s, size = 62 }: { h: number; m: number; s: number; size?: number }) {
  const night = h < 6 || h >= 18;
  const fg = night ? "#fff" : "#000";
  // Below this size the numbers turn to mush; ticks only.
  const numbered = size >= 56;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="w-media" aria-hidden>
      <circle cx="50" cy="50" r="50" fill={night ? "#000" : "#fff"} />
      {!night && <circle cx="50" cy="50" r="49.5" fill="none" stroke="rgba(0,0,0,.12)" />}
      {Array.from({ length: 60 }).map((_, i) => {
        const a = (i * Math.PI) / 30;
        const hour = i % 5 === 0;
        if (numbered && !hour) return null;
        const r1 = numbered ? 44 : hour ? 39 : 43;
        return (
          <line
            key={i}
            x1={50 + r1 * Math.sin(a)}
            y1={50 - r1 * Math.cos(a)}
            x2={50 + 47 * Math.sin(a)}
            y2={50 - 47 * Math.cos(a)}
            stroke={fg}
            strokeWidth={hour ? 2.2 : 1}
            strokeLinecap="round"
            opacity={hour ? 0.55 : 0.3}
          />
        );
      })}
      {numbered &&
        Array.from({ length: 12 }).map((_, i) => {
          const n = i + 1;
          const a = (n * Math.PI) / 6;
          return (
            <text key={n} x={50 + 34 * Math.sin(a)} y={50 - 34 * Math.cos(a)} fill={fg} fontSize="13" fontWeight="500" textAnchor="middle" dominantBaseline="central" fontFamily="-apple-system, BlinkMacSystemFont, var(--font-inter), sans-serif">
              {n}
            </text>
          );
        })}
      <g transform={`rotate(${(h % 12) * 30 + m * 0.5} 50 50)`}>
        <line x1="50" y1="50" x2="50" y2="40" stroke={fg} strokeWidth="2.4" />
        <line x1="50" y1="40" x2="50" y2="25" stroke={fg} strokeWidth="5.5" strokeLinecap="round" />
      </g>
      <g transform={`rotate(${m * 6} 50 50)`}>
        <line x1="50" y1="50" x2="50" y2="40" stroke={fg} strokeWidth="2.4" />
        <line x1="50" y1="40" x2="50" y2="9" stroke={fg} strokeWidth="5" strokeLinecap="round" />
      </g>
      <circle cx="50" cy="50" r="3.6" fill={fg} />
      <line x1="50" y1="60" x2="50" y2="8" stroke="#ff9500" strokeWidth="1.4" strokeLinecap="round" transform={`rotate(${s * 6} 50 50)`} />
      <circle cx="50" cy="50" r="2" fill="#ff9500" />
      <circle cx="50" cy="50" r="0.8" fill={night ? "#000" : "#fff"} />
    </svg>
  );
}

/** Hours per day both sides are inside working hours (each side in its own timezone). */
function overlapHours(ownOffMin: number, visitorOffMin: number) {
  const span = (offMin: number) => [workingHours.start - offMin / 60, workingHours.end - offMin / 60];
  const [a1, a2] = span(ownOffMin);
  const [b1, b2] = span(visitorOffMin);
  return Math.max(...[-24, 0, 24].map((k) => Math.max(0, Math.min(a2, b2 + k) - Math.max(a1, b1 + k))));
}

/** Whether it is working time in Jakarta, or else when it is again. */
function presence(own: ReturnType<typeof zoned>) {
  if (dayStatus(own.y, own.mo, own.d) === "open" && own.h >= workingHours.start && own.h < workingHours.end) return { online: true, text: t("Online now", "Online sekarang") };
  for (let i = 0; i < 60; i++) {
    const day = new Date(Date.UTC(own.y, own.mo, own.d + i));
    if (dayStatus(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate()) !== "open" || (i === 0 && own.h >= workingHours.start)) continue;
    const back = `${i <= 1 ? "" : `${dayName(day.getUTCDay())} `}${formatHour(workingHours.start, 0).replace(":00 ", "")}`;
    return { online: false, text: t(`Back ${back}`, `Kembali ${back}`) };
  }
  return { online: false, text: t("Away", "Sedang tidak online") };
}

function ClockWidget() {
  const now = useNow(1000);
  const visitorTz = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);
  if (!now) return <Widget label={t("World clock", "Jam dunia")} delay={0.1}>{null}</Widget>;

  const own = zoned(now, profile.timezone);
  const you = zoned(now, visitorTz);
  const diff = (you.off - own.off) / 60;
  const { online: working, text } = presence(own);
  const overlap = Math.round(overlapHours(own.off, you.off));

  const status = working && diff !== 0 && overlap > 0 ? t(`Online · ${overlap}h overlap`, `Online · overlap ${overlap} jam`) : text;
  const hm = (z: { h: number; m: number }) => formatHour(z.h, z.m);

  return (
    <Widget label={t(`${profile.coords.city} ${hm(own)}, your time ${hm(you)}. ${status}`, `${profile.coords.city} ${hm(own)}, waktu Anda ${hm(you)}. ${status}`)} delay={0.1} onOpen={() => useOS.getState().open("clock")}>
      <div className="flex h-full flex-col justify-between">
        <div className="-mx-0.5 flex justify-between">
          {[
            { t: own, name: profile.coords.city, sub: hm(own) },
            { t: you, name: diff === 0 ? t("You", "Anda") : `${t("You", "Anda")} ${formatOffset(diff)}`, sub: hm(you) },
          ].map((c) => (
            <div key={c.name} className="flex w-[60px] flex-col items-center">
              <ClockFace h={c.t.h} m={c.t.m} s={c.t.s} size={60} />
              <div className="mt-1.5 max-w-full truncate text-[12px] leading-[15px] font-semibold">{c.name}</div>
              <div className="text-[11px] leading-[14px] text-(--w-muted) tabular-nums">{c.sub}</div>
            </div>
          ))}
        </div>
        <div className={`flex items-center gap-1.5 text-[11px] leading-[14px] font-semibold ${working ? "text-(--w-green)" : "text-(--w-muted)"}`}>
          <span className={`size-[6px] shrink-0 rounded-full ${working ? "bg-(--w-green-dot)" : "bg-(--w-grey-dot)"}`} />
          <span className="truncate">{status}</span>
        </div>
      </div>
    </Widget>
  );
}

/* ───────────────────────── Weather · small ───────────────────────── */

/** The sky behind Apple's weather widgets: deep blue by day, navy at night, slate when it clouds over, darker in the rain. */
export function sky(code: number | undefined, night: boolean) {
  const clear = code == null || code <= 2;
  const cloudy = code === 3 || code === 45 || code === 48;
  if (night) return clear ? "linear-gradient(180deg,#0b1a3b 0%,#2a3d66 100%)" : "linear-gradient(180deg,#1c2533 0%,#3a4657 100%)";
  if (clear) return "linear-gradient(180deg,#1d6fd8 0%,#57a2ec 100%)";
  if (cloudy) return "linear-gradient(180deg,#5c7590 0%,#8ea3ba 100%)";
  return "linear-gradient(180deg,#3d4b5c 0%,#66778b 100%)";
}

function WeatherWidget() {
  const w = useWeather();
  const now = useNow(60_000);
  const h = now ? zoned(now, profile.timezone).h : 12;
  return (
    <Widget label={`${t("Weather in", "Cuaca di")} ${profile.coords.city}: ${w ? `${w.temp}°, ${weatherLabel(w.code)}` : t("loading", "memuat")}`} delay={0.15} onOpen={() => useOS.getState().open("weather")} surface={sky(w?.code, h < 6 || h >= 18)}>
      <div className="flex h-full flex-col justify-between">
        <div>
          <div className="flex items-center gap-1 text-[14px] leading-[18px] font-semibold">
            <span className="truncate">{profile.coords.city}</span>
            <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor" className="shrink-0" aria-hidden>
              <path d="M9.5.5.8 4.3l3.9 1 1 3.9z" />
            </svg>
          </div>
          <div className="text-[44px] leading-[46px] font-light tracking-[-0.02em]">{w ? `${w.temp}°` : "--°"}</div>
        </div>
        <div className="text-[12px] leading-[15px] font-semibold">
          <WeatherIcon code={w?.code} size={16} />
          <div className="mt-1 truncate">{weatherLabel(w?.code)}</div>
          <div>{w ? `${t("H", "T")}:${w.high}° ${t("L", "R")}:${w.low}°` : t("Loading…", "Memuat…")}</div>
        </div>
      </div>
    </Widget>
  );
}

/* ───────────────────────── Calendar / availability · small ───────────────────────── */

const statusName = (s: DayStatus) => ({ open: t("Available", "Tersedia"), booked: t("Booked", "Sudah terjadwal"), off: t("Day off", "Libur"), weekend: t("Weekend", "Akhir pekan") })[s];
const STATUS_BAR: Record<DayStatus, string> = { open: "bg-(--w-green-dot)", booked: "bg-(--w-orange-dot)", off: "bg-(--w-grey-dot)", weekend: "bg-(--w-grey-dot)" };

/** How long the status of the given day lasts: its last day, and the day after, when something else starts. */
function statusRun(y: number, mo: number, d: number) {
  const status = dayStatus(y, mo, d);
  let i = 1;
  for (; i < 120; i++) {
    const day = new Date(Date.UTC(y, mo, d + i));
    if (dayStatus(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate()) !== status) break;
  }
  const at = (n: number) => new Date(Date.UTC(y, mo, d + n));
  const next = at(i);
  return { status, last: at(i - 1), next, nextStatus: dayStatus(next.getUTCFullYear(), next.getUTCMonth(), next.getUTCDate()), nextIn: i };
}

const shortDay = (date: Date) => date.toLocaleDateString(locale(), { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const hour = (h: number) => formatHour(h, 0).replace(":00", "");

/** The time in Jakarta, whether I'm at work now, and then the visitor's own time or the next change. */
function CalendarWidget() {
  const now = useNow(1000);
  if (!now) return <Widget label={t("Availability", "Ketersediaan")} delay={0.2}>{null}</Widget>;

  const own = zoned(now, profile.timezone);
  const you = zoned(now, Intl.DateTimeFormat().resolvedOptions().timeZone);
  const diff = (you.off - own.off) / 60;
  const run = statusRun(own.y, own.mo, own.d);
  const { online, text } = presence(own);
  const time = formatHour(own.h, own.m);
  const rows = [
    { title: text, sub: `${hour(workingHours.start)} – ${hour(workingHours.end)} ${workingHours.label}`, bar: online ? "bg-(--w-green-dot)" : "bg-(--w-orange-dot)" },
    diff !== 0
      ? { title: t("Your time", "Waktu Anda"), sub: `${formatHour(you.h, you.m)} (${formatOffset(diff)})`, bar: "bg-(--w-blue)" }
      : { title: statusName(run.nextStatus), sub: run.nextIn === 1 ? t("Tomorrow", "Besok") : shortDay(run.next), bar: STATUS_BAR[run.nextStatus] },
  ];

  return (
    <Widget
      label={t(`Availability. ${time} in ${profile.coords.city}. ${rows.map((r) => `${r.title}, ${r.sub}`).join(". ")}. Opens Calendar.`, `Ketersediaan. Pukul ${time} di ${profile.coords.city}. ${rows.map((r) => `${r.title}, ${r.sub}`).join(". ")}. Membuka Kalender.`)}
      delay={0.2}
      onOpen={() => useOS.getState().open("calendar")}
    >
      <div className="flex h-full flex-col">
        <div className="truncate text-[11px] leading-[13px] font-semibold text-(--w-green)">{t(`Time in ${profile.coords.city}`, `Waktu ${profile.coords.city}`)}</div>
        <div className="flex items-baseline gap-1 leading-[38px] tabular-nums">
          <span className="text-[34px] font-light tracking-[-0.02em]">{time.split(" ")[0]}</span>
          <span className="text-[13px] font-medium text-(--w-muted)">{time.split(" ")[1]}</span>
        </div>
        <WidgetRows rows={rows} />
      </div>
    </Widget>
  );
}

/* ───────────────────────── Now playing · small ───────────────────────── */

/** Apple Music's widget: the cover on a background drawn from its colours, the app's mark in the corner, title and artist below. */
function NowPlayingWidget() {
  const player = usePlayer();
  const { title, artist, art } = playlist[player.index];
  return (
    <Widget
      label={`${player.playing ? t("Now playing", "Sedang diputar") : t("Paused", "Dijeda")}: ${title} ${t("by", "oleh")} ${artist}`}
      delay={0.25}
      onOpen={() => useOS.getState().open("music")}
      surface={`radial-gradient(120% 90% at 0% 0%, ${art.via} 0%, transparent 70%), linear-gradient(170deg, ${art.from} 0%, ${art.hill} 100%)`}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between">
          <div
            className="w-media relative size-[64px] overflow-hidden rounded-[10px] shadow-[0_4px_14px_rgba(0,0,0,.3)]"
            style={{ background: `radial-gradient(circle at 70% 30%, ${art.sun} 0 14%, transparent 15%), linear-gradient(160deg, ${art.from} 0%, ${art.via} 55%, ${art.to} 100%)` }}
          >
            <span className="absolute -inset-x-[10%] -bottom-[18%] h-[55%] rounded-t-[50%]" style={{ background: art.hill }} />
          </div>
          <span className="w-mark grid size-[22px] place-items-center rounded-[6px] bg-(--w-pink) text-white">
            <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden>
              <path d="M6.3 11.6V4.8l5-1v6.3" stroke="currentColor" strokeWidth="1.4" fill="none" />
              <circle cx="5.2" cy="11.6" r="1.5" fill="currentColor" />
              <circle cx="10.2" cy="10.1" r="1.5" fill="currentColor" />
            </svg>
          </span>
        </div>
        <div className="mt-auto">
          <div className="flex items-center gap-1 text-[11px] leading-[14px] font-semibold text-(--w-muted)">
            {player.playing && <Bars />}
            {player.playing ? t("Now Playing", "Sedang Diputar") : t("Recently Played", "Terakhir Diputar")}
          </div>
          <div className="truncate text-[14px] leading-[18px] font-semibold">{title}</div>
          <div className="truncate text-[13px] leading-[16px] text-(--w-muted)">{artist}</div>
        </div>
      </div>
    </Widget>
  );
}

/** Three bars that bob while a song plays. */
function Bars() {
  return (
    <span className="flex h-[9px] items-end gap-px" aria-hidden>
      {[0, 0.2, 0.4].map((d) => (
        <motion.i key={d} className="block w-[2px] rounded-full bg-current" animate={{ height: [3, 9, 4, 8, 3] }} transition={{ duration: 1.1, repeat: Infinity, delay: d, ease: "easeInOut" }} />
      ))}
    </span>
  );
}

/* ───────────────────────── Contributions · medium ───────────────────────── */

const SNAPSHOT: Contributions = {
  total: github.totalThisYear,
  longestStreakDays: github.longestStreakDays,
  asOf: github.asOf,
  levels: contributionLevels,
  source: "snapshot",
};

/** Live numbers from /api/github (cached server-side); the bundled snapshot until they arrive. */
function useContributions() {
  const [data, setData] = useState<Contributions>(SNAPSHOT);
  useEffect(() => {
    let alive = true;
    fetch("/api/github")
      .then((r) => (r.ok ? (r.json() as Promise<Contributions>) : null))
      .then((d) => {
        if (alive && d?.levels?.length) setData(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return data;
}

/** The year in squares, and below it the public projects, one tap away. */
function ContributionsWidget() {
  const c = useContributions();
  const total = c.total.toLocaleString(locale());
  const period = c.source === "live" ? t("in the past year", "dalam setahun terakhir") : `${t("in", "pada")} ${c.asOf.slice(0, 4)}`;
  return (
    <Widget size="medium" label={t(`GitHub: ${total} contributions ${period}`, `GitHub: ${total} kontribusi ${period}`)} delay={0.3}>
      <button onClick={() => openUrl(github.url, "GitHub")} aria-label={t("Open my GitHub", "Buka GitHub saya")} className="w-part -mx-1.5 -my-0.5 flex w-[calc(100%+12px)] items-center justify-between rounded-md px-1.5 py-0.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent">
        <span className="flex items-center gap-1.5 text-[13px] leading-[16px] font-semibold">
          <I.github size={14} /> GitHub
        </span>
        <span className="text-[11.5px] leading-[16px] font-medium text-(--w-muted)">
          {t(`${total} contributions ${period}`, `${total} kontribusi ${period}`)}
        </span>
      </button>
      <div className="mt-2 grid grid-flow-col grid-rows-7 gap-[3px]" style={{ gridAutoColumns: 10 }} aria-hidden>
        {c.levels.flatMap((week, w) =>
          week.map((lvl, d) => (
            <i key={`${w}-${d}`} className="block size-[9px] rounded-[2.5px]" style={{ background: lvl < 0 ? "transparent" : `var(--w-heat-${lvl})` }} />
          )),
        )}
      </div>
      <div className="mt-2 flex items-center justify-between gap-1">
        {openSource.map((p) => (
          <button
            key={p.repo}
            onClick={() => openUrl(`${github.url}/${p.repo}`, p.name)}
            title={`${p.name}: ${p.text}`}
            className="w-part -mx-0.5 flex min-w-0 items-center gap-1 rounded-md px-0.5 text-[11px] leading-[18px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span className="w-media grid size-[17px] shrink-0 place-items-center rounded-[5px] text-[7.5px] font-extrabold text-white" style={{ background: `linear-gradient(135deg, ${p.colors.join(", ")})` }} aria-hidden>
              {p.mark}
            </span>
            <span className="truncate">{p.name}</span>
          </button>
        ))}
      </div>
    </Widget>
  );
}

/* ───────────────────────── Featured work · medium ───────────────────────── */

function FeaturedWidget() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const p = projects[i];

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setI((n) => (n + 1) % projects.length), 6000);
    return () => clearInterval(id);
  }, [paused]);

  const metric = p.metrics[0];
  const cover = coverOf(p.slug);
  return (
    <Widget size="medium" label={`${t("Featured work", "Proyek unggulan")}: ${p.name}. ${p.tagline}`} delay={0.35} onOpen={() => openProject(p.slug)} surface={p.theme.bg}>
      <div className="absolute inset-0 overflow-hidden rounded-[inherit]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className="absolute top-4 left-4 flex gap-[5px]" aria-hidden>
          {projects.map((x, n) => (
            <span key={x.slug} className={`h-1.5 rounded-full transition-all duration-300 ${n === i ? "w-4 bg-(--w-fg)" : "w-1.5 bg-(--w-fill)"}`} />
          ))}
        </div>

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={p.slug}
            initial={{ opacity: 0, x: 24, rotate: -2 }}
            animate={{ opacity: 1, x: 0, rotate: cover ? -3 : -6 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ type: "spring", stiffness: 220, damping: 26 }}
            className={cover ? "absolute top-[20px] -right-[44px] w-[216px]" : "absolute top-[22px] -right-2 h-[160px] w-[150px]"}
          >
            {cover ? (
              // A project with screenshots shows its site, and its phone app in front, running off the edges of the widget.
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={shotSrc(p.slug, cover.desktop, true)} alt="" width={960} height={540} decoding="async" className="w-media block aspect-video w-full rounded-[8px] bg-white object-cover object-top shadow-[0_12px_28px_rgba(0,0,0,.4)]" />
                <div className="w-media absolute top-[26px] right-[58px] w-[76px] overflow-hidden rounded-[13px] border-[3px] border-[#111] bg-white shadow-[0_12px_24px_rgba(0,0,0,.45)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={shotSrc(p.slug, cover.phone, true)} alt="" width={400} height={844} decoding="async" className="block aspect-[9/19] w-full object-cover object-top" />
                </div>
              </>
            ) : (
            <div className="w-media h-full rounded-xl bg-white p-3.5 shadow-[0_16px_30px_rgba(0,0,0,.35)]" style={{ color: p.theme.bg }}>
              <div className="truncate text-[9px] font-extrabold tracking-[0.08em] uppercase opacity-60">{metric.label}</div>
              <div className="mt-1 text-[19px] font-extrabold tracking-tight">{metric.value}</div>
              {[90, 70, 80].map((wd) => (
                <div key={wd} className="mt-[7px] h-1.5 rounded-full" style={{ width: `${wd}%`, background: p.theme.soft }} />
              ))}
              <span className="mt-2.5 inline-block rounded-md px-2 py-[3px] text-[9px] font-extrabold" style={{ background: p.theme.accent, color: p.theme.bg }}>
                {statusLabel(p.status).toUpperCase()}
              </span>
            </div>
            )}
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={p.slug}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25 }}
            className={`absolute bottom-4 left-4 ${cover ? "right-[176px]" : "right-[150px]"}`}
          >
            <div className="truncate text-[11px] leading-[14px] font-semibold text-(--w-muted)">
              {p.category}
            </div>
            <div className="mt-0.5 line-clamp-2 text-[18px] leading-[22px] font-semibold">{p.name}</div>
            <div className="mt-1 line-clamp-3 text-[11.5px] leading-[1.35] text-(--w-muted)">{p.tagline}</div>
          </motion.div>
        </AnimatePresence>
      </div>
    </Widget>
  );
}

/* ───────────────────────── Open source · medium ───────────────────────── */

const ossPicture = (repo: string) => `/shots/open-source/${repo}.avif`;

/** The public repositories, one banner at a time. */
function OpenSourceWidget() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const p = openSource[i];

  useEffect(() => {
    if (paused) return;
    // Have the next picture ready, so it never fades in empty.
    new Image().src = ossPicture(openSource[(i + 1) % openSource.length].repo);
    const id = setTimeout(() => setI((n) => (n + 1) % openSource.length), 7000);
    return () => clearTimeout(id);
  }, [i, paused]);

  return (
    <Widget size="medium" label={`Open source: ${p.name}. ${p.text}`} delay={0.2} onOpen={() => openUrl(`${github.url}/${p.repo}`, p.name)} surface="#0d1117">
      <div className="absolute inset-0 overflow-hidden rounded-[inherit]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <AnimatePresence initial={false}>
          <motion.div key={p.repo} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className="absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ossPicture(p.repo)} alt="" width={1020} height={510} decoding="async" className="w-media size-full object-cover object-right" />
            <div className="absolute inset-y-0 left-0 flex w-[49%] flex-col p-4">
              <span className="w-media grid size-9 place-items-center rounded-[10px] text-[14px] font-extrabold text-white" style={{ background: `linear-gradient(135deg, ${p.colors.join(", ")})` }}>
                {p.mark}
              </span>
              <div className="mt-auto text-[18px] leading-tight font-bold tracking-tight">{p.name}</div>
              <div className="mt-1 text-[11.5px] leading-[1.35] text-(--w-muted)">{p.text}</div>
              <div className="mt-2 flex gap-[5px]" aria-hidden>
                {openSource.map((x, n) => (
                  <span key={x.repo} className={`h-1.5 rounded-full ${n === i ? "w-4 bg-(--w-fg)" : "w-1.5 bg-(--w-fill)"}`} />
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </Widget>
  );
}

/* ───────────────────────── Column ───────────────────────── */

const widgets: Record<WidgetId, () => ReactNode> = {
  profile: ProfileWidget,
  clock: ClockWidget,
  weather: WeatherWidget,
  experience: ExperienceWidget,
  calendar: CalendarWidget,
  music: NowPlayingWidget,
  contributions: ContributionsWidget,
  featured: FeaturedWidget,
  opensource: OpenSourceWidget,
};

/** One widget by itself, for the phone's home screen. Its size is up to what is around it (.widgets-home). */
export function WidgetContent({ id }: { id: WidgetId }) {
  const Content = widgets[id];
  return <Content />;
}

export function Widgets() {
  const wallpaper = useSettings((s) => s.wallpaper);
  const hidden = useSettings((s) => s.hiddenWidgets);
  const dims = useSettings((s) => s.dimWidgets);
  const active = useOS((s) => s.focusedId !== null);
  const { vh } = useViewport();
  const [menu, setMenu] = useState<{ x: number; y: number; id: WidgetId } | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  const tone = wallpapers.find((w) => w.id === wallpaper)?.tone ?? "dark";
  const { shown } = placeWidgets(hidden, vh);
  const { update } = useSettings.getState();

  const items: MenuItem[] = menu
    ? [
        { label: t(`Remove “${widgetList.find((w) => w.id === menu.id)!.name}”`, `Hapus “${widgetList.find((w) => w.id === menu.id)!.name}”`), onClick: () => update({ hiddenWidgets: [...hidden, menu.id] }) },
        "sep",
        { label: t("Edit Widgets…", "Edit Widget…"), onClick: () => useOS.getState().open("settings", "widgets") },
      ]
    : [];

  return (
    <>
      <div className="widgets widgets-desktop pointer-events-none absolute top-[46px] left-5 grid w-[340px] grid-cols-2 gap-3" data-tone={tone} data-dim={dims && active ? "" : undefined}>
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((id) => {
            const Content = widgets[id];
            return (
              <motion.div
                key={id}
                // Glides to its new place when another widget comes or goes, and only then.
                layout="position"
                layoutDependency={shown.join()}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.18 } }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className={`pointer-events-auto ${widgetList.find((w) => w.id === id)!.size === "medium" ? "col-span-2" : ""}`}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setMenu({ x: e.clientX, y: e.clientY, id });
                }}
              >
                <Content />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <ContextMenu at={menu} items={items} onClose={closeMenu} />
    </>
  );
}

const TODAY: WidgetId[] = ["featured", "experience", "calendar", "contributions", "opensource", "clock", "weather", "music"];

/** The phone's Today page: the same widgets, full width, in one scrolling column. */
export function TodayWidgets() {
  const wallpaper = useSettings((s) => s.wallpaper);
  const hidden = useSettings((s) => s.hiddenWidgets);
  const tone = wallpapers.find((w) => w.id === wallpaper)?.tone ?? "dark";
  return (
    // The wrapper is the size the rows are measured against, so small widgets come out square.
    <div className="@container">
      <div className="widgets widgets-ios grid grid-flow-dense grid-cols-2" data-tone={tone}>
        {tidy(TODAY.filter((id) => !hidden.includes(id))).map((id) => {
          const Content = widgets[id];
          return <Content key={id} />;
        })}
      </div>
    </div>
  );
}
