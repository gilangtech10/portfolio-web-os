"use client";

import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { formatHour, formatTime, useNow, useWeather } from "../hooks";
import { useSettings } from "../store";
import { WeatherIcon, weatherLabel } from "../icons";
import { sky, zoned } from "../Widgets";
import { locale, t } from "@/lib/i18n";

function Card({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[18px] bg-black/15 p-3.5 backdrop-blur-md ${className}`}>
      <h3 className="mb-2 border-b border-white/15 pb-2 text-[11.5px] font-semibold tracking-wide text-white/65 uppercase">{title}</h3>
      {children}
    </section>
  );
}

/** Weather for the owner's city, live from Open-Meteo: now, the next 24 hours, five days and the details. */
export function WeatherApp() {
  const w = useWeather();
  const clock24 = useSettings((s) => s.clock24);
  const now = useNow(60_000);
  const local = now ? zoned(now, profile.timezone) : null;
  const night = local ? local.h < 6 || local.h >= 18 : false;

  if (!w) {
    return (
      <div className="grid h-full place-items-center text-center text-white" style={{ background: sky(undefined, night) }}>
        <div>
          <div className="text-[22px] font-semibold">{profile.coords.city}</div>
          <div className="mt-1 text-[14px] text-white/70">{t("Loading the forecast…", "Memuat prakiraan…")}</div>
        </div>
      </div>
    );
  }

  const lo = Math.min(...w.daily.map((d) => d.min));
  const hi = Math.max(...w.daily.map((d) => d.max));
  const span = Math.max(1, hi - lo);

  return (
    <div className="os-scroll h-full text-white [text-shadow:0_1px_2px_rgba(0,0,0,.15)]" style={{ background: sky(w.code, night) }}>
      <div className="mx-auto max-w-[520px] px-4 pt-[calc(2rem+var(--phone-top))] pb-10">
        <header className="mb-6 text-center">
          <div className="text-[30px] font-medium">{profile.coords.city}</div>
          <div className="text-[96px] leading-none font-thin tracking-[-0.04em]">{w.temp}°</div>
          <div className="text-[18px] font-medium text-white/85">{weatherLabel(w.code)}</div>
          <div className="text-[17px] font-medium">
            {t("H", "T")}:{w.high}° {t("L", "R")}:{w.low}°
          </div>
        </header>

        <Card title={t("Next 24 hours", "24 jam ke depan")}>
          <div className="os-scroll -mx-1 flex gap-1 overflow-x-auto pb-1">
            {w.hourly.map((h, i) => (
              <div key={h.time} className="flex w-[54px] shrink-0 flex-col items-center gap-2 py-1 text-[14px] font-medium">
                <span className="text-[13px]">{i === 0 ? t("Now", "Kini") : clock24 ? formatTime(new Date(h.time)) : formatTime(new Date(h.time), { minute: undefined }).replace(" ", "")}</span>
                <WeatherIcon code={h.code} size={22} />
                <span>{h.temp}°</span>
              </div>
            ))}
            {w.hourly.length === 0 && <p className="px-1 text-[13px] text-white/70">{t("Hourly forecast unavailable.", "Prakiraan per jam tidak tersedia.")}</p>}
          </div>
        </Card>

        <Card title={t("5-day forecast", "Prakiraan 5 hari")} className="mt-3">
          {w.daily.map((d, i) => {
            const left = ((d.min - lo) / span) * 100;
            const width = ((d.max - d.min) / span) * 100;
            return (
              <div key={d.date} className="flex items-center gap-3 border-b border-white/10 py-2 text-[16px] font-medium last:border-0">
                <span className="w-12">{i === 0 ? t("Today", "Hari ini") : new Date(`${d.date}T12:00:00`).toLocaleDateString(locale(), { weekday: "short" })}</span>
                <span className="grid w-7 place-items-center">
                  <WeatherIcon code={d.code} size={20} />
                </span>
                <span className="w-9 text-right text-white/60 tabular-nums">{d.min}°</span>
                <span className="relative h-[5px] flex-1 rounded-full bg-black/20">
                  <span className="absolute inset-y-0 rounded-full bg-gradient-to-r from-[#8fd8ff] via-[#ffd36a] to-[#ff9f43]" style={{ left: `${left}%`, width: `${Math.max(width, 6)}%` }} />
                </span>
                <span className="w-9 text-right tabular-nums">{d.max}°</span>
              </div>
            );
          })}
        </Card>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <Card title={t("Wind", "Angin")}>
            <div className="text-[30px] font-light">
              {w.wind} <span className="text-[15px] font-medium">km/h</span>
            </div>
          </Card>
          <Card title={t("Humidity", "Kelembapan")}>
            <div className="text-[30px] font-light">{w.humidity}%</div>
          </Card>
          <Card title={t("Local time", "Waktu setempat")}>
            <div className="text-[30px] font-light tabular-nums">{local ? formatHour(local.h, local.m) : "--"}</div>
            <div className="text-[12.5px] text-white/70">{profile.timezone.replace("_", " ")}</div>
          </Card>
          <Card title={t("Updated", "Diperbarui")}>
            <div className="text-[30px] font-light tabular-nums">{formatTime(new Date(w.updatedAt))}</div>
            <div className="text-[12.5px] text-white/70">Open-Meteo</div>
          </Card>
        </div>
      </div>
    </div>
  );
}
