import { create } from "zustand";
import { useOS } from "../store";
import { pad } from "../Widgets";
import { t } from "@/lib/i18n";

/** The stopwatch and the timer. They go on with Clock closed. */
interface ClockState {
  /** Stopwatch: when it was last started (null = stopped), time banked before that, and laps (ms each). */
  swStart: number | null;
  swBank: number;
  laps: number[];
  /** Timer: total length, when it ends (running), or what is left (paused). */
  timerTotal: number;
  timerEnd: number | null;
  timerLeft: number | null;
}

export const useClock = create<ClockState>(() => ({ swStart: null, swBank: 0, laps: [], timerTotal: 0, timerEnd: null, timerLeft: null }));

export const swElapsed = (s: ClockState, now: number) => s.swBank + (s.swStart ? now - s.swStart : 0);

let alarm: ReturnType<typeof setTimeout> | null = null;
function armTimer(end: number) {
  if (alarm) clearTimeout(alarm);
  alarm = setTimeout(() => {
    alarm = null;
    useClock.setState({ timerEnd: null, timerLeft: null });
    if ("vibrate" in navigator) navigator.vibrate([200, 100, 200]);
    useOS.getState().notify({ app: "clock", title: "Timer", body: t("Time's up ⏰", "Waktu habis ⏰"), action: { app: "clock" } });
  }, Math.max(0, end - Date.now()));
}

export function swToggle() {
  const s = useClock.getState();
  if (s.swStart) useClock.setState({ swStart: null, swBank: swElapsed(s, Date.now()) });
  else useClock.setState({ swStart: Date.now() });
}

export function swLapOrReset() {
  const s = useClock.getState();
  if (s.swStart) useClock.setState({ laps: [...s.laps, swElapsed(s, Date.now()) - s.laps.reduce((a, b) => a + b, 0)] });
  else useClock.setState({ swBank: 0, laps: [] });
}

function disarm() {
  if (alarm) clearTimeout(alarm);
  alarm = null;
}

export function startTimer(ms: number) {
  if (ms <= 0) return;
  const end = Date.now() + ms;
  useClock.setState({ timerTotal: ms, timerEnd: end, timerLeft: null });
  armTimer(end);
}

export function pauseTimer() {
  const { timerEnd } = useClock.getState();
  if (timerEnd === null) return;
  disarm();
  useClock.setState({ timerEnd: null, timerLeft: Math.max(0, timerEnd - Date.now()) });
}

export function resumeTimer() {
  const end = Date.now() + (useClock.getState().timerLeft ?? 0);
  useClock.setState({ timerEnd: end, timerLeft: null });
  armTimer(end);
}

export function cancelTimer() {
  disarm();
  useClock.setState({ timerEnd: null, timerLeft: null, timerTotal: 0 });
}

export function fmtTimer(ms: number) {
  const t = Math.ceil(ms / 1000);
  const h = Math.floor(t / 3600);
  const m = Math.floor(t / 60) % 60;
  const s = t % 60;
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
