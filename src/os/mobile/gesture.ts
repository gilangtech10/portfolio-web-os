"use client";

import { useRef, type MouseEvent, type PointerEvent } from "react";

/** Distance from where the finger went down (px) and current velocity (px/ms). */
export interface Pan {
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  /** The browser took the gesture over (it started scrolling): not a tap, not a swipe. */
  cancelled: boolean;
}

interface Track {
  id: number;
  x: number;
  y: number;
  samples: { t: number; x: number; y: number }[];
}

/** A tap felt in the hand, on phones that let a page do that (Android; not the iPhone). */
export function haptic(ms: number | number[] = 10) {
  if ("vibrate" in navigator) navigator.vibrate(ms);
}

/** iOS-style ease used for screen transitions. */
export const IOS_EASE = [0.32, 0.72, 0, 1] as const;

/**
 * After a touch the browser still sends a click to whatever is under the finger by then. When lifting it has
 * brought up a menu or another screen, that click would press something there: only `el` itself may have it.
 */
function keepClickTo(el: Element) {
  const stop = () => {
    window.removeEventListener("click", click, true);
    window.removeEventListener("pointerdown", stop, true);
    clearTimeout(timer);
  };
  const click = (e: globalThis.MouseEvent) => {
    // A click without a pointer comes from a keyboard or a script.
    if (e.detail === 0) return;
    stop();
    if (el.contains(e.target as Node)) return;
    e.preventDefault();
    e.stopPropagation();
  };
  const timer = setTimeout(stop, 400);
  window.addEventListener("click", click, true);
  window.addEventListener("pointerdown", stop, true);
}

/**
 * Tracks one finger (or mouse) from down to up on an element, with velocity
 * taken from the last ~80 ms so a quick flick counts even if it is short.
 */
export function usePan({ onStart, onMove, onEnd }: { onStart?: (at: { x: number; y: number }) => void; onMove: (p: Pan) => void; onEnd: (p: Pan) => void }) {
  const track = useRef<Track | null>(null);

  function read(e: PointerEvent, cancelled = false): Pan {
    const s = track.current!;
    const now = e.timeStamp;
    s.samples.push({ t: now, x: e.clientX, y: e.clientY });
    while (s.samples.length > 2 && now - s.samples[0].t > 80) s.samples.shift();
    const first = s.samples[0];
    const dt = Math.max(1, now - first.t);
    return { dx: e.clientX - s.x, dy: e.clientY - s.y, vx: (e.clientX - first.x) / dt, vy: (e.clientY - first.y) / dt, cancelled };
  }

  function end(e: PointerEvent, cancelled: boolean) {
    if (track.current?.id !== e.pointerId) return;
    const p = read(e, cancelled);
    track.current = null;
    if (!cancelled) keepClickTo(e.currentTarget);
    onEnd(p);
  }

  return {
    onPointerDown(e: PointerEvent) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // The pointer is already gone (lifted before the handler ran): track it without capture.
      }
      track.current = { id: e.pointerId, x: e.clientX, y: e.clientY, samples: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }] };
      onStart?.({ x: e.clientX, y: e.clientY });
    },
    onPointerMove(e: PointerEvent) {
      if (track.current?.id !== e.pointerId) return;
      onMove(read(e));
    },
    onPointerUp: (e: PointerEvent) => end(e, false),
    onPointerCancel: (e: PointerEvent) => end(e, true),
  };
}

/**
 * For a menu that comes up while the finger is still down: lifting it can end in a click on whatever is under
 * it by then. Only a touch that began on the menu counts.
 */
export function useFreshTouch() {
  const down = useRef(false);
  return {
    onPointerDownCapture() {
      down.current = true;
    },
    onClickCapture(e: MouseEvent) {
      // A click without a pointer comes from a keyboard.
      if (down.current || e.detail === 0) return;
      e.preventDefault();
      e.stopPropagation();
    },
  };
}

/**
 * Press and hold (~0.45 s without moving) on an element. The click that
 * follows a hold is swallowed, and so is the browser's own long-press menu.
 */
export function useLongPress(onHold: (el: HTMLElement) => void, ms = 450) {
  const press = useRef<{ timer: number; x: number; y: number } | null>(null);
  const held = useRef(false);

  function cancel() {
    if (press.current) window.clearTimeout(press.current.timer);
    press.current = null;
  }

  return {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      cancel();
      held.current = false;
      const el = e.currentTarget;
      press.current = {
        x: e.clientX,
        y: e.clientY,
        timer: window.setTimeout(() => {
          press.current = null;
          held.current = true;
          haptic();
          onHold(el);
        }, ms),
      };
    },
    onPointerMove(e: PointerEvent) {
      const p = press.current;
      if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8) cancel();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onContextMenu(e: MouseEvent) {
      e.preventDefault();
    },
    onClickCapture(e: MouseEvent) {
      if (!held.current) return;
      held.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };
}
