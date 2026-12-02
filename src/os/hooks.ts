"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { profile } from "@/content/profile";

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

export interface Weather {
  temp: number;
  code: number;
  wind: number;
  humidity: number;
  high: number;
  low: number;
  daily: { date: string; code: number; max: number; min: number }[];
  updatedAt: number;
}

let weatherCache: Weather | null = null;
let inflight: Promise<Weather | null> | null = null;
const listeners = new Set<() => void>();

async function loadWeather(): Promise<Weather | null> {
  const { lat, lon } = profile.coords;
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=${encodeURIComponent(profile.timezone)}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const d = await res.json();
    return {
      temp: Math.round(d.current.temperature_2m),
      code: d.current.weather_code,
      wind: Math.round(d.current.wind_speed_10m),
      humidity: Math.round(d.current.relative_humidity_2m),
      high: Math.round(d.daily.temperature_2m_max[0]),
      low: Math.round(d.daily.temperature_2m_min[0]),
      daily: d.daily.time.map((t: string, i: number) => ({
        date: t,
        code: d.daily.weather_code[i],
        max: Math.round(d.daily.temperature_2m_max[i]),
        min: Math.round(d.daily.temperature_2m_min[i]),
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
  return weather;
}

export function formatTime(d: Date, opts: Intl.DateTimeFormatOptions = {}) {
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", ...opts });
}
