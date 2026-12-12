"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { profile } from "@/content/profile";
import { useSettings } from "./store";

/** Current time, ticking every `ms`. Null until mounted (keeps SSR deterministic). */
export function useNow(ms = 1000) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

export function useMediaQuery(query: string, serverValue = false) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** For animations that aren't CSS (the rule in globals.css covers those). */
export const prefersLessMotion = () => useSettings.getState().reduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function onResize(cb: () => void) {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
}

/** The size of the browser window. */
export function useViewport() {
  const vw = useSyncExternalStore(onResize, () => window.innerWidth, () => 1440);
  const vh = useSyncExternalStore(onResize, () => window.innerHeight, () => 900);
  return { vw, vh };
}

/** In the visitor's choice of °C or °F. */
export interface Weather {
  temp: number;
  code: number;
  wind: number;
  humidity: number;
  high: number;
  low: number;
  daily: { date: string; code: number; max: number; min: number }[];
  /** The next 24 hours, from the current hour (local to the city). */
  hourly: { time: string; code: number; temp: number; day: boolean }[];
  updatedAt: number;
}

/** As it arrives: °C, not rounded. */
let weatherCache: Weather | null = null;
let inflight: Promise<Weather | null> | null = null;
const listeners = new Set<() => void>();

async function loadWeather(): Promise<Weather | null> {
  const { lat, lon } = profile.coords;
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5` +
    `&hourly=temperature_2m,weather_code,is_day&forecast_hours=24&timezone=${encodeURIComponent(profile.timezone)}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const d = await res.json();
    return {
      temp: d.current.temperature_2m,
      code: d.current.weather_code,
      wind: Math.round(d.current.wind_speed_10m),
      humidity: Math.round(d.current.relative_humidity_2m),
      high: d.daily.temperature_2m_max[0],
      low: d.daily.temperature_2m_min[0],
      daily: d.daily.time.map((t: string, i: number) => ({
        date: t,
        code: d.daily.weather_code[i],
        max: d.daily.temperature_2m_max[i],
        min: d.daily.temperature_2m_min[i],
      })),
      hourly: (d.hourly?.time ?? []).map((t: string, i: number) => ({
        time: t,
        code: d.hourly.weather_code[i],
        temp: d.hourly.temperature_2m[i],
        day: d.hourly.is_day?.[i] !== 0,
      })),
      updatedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

export function refreshWeather() {
  if (!inflight) {
    inflight = loadWeather().then((w) => {
      if (w) weatherCache = w;
      inflight = null;
      listeners.forEach((l) => l());
      return w;
    });
  }
  return inflight;
}

/** Live weather for the owner's city via Open-Meteo (no API key needed). */
export function useWeather() {
  const weather = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => weatherCache,
    () => null,
  );
  useEffect(() => {
    if (!weatherCache) refreshWeather();
  }, []);
  const fahrenheit = useSettings((s) => s.fahrenheit);
  return useMemo(() => {
    if (!weather) return null;
    const t = (c: number) => Math.round(fahrenheit ? c * 1.8 + 32 : c);
    return {
      ...weather,
      temp: t(weather.temp),
      high: t(weather.high),
      low: t(weather.low),
      daily: weather.daily.map((d) => ({ ...d, max: t(d.max), min: t(d.min) })),
      hourly: weather.hourly.map((h) => ({ ...h, temp: t(h.temp) })),
    };
  }, [weather, fahrenheit]);
}

/** "4:05 PM", or "16:05" for visitors who chose the 24-hour clock. */
export function formatTime(d: Date, opts: Intl.DateTimeFormatOptions = {}) {
  const clock: Intl.DateTimeFormatOptions = useSettings.getState().clock24 ? { hour: "2-digit", hourCycle: "h23" } : { hour: "numeric" };
  return d.toLocaleTimeString("en-US", { ...clock, minute: "2-digit", ...opts });
}

/** The same without AM or PM, for a large clock. */
export const bigTime = (d: Date) => formatTime(d).replace(/\s?[AP]M/, "");

/** The same for an hour and minute that were worked out for another place. */
export function formatHour(h: number, m: number) {
  const mm = String(m).padStart(2, "0");
  return useSettings.getState().clock24 ? `${String(h).padStart(2, "0")}:${mm}` : `${h % 12 || 12}:${mm} ${h < 12 ? "AM" : "PM"}`;
}
