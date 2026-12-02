// Data behind the desktop widgets. All of it is fictional placeholder content —
// swap in your real schedule, playlist and GitHub numbers before publishing.

/** Working hours in your own timezone (profile.timezone). Days: 0 = Sunday … 6 = Saturday. */
export const workingHours = {
  start: 9,
  end: 18,
  days: [1, 2, 3, 4, 5],
  label: "WIB",
};

/**
 * Busy periods (inclusive, ISO dates in your timezone). Weekdays inside a "booked" range are tinted on the
 * Calendar widget, "off" days (holidays) are greyed out; the first free weekday from today is the "next opening".
 */
export const bookings: { from: string; to: string; kind?: "booked" | "off"; note?: string }[] = [
  { from: "2026-11-02", to: "2026-12-23", note: "Pulse v2 migration" },
  { from: "2026-12-24", to: "2027-01-03", kind: "off", note: "Year-end break" },
  { from: "2027-01-04", to: "2027-01-29", note: "Ledgerly audit" },
];

export const nowPlaying = {
  title: "Feather",
  artist: "Nujabes",
  album: "Modal Soul",
  durationSec: 175,
  /** Abstract cover art colours (no real album art is used). */
  art: { from: "#3c4a63", via: "#6b5b7b", to: "#c88b74", sun: "#f6c27a", hill: "#24283a" },
};

export const github = {
  username: "arkawiratama",
  url: "https://github.com/",
  totalThisYear: 1248,
  longestStreakDays: 41,
  today: 7,
  topLanguage: { name: "TypeScript", share: 62, color: "#3178c6" },
};

/**
 * Contribution levels (0–4) for the last `weeks` weeks, oldest first, Sunday-first columns.
 * Deterministic pseudo-random so server and client agree; replace with real data from the GitHub API later.
 */
export function contributionLevels(weeks = 24): number[][] {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const weekend = d === 0 || d === 6;
      const v = rnd() * (weekend ? 0.55 : 1) + w / 120;
      return v < 0.42 ? 0 : v < 0.66 ? 1 : v < 0.84 ? 2 : v < 0.95 ? 3 : 4;
    }),
  );
}
