"use client";

import { animate, motion, useMotionValue } from "motion/react";
import { useRef, useState } from "react";
import { profile } from "@/content/profile";
import { useOS } from "../store";
import { useNow, useWeather } from "../hooks";
import { I, WeatherIcon } from "../icons";
import { pad, zoned } from "../Widgets";
import { usePan } from "../mobile/gesture";
import { t } from "@/lib/i18n";

const W = 1200;
const H = 900;
const PIN = { x: 600, y: 470 };

/** An illustrated (not surveyed) map of Jakarta: the shape of the city, not its streets. */
function CityMap() {
  const land = "fill-[#f2eee4] dark:fill-[#26272b]";
  const water = "fill-[#a9d8f5] dark:fill-[#1d3a52]";
  const park = "fill-[#cbe9b6] dark:fill-[#25402c]";
  const road = "stroke-white dark:stroke-[#4a4b50]";
  const highway = "stroke-[#ffd15c] dark:stroke-[#8a6d2a]";
  const casing = "stroke-[#e6d9b8] dark:stroke-[#3b3424]";
  const label = "fill-[#8a8478] dark:fill-[#8e8e93]";
  const districts: [string, number, number][] = [
    ["KOTA TUA", 470, 215],
    ["TANJUNG PRIOK", 820, 175],
    ["KELAPA GADING", 930, 320],
    ["MENTENG", 640, 395],
    ["CIKINI", 720, 440],
    ["SUDIRMAN", 520, 560],
    ["SENAYAN", 360, 610],
    ["KEMANG", 560, 740],
    ["CAWANG", 860, 640],
  ];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block select-none" aria-hidden>
      <rect width={W} height={H} className={land} />
      <path d="M0 0h1200v150c-60 10-120 38-190 30s-120-50-200-40-110 60-190 58-120-48-200-40S290 200 200 190 60 140 0 150z" className={water} />
      <path d="M690 900c-10-60 30-110 10-170s-70-80-60-140 60-90 40-150-60-70-50-130 40-90 20-130" fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-[#a9d8f5] dark:stroke-[#1d3a52]" />
      <path d="M150 900c20-80 80-120 70-190s-50-110-30-170 70-80 60-150" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-[#a9d8f5] dark:stroke-[#1d3a52]" />
      <ellipse cx="610" cy="330" rx="46" ry="38" className={park} />
      <path d="M300 560c40-30 110-20 120 20s-30 80-80 74-70-64-40-94z" className={park} />
      <path d="M470 820c50-40 150-30 170 10s-40 70-110 66-100-40-60-76z" className={park} />
      <rect x="880" y="470" width="90" height="60" rx="18" className={park} />

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {[
          "M0 300 1200 360",
          "M0 470 1200 450",
          "M0 690 1200 640",
          "M300 150 380 900",
          "M820 160 760 900",
          "M980 210 1060 900",
          "M160 230 520 520 880 840",
        ].map((d) => (
          <path key={d} d={d} strokeWidth="12" className={road} />
        ))}
        <path d="M200 380c120-120 680-150 820 20s40 420-260 450-560-60-600-230 40-240 40-240z" strokeWidth="20" className={casing} />
        <path d="M200 380c120-120 680-150 820 20s40 420-260 450-560-60-600-230 40-240 40-240z" strokeWidth="13" className={highway} />
        <path d="M560 160 590 900" strokeWidth="20" className={casing} />
        <path d="M560 160 590 900" strokeWidth="13" className={highway} />
      </g>

      {districts.map(([name, x, y]) => (
        <text key={name} x={x} y={y} textAnchor="middle" fontSize="15" fontWeight="600" letterSpacing="2.5" className={label}>
          {name}
        </text>
      ))}
      <text x="960" y="90" textAnchor="middle" fontSize="18" fontStyle="italic" className="fill-[#5f9fc7] dark:fill-[#4d7ea3]">
        Java Sea
      </text>
    </svg>
  );
}

/** Where I work from, on a map you can drag and zoom, with the local time and weather. */
export function MapsApp() {
  const now = useNow(30_000);
  const weather = useWeather();
  const local = now ? zoned(now, profile.timezone) : null;
  const [card, setCard] = useState(true);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  /** Where the map was when the drag began. */
  const start = useRef({ x: 0, y: 0 });

  const pan = usePan({
    onStart: () => {
      x.stop();
      y.stop();
      start.current = { x: x.get(), y: y.get() };
    },
    onMove: ({ dx, dy }) => {
      x.set(start.current.x + dx);
      y.set(start.current.y + dy);
    },
    onEnd: ({ vx, vy }) => {
      // A flick keeps the map gliding a little, then it settles.
      animate(x, x.get() + vx * 180, { type: "spring", stiffness: 120, damping: 26 });
      animate(y, y.get() + vy * 180, { type: "spring", stiffness: 120, damping: 26 });
    },
  });

  const zoom = (k: number) => animate(scale, Math.max(0.6, Math.min(3, scale.get() * k)), { type: "spring", stiffness: 300, damping: 30 });
  const recenter = () => {
    animate(x, 0, { type: "spring", stiffness: 200, damping: 28 });
    animate(y, 0, { type: "spring", stiffness: 200, damping: 28 });
    animate(scale, 1, { type: "spring", stiffness: 200, damping: 28 });
    setCard(true);
  };

  const offset = local ? local.off / 60 : 7;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${profile.coords.lat},${profile.coords.lon}`;

  return (
    <div className="relative h-full overflow-hidden bg-[#f2eee4] text-fg dark:bg-[#26272b]">
      <div
        {...pan}
        onWheel={(e) => zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12)}
        className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
      >
        <motion.div className="absolute top-1/2 left-1/2" style={{ x, y, scale, marginLeft: -PIN.x, marginTop: -PIN.y, transformOrigin: `${PIN.x}px ${PIN.y}px` }}>
          <CityMap />
          <button
            onClick={() => setCard((c) => !c)}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label={t(`${profile.coords.city}: show details`, `${profile.coords.city}: tampilkan detail`)}
            className="absolute -translate-x-1/2 -translate-y-full"
            style={{ left: PIN.x, top: PIN.y }}
          >
            <span className="absolute bottom-0 left-1/2 size-16 -translate-x-1/2 translate-y-1/2 animate-ping rounded-full bg-[#ff3b30]/25" />
            <svg width="44" height="56" viewBox="0 0 44 56" className="relative drop-shadow-[0_6px_8px_rgba(0,0,0,.3)]" aria-hidden>
              <path d="M22 2a20 20 0 0 1 20 20c0 15-20 32-20 32S2 37 2 22A20 20 0 0 1 22 2z" fill="#ff3b30" stroke="#fff" strokeWidth="3" />
              <circle cx="22" cy="22" r="7" fill="#fff" />
            </svg>
          </button>
        </motion.div>
      </div>

      <div className="absolute top-[calc(.75rem+var(--phone-top))] right-3 flex flex-col overflow-hidden rounded-xl border border-line bg-win/90 shadow-lg backdrop-blur">
        <button onClick={() => zoom(1.4)} aria-label={t("Zoom in", "Perbesar")} className="p-2.5 hover:bg-hover active:bg-hover">
          <I.plus size={18} />
        </button>
        <span className="h-px bg-line" />
        <button onClick={() => zoom(1 / 1.4)} aria-label={t("Zoom out", "Perkecil")} className="p-2.5 hover:bg-hover active:bg-hover">
          <I.minus size={18} />
        </button>
        <span className="h-px bg-line" />
        <button onClick={recenter} aria-label={t("Back to Jakarta", "Kembali ke Jakarta")} className="p-2.5 text-accent hover:bg-hover active:bg-hover">
          <I.pin size={18} />
        </button>
      </div>

      {card && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute inset-x-3 bottom-[max(12px,calc(env(safe-area-inset-bottom)+22px))] rounded-2xl border border-line bg-win/92 p-4 shadow-xl backdrop-blur-xl md:inset-x-auto md:top-3 md:bottom-auto md:left-3 md:w-72"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[20px] leading-tight font-bold">{profile.coords.city}</div>
              <div className="text-[13px] text-muted">{profile.location}</div>
            </div>
            <button onClick={() => setCard(false)} aria-label={t("Hide details", "Sembunyikan detail")} className="rounded-full bg-hover p-1.5 text-muted">
              <I.x size={12} strokeWidth={2.6} />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[13px]">
            <div className="rounded-xl bg-win-2 p-2.5">
              <div className="text-[11px] font-semibold text-muted uppercase">{t("Local time", "Waktu setempat")}</div>
              <div className="text-[17px] font-semibold tabular-nums">{local ? `${local.h % 12 || 12}:${pad(local.m)} ${local.h < 12 ? "AM" : "PM"}` : "--"}</div>
              <div className="text-[11.5px] text-muted">GMT{offset >= 0 ? "+" : ""}{offset}</div>
            </div>
            <div className="rounded-xl bg-win-2 p-2.5">
              <div className="text-[11px] font-semibold text-muted uppercase">{t("Weather", "Cuaca")}</div>
              <div className="flex items-center gap-1.5 text-[17px] font-semibold">
                <WeatherIcon code={weather?.code} size={17} /> {weather ? `${weather.temp}°` : "--"}
              </div>
              <div className="text-[11.5px] text-muted">{weather ? `${t("H", "T")} ${weather.high}° · ${t("L", "R")} ${weather.low}°` : t("Loading", "Memuat")}</div>
            </div>
          </div>
          <p className="mt-3 text-[13px] text-muted">Based in {profile.coords.city}. Happy to meet in person around the city.</p>
          <div className="mt-3 flex gap-2">
            <button onClick={() => useOS.getState().open("mail", "compose:Message from your portfolio")} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent py-2 text-[13.5px] font-semibold text-accent-ink">
              <I.mail size={15} /> Say hi
            </button>
            <a href={mapsUrl} target="_blank" rel="noreferrer" className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-hover py-2 text-[13.5px] font-semibold">
              Open in Maps <I.arrowUpRight size={14} />
            </a>
          </div>
        </motion.div>
      )}

      <div className="pointer-events-none absolute top-[calc(.5rem+var(--phone-top))] left-4 text-[10px] text-muted/70 md:top-auto md:bottom-2 md:left-2">{t("Illustration, not to scale", "Ilustrasi, bukan skala sebenarnya")}</div>
    </div>
  );
}
