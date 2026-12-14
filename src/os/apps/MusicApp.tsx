"use client";

import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { create } from "zustand";
import { playlist } from "@/content/activity";
import { useNow } from "../hooks";
import { pad } from "../Widgets";

type Track = (typeof playlist)[number];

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

const usePlayer = create<Player>(() => ({ index: 0, playing: false, base: 0, since: 0, shuffle: false, repeatOne: false }));

const position = (p: Player, now: number) => Math.min(playlist[p.index].durationSec, p.base + (p.playing ? (now - p.since) / 1000 : 0));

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

function play(index: number, from = 0) {
  usePlayer.setState({ index, base: from, since: Date.now(), playing: true });
  scheduleEnd();
}

function toggle() {
  const p = usePlayer.getState();
  if (p.playing) usePlayer.setState({ playing: false, base: position(p, Date.now()) });
  else usePlayer.setState({ playing: true, since: Date.now() });
  scheduleEnd();
}

function seek(sec: number) {
  usePlayer.setState({ base: sec, since: Date.now() });
  scheduleEnd();
}

function skip(d: number) {
  const p = usePlayer.getState();
  // Back within the first few seconds goes to the previous track; later, to the start of this one.
  if (d < 0 && position(p, Date.now()) > 3) return seek(0);
  const i = (p.index + d + playlist.length) % playlist.length;
  if (p.playing) play(i);
  else usePlayer.setState({ index: i, base: 0 });
}

/* ───────────────────────── UI ───────────────────────── */

function Artwork({ t, className = "" }: { t: Track; className?: string }) {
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

const mmss = (v: number) => `${Math.floor(v / 60)}:${pad(Math.floor(v % 60))}`;

function Ctrl({ label, onClick, children, big = false, on }: { label: string; onClick: () => void; children: ReactNode; big?: boolean; on?: boolean }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={on}
      className={`grid place-items-center rounded-full transition active:scale-90 active:bg-white/10 ${big ? "size-16" : "size-11"} ${on === false ? "text-white/45" : on ? "text-white" : ""}`}
    >
      {children}
    </button>
  );
}

const Svg = ({ d, size = 28 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d={d} />
  </svg>
);

const Line = ({ d }: { d: string }) => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

/** Now Playing, with the queue underneath. */
export function MusicApp() {
  const p = usePlayer();
  const now = useNow(500);
  const [volume, setVolume] = useState(70);
  const t = playlist[p.index];
  const pos = now ? position(p, now.getTime()) : p.base;

  return (
    <div className="relative h-full overflow-hidden text-white">
      <div className="absolute inset-0 scale-125 blur-3xl" style={{ background: `linear-gradient(160deg, ${t.art.from}, ${t.art.via} 55%, ${t.art.to})` }} />
      <div className="absolute inset-0 bg-black/35" />

      <div className="os-scroll relative h-full">
        <div className="mx-auto flex max-w-[420px] flex-col px-6 pt-[calc(1.5rem+var(--phone-top))] pb-8">
          <motion.div
            animate={{ scale: p.playing ? 1 : 0.82 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="mx-auto aspect-square w-full max-w-[300px] overflow-hidden rounded-[14px] shadow-[0_24px_60px_rgba(0,0,0,.45)]"
          >
            <Artwork t={t} className="h-full w-full" />
          </motion.div>

          <div className="mt-7">
            <div className="truncate text-[21px] font-semibold">{t.title}</div>
            <div className="truncate text-[17px] text-white/65">
              {t.artist} · {t.album}
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={t.durationSec}
            step={1}
            value={Math.floor(pos)}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Position"
            className="mt-5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/25 accent-white"
            style={{ background: `linear-gradient(to right, rgba(255,255,255,.9) ${(pos / t.durationSec) * 100}%, rgba(255,255,255,.25) 0)` }}
          />
          <div className="mt-1.5 flex justify-between text-[12px] text-white/55 tabular-nums">
            <span>{mmss(pos)}</span>
            <span>−{mmss(t.durationSec - pos)}</span>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <Ctrl label="Shuffle" on={p.shuffle} onClick={() => usePlayer.setState({ shuffle: !p.shuffle })}>
              <Line d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
            </Ctrl>
            <Ctrl label="Previous" onClick={() => skip(-1)}>
              <Svg size={34} d="M6 5h2v14H6zM20 5v14L9.5 12z" />
            </Ctrl>
            <Ctrl label={p.playing ? "Pause" : "Play"} onClick={toggle} big>
              {p.playing ? <Svg size={44} d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z" /> : <Svg size={44} d="M7 4l13 8-13 8z" />}
            </Ctrl>
            <Ctrl label="Next" onClick={() => skip(1)}>
              <Svg size={34} d="M16 5h2v14h-2zM4 5v14l10.5-7z" />
            </Ctrl>
            <Ctrl label="Repeat one" on={p.repeatOne} onClick={() => usePlayer.setState({ repeatOne: !p.repeatOne })}>
              <Line d="M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3M11 10h1.5v5" />
            </Ctrl>
          </div>

          <div className="mt-4 flex items-center gap-3 text-white/55">
            <Svg size={16} d="M3 9v6h4l5 5V4L7 9H3z" />
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volume"
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full accent-white"
              style={{ background: `linear-gradient(to right, rgba(255,255,255,.9) ${volume}%, rgba(255,255,255,.25) 0)` }}
            />
            <Svg size={18} d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" />
          </div>

          <h3 className="mt-8 mb-2 text-[16px] font-semibold">Playing Next</h3>
          <div className="space-y-1">
            {playlist.map((track, i) => (
              <button
                key={track.title}
                onClick={() => play(i)}
                aria-current={i === p.index ? "true" : undefined}
                className={`flex w-full items-center gap-3 rounded-lg p-1.5 text-left active:bg-white/10 ${i === p.index ? "bg-white/10" : ""}`}
              >
                <Artwork t={track} className="size-11 shrink-0 rounded-md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium">{track.title}</span>
                  <span className="block truncate text-[13px] text-white/60">{track.artist}</span>
                </span>
                <span className="text-[12.5px] text-white/50 tabular-nums">{mmss(track.durationSec)}</span>
              </button>
            ))}
          </div>

          <p className="mt-6 text-center text-[11.5px] text-white/45">Preview player: the soundtrack to my coding sessions, without the audio.</p>
        </div>
      </div>
    </div>
  );
}
