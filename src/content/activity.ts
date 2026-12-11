// Data behind the desktop widgets. The GitHub numbers are a real snapshot;
// the playlist is decorative (no real listening data).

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
export const bookings: { from: string; to: string; kind?: "booked" | "off"; note?: string }[] = [];

export const nowPlaying = {
  title: "Feather",
  artist: "Nujabes",
  album: "Modal Soul",
  durationSec: 175,
  /** Abstract cover art colours (no real album art is used). */
  art: { from: "#3c4a63", via: "#6b5b7b", to: "#c88b74", sun: "#f6c27a", hill: "#24283a" },
};

/** The Music app's queue: the track above, then a few more. Placeholder titles; swap in your own. */
export const playlist: { title: string; artist: string; album: string; durationSec: number; art: typeof nowPlaying.art }[] = [
  nowPlaying,
  { title: "Night Shift Deploy", artist: "Low Tide Radio", album: "Green Builds", durationSec: 204, art: { from: "#1f3b4d", via: "#2f6f7e", to: "#9ad1c5", sun: "#f2e8a4", hill: "#102330" } },
  { title: "Rainy Standup", artist: "Kopi Tubruk Trio", album: "Monday, Again", durationSec: 188, art: { from: "#4a3b63", via: "#7b5c8f", to: "#e3a1a0", sun: "#ffd6a0", hill: "#2a1f38" } },
  { title: "Merge Conflict", artist: "The Rebase", album: "Fast-Forward", durationSec: 231, art: { from: "#5b3a1e", via: "#a5652e", to: "#f0c27b", sun: "#fff1c1", hill: "#2e1b0e" } },
  { title: "Senja di Jakarta", artist: "Low Tide Radio", album: "Side Projects", durationSec: 162, art: { from: "#3d2c5e", via: "#c05a6b", to: "#f6a96a", sun: "#ffe08a", hill: "#24183a" } },
];

/**
 * Real snapshot of github.com/gilangtech10 taken on 11 December 2026 through the GitHub API,
 * private contributions included. Refresh it (or fetch it at build time) as it ages.
 */
export const github = {
  username: "gilangtech10",
  url: "https://github.com/gilangtech10",
  asOf: "2026-12-11",
  totalThisYear: 1851,
  longestStreakDays: 19,
  topLanguage: { name: "TypeScript", share: 96, color: "#3178c6" },
};

/**
 * Contribution levels (0–4, GitHub's quartiles) for the 24 weeks up to `github.asOf`, oldest first,
 * Sunday-first columns. -1 = a day after the snapshot.
 */
export const contributionLevels: number[][] = [
  [0,0,0,0,0,0,0],
  [0,0,0,0,0,0,1],
  [0,0,0,0,0,0,0],
  [0,0,0,0,1,0,0],
  [0,0,1,1,1,1,0],
  [0,0,1,0,0,0,0],
  [1,0,0,1,2,0,1],
  [0,0,1,1,0,1,1],
  [1,1,1,1,1,0,1],
  [0,1,1,1,2,1,1],
  [1,1,1,2,2,2,2],
  [1,1,1,0,0,1,0],
  [1,2,2,1,3,2,2],
  [0,1,3,4,1,0,3],
  [0,1,4,4,4,2,1],
  [0,0,2,1,4,0,3],
  [4,2,1,4,3,3,2],
  [2,0,1,1,1,2,2],
  [0,3,4,1,2,2,3],
  [1,2,1,3,2,2,2],
  [1,1,1,0,0,2,1],
  [0,3,1,1,2,2,1],
  [2,3,2,2,3,2,1],
  [1,2,1,4,3,1,-1],
];
