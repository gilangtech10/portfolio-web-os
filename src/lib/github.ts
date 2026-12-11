import { cacheLife } from "next/cache";
import { github as snapshot, contributionLevels as snapshotLevels } from "@/content/activity";

export interface Contributions {
  /** Contributions in the period GitHub shows (the last year), private ones included. */
  total: number;
  longestStreakDays: number;
  /** Last day in the data, ISO date. */
  asOf: string;
  /** Levels 0–4 for the last `WEEKS` weeks, Sunday-first columns; -1 = no data (after asOf). */
  levels: number[][];
  source: "live" | "snapshot";
}

const WEEKS = 24;

const fallback: Contributions = {
  total: snapshot.totalThisYear,
  longestStreakDays: snapshot.longestStreakDays,
  asOf: snapshot.asOf,
  levels: snapshotLevels,
  source: "snapshot",
};

/**
 * Reads the public contribution calendar of github.com/<username>. It already includes private
 * contributions because the profile shows them, so no token is needed. Cached for hours; any
 * failure falls back to the snapshot in content/activity.ts.
 */
export async function getContributions(): Promise<Contributions> {
  "use cache";
  cacheLife("hours");
  try {
    const res = await fetch(`https://github.com/users/${snapshot.username}/contributions`, {
      headers: { "User-Agent": "portfolio-contributions-widget" },
    });
    if (!res.ok) return fallback;
    return parse(await res.text()) ?? fallback;
  } catch {
    return fallback;
  }
}

function parse(html: string): Contributions | null {
  const total = Number(html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1]?.replace(/,/g, ""));
  const counts = new Map<string, number>();
  for (const m of html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>(No|\d+) contributions?/g)) {
    counts.set(m[1], m[2] === "No" ? 0 : Number(m[2]));
  }
  const days: { date: string; level: number; count: number }[] = [];
  for (const m of html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"\s+id="(contribution-day-component-[\d-]+)"\s+data-level="(\d)"/g)) {
    days.push({ date: m[1], level: Number(m[3]), count: counts.get(m[2]) ?? (Number(m[3]) > 0 ? 1 : 0) });
  }
  if (!Number.isFinite(total) || days.length < 7 * WEEKS) return null;
  days.sort((a, b) => a.date.localeCompare(b.date));

  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }

  const asOf = days[days.length - 1].date;
  const byDate = new Map(days.map((d) => [d.date, d.level]));
  const last = new Date(`${asOf}T00:00:00Z`);
  const weekStart = new Date(last);
  weekStart.setUTCDate(last.getUTCDate() - last.getUTCDay() - 7 * (WEEKS - 1));
  const levels: number[][] = [];
  for (let w = 0; w < WEEKS; w++) {
    const week: number[] = [];
    for (let d = 0; d < 7; d++) {
      const day = new Date(weekStart);
      day.setUTCDate(weekStart.getUTCDate() + w * 7 + d);
      week.push(byDate.get(day.toISOString().slice(0, 10)) ?? -1);
    }
    levels.push(week);
  }
  return { total, longestStreakDays: longest, asOf, levels, source: "live" };
}
