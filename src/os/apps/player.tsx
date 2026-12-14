import { create } from "zustand";
import { playlist } from "@/content/activity";

/** What is playing. It goes on with Music closed. */
export type Track = (typeof playlist)[number];

/* ───────────────────────── Playback (simulated, keeps going with the app closed) ───────────────────────── */

interface Player {
  index: number;
  playing: boolean;
  /** Seconds into the track when playback last started or was moved. */
  base: number;
  /** When it last started playing (ms), while playing. */
  since: number;
  shuffle: boolean;
  repeatOne: boolean;
}

export const usePlayer = create<Player>(() => ({ index: 0, playing: false, base: 0, since: 0, shuffle: false, repeatOne: false }));

export const position = (p: Player, now: number) => Math.min(playlist[p.index].durationSec, p.base + (p.playing ? (now - p.since) / 1000 : 0));

let endTimer: ReturnType<typeof setTimeout> | null = null;
/** At the end of the track: the same one again (repeat), a random one (shuffle) or the next. */
function scheduleEnd() {
  if (endTimer) clearTimeout(endTimer);
  endTimer = null;
  const p = usePlayer.getState();
  if (!p.playing) return;
  const left = playlist[p.index].durationSec - position(p, Date.now());
  endTimer = setTimeout(() => {
    const s = usePlayer.getState();
    const next = s.repeatOne ? s.index : s.shuffle ? Math.floor(Math.random() * playlist.length) : (s.index + 1) % playlist.length;
    play(next);
  }, left * 1000);
}

export function play(index: number, from = 0) {
  usePlayer.setState({ index, base: from, since: Date.now(), playing: true });
  scheduleEnd();
}

export function toggle() {
  const p = usePlayer.getState();
  if (p.playing) usePlayer.setState({ playing: false, base: position(p, Date.now()) });
  else usePlayer.setState({ playing: true, since: Date.now() });
  scheduleEnd();
}

export function seek(sec: number) {
  usePlayer.setState({ base: sec, since: Date.now() });
  scheduleEnd();
}

export function skip(d: number) {
  const p = usePlayer.getState();
  // Back within the first few seconds goes to the previous track; later, to the start of this one.
  if (d < 0 && position(p, Date.now()) > 3) return seek(0);
  const i = (p.index + d + playlist.length) % playlist.length;
  if (p.playing) play(i);
  else usePlayer.setState({ index: i, base: 0 });
}

export function Artwork({ t, className = "" }: { t: Track; className?: string }) {
  const a = t.art;
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: `radial-gradient(circle at 70% 30%, ${a.sun} 0 14%, transparent 15%), linear-gradient(160deg, ${a.from} 0%, ${a.via} 55%, ${a.to} 100%)` }}
      aria-hidden
    >
      <span className="absolute -inset-x-[10%] -bottom-[18%] h-[55%] rounded-t-[50%]" style={{ background: a.hill }} />
    </div>
  );
}

export const mmss = (v: number) => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, "0")}`;

export const PLAY = "M7 4.5v15l12.5-7.5z";
export const PAUSE = "M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z";
export const NEXT = "M4 5l8.5 7L4 19zM12.5 5l8.5 7-8.5 7z";
export const Glyph = ({ d, size = 24, flip }: { d: string; size?: number; flip?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={flip ? "-scale-x-100" : ""} aria-hidden>
    <path d={d} stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
  </svg>
);
