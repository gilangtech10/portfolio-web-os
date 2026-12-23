"use client";

import { useState } from "react";
import { profile } from "@/content/profile";
import { bookings, workingHours } from "@/content/activity";
import { useOS } from "../store";
import { useNow } from "../hooks";
import { I } from "../icons";
import { dayStatus, isoDate, nextOpening, zoned, type DayStatus } from "../Widgets";
import { locale, t } from "@/lib/i18n";


// Labels are getters, read in the language of the moment.
const STATUS: Record<DayStatus, { readonly label: string; cell: string; dot: string }> = {
  open: { get label() { return t("Available", "Tersedia"); }, cell: "", dot: "bg-[#30d158]" },
  booked: { get label() { return t("Booked", "Sudah terjadwal"); }, cell: "bg-[#ff9f0a]/14 text-[#c46a00] dark:text-[#ffb340]", dot: "bg-[#ff9f0a]" },
  off: { get label() { return t("Out of office", "Cuti"); }, cell: "text-faint line-through decoration-1", dot: "bg-[#8e8e93]" },
  weekend: { get label() { return t("Weekend", "Akhir pekan"); }, cell: "text-faint", dot: "bg-transparent" },
};

const fmt = (y: number, mo: number, d: number, opts: Intl.DateTimeFormatOptions) => new Date(Date.UTC(y, mo, d)).toLocaleDateString(locale(), { ...opts, timeZone: "UTC" });

/** Availability as a calendar: which days are booked, out of office or open, and a way to ask for one. */
export function CalendarApp() {
  const now = useNow(60_000);
  const today = now ? zoned(now, profile.timezone) : null;
  const [view, setView] = useState<{ y: number; mo: number } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  if (!today) return null;

  const { y, mo } = view ?? { y: today.y, mo: today.mo };
  const isThisMonth = y === today.y && mo === today.mo;
  const sel = picked ?? (isThisMonth ? today.d : 1);
  const first = new Date(Date.UTC(y, mo, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  const next = nextOpening(today.y, today.mo, today.d);

  const go = (delta: number) => {
    const d = new Date(Date.UTC(y, mo + delta, 1));
    setView({ y: d.getUTCFullYear(), mo: d.getUTCMonth() });
    setPicked(null);
  };

  const status = dayStatus(y, mo, sel);
  const iso = isoDate(y, mo, sel);
  const booking = bookings.find((b) => iso >= b.from && iso <= b.to);
  const past = y * 10000 + mo * 100 + sel < today.y * 10000 + today.mo * 100 + today.d;
  const request = () => useOS.getState().open("mail", `compose:${t("Meeting request", "Permintaan jadwal")}: ${fmt(y, mo, sel, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}`);

  return (
    <div className="flex h-full flex-col bg-win text-fg md:flex-row">
      <div className="flex min-h-0 flex-1 flex-col p-4 md:p-5">
        <div className="mb-3 flex items-center gap-2">
          <h2 className="flex-1 text-[24px] font-bold tracking-tight whitespace-nowrap max-md:text-[26px]">
            {fmt(y, mo, 1, { month: "long" })} <span className="font-normal text-muted">{y}</span>
          </h2>
          <button onClick={() => go(-1)} aria-label={t("Previous month", "Bulan sebelumnya")} className="rounded-md p-1.5 text-muted hover:bg-hover active:bg-hover">
            <I.chevronLeft size={18} />
          </button>
          <button
            onClick={() => {
              setView(null);
              setPicked(null);
            }}
            className="rounded-md border border-line-strong px-2.5 py-1 text-[12.5px] font-medium hover:bg-hover max-md:border-0 max-md:text-[17px] max-md:text-[#ff3b30]"
          >
            {t("Today", "Hari Ini")}
          </button>
          <button onClick={() => go(1)} aria-label={t("Next month", "Bulan berikutnya")} className="rounded-md p-1.5 text-muted hover:bg-hover active:bg-hover">
            <I.chevronRight size={18} />
          </button>
        </div>

        <div className="grid grid-cols-7 border-b border-line pb-1.5 text-center text-[11px] font-semibold text-muted uppercase">
          {[0, 1, 2, 3, 4, 5, 6].map((d) => (
            <span key={d}>{fmt(2026, 0, 4 + d, { weekday: "short" })}</span>
          ))}
        </div>
        <div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-7 gap-1 pt-1.5">
          {Array.from({ length: first }).map((_, i) => (
            <span key={`e${i}`} />
          ))}
          {Array.from({ length: days }).map((_, i) => {
            const d = i + 1;
            const st = dayStatus(y, mo, d);
            const isToday = isThisMonth && d === today.d;
            return (
              <button
                key={d}
                onClick={() => setPicked(d)}
                aria-pressed={d === sel}
                aria-label={`${fmt(y, mo, d, { weekday: "long", month: "long", day: "numeric" })}: ${STATUS[st].label}`}
                className={`relative flex min-h-9 flex-col items-center justify-start rounded-lg pt-1 text-[14px] tabular-nums transition ${STATUS[st].cell} ${d === sel ? "ring-2 ring-accent" : "hover:bg-hover"}`}
              >
                <span className={`grid size-7 place-items-center rounded-full ${isToday ? "bg-[#ff3b30] font-semibold text-white no-underline" : ""}`}>{d}</span>
                <span className={`mt-0.5 size-1.5 rounded-full ${STATUS[st].dot}`} />
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-muted">
          {(["open", "booked", "off"] as DayStatus[]).map((k) => (
            <span key={k} className="flex items-center gap-1.5">
              <span className={`size-2 rounded-full ${STATUS[k].dot}`} /> {STATUS[k].label}
            </span>
          ))}
        </div>
      </div>

      <aside className="shrink-0 border-t border-line bg-win-2/60 p-4 md:w-64 md:border-t-0 md:border-l md:p-5">
        <div className="text-[12px] font-semibold text-[#ff3b30] uppercase">{fmt(y, mo, sel, { weekday: "long" })}</div>
        <div className="text-[22px] leading-tight font-bold">{fmt(y, mo, sel, { month: "long", day: "numeric", year: "numeric" })}</div>
        <div className="mt-3 flex items-center gap-2 text-[14px] font-medium">
          <span className={`size-2.5 rounded-full ${STATUS[status].dot} ${status === "weekend" ? "border border-line-strong" : ""}`} />
          {STATUS[status].label}
        </div>
        {booking?.note && <p className="mt-1 text-[13px] text-muted">{booking.note}</p>}
        {status === "open" || status === "booked" ? (
          <p className="mt-1 text-[13px] text-muted">
            {workingHours.start}:00–{workingHours.end}:00 {workingHours.label}
          </p>
        ) : null}

        {status === "open" && !past && (
          <button onClick={request} className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-[13.5px] font-semibold text-accent-ink active:opacity-80">
            <I.mail size={15} /> {t("Request this date", "Ajukan tanggal ini")}
          </button>
        )}

        <div className="mt-5 rounded-xl border border-line bg-win p-3 text-[13px]">
          <div className="text-[11px] font-semibold text-muted uppercase">{t("Next available date", "Tanggal tersedia berikutnya")}</div>
          <div className="mt-0.5 font-semibold">
            {next ? (next.today ? t("Today", "Hari ini") : next.date.toLocaleDateString(locale(), { weekday: "short", month: "long", day: "numeric", timeZone: "UTC" })) : t("On request", "Hubungi saya")}
          </div>
          <p className="mt-1 text-muted">{profile.availabilityDetail}.</p>
        </div>
      </aside>
    </div>
  );
}
