"use client";

import { animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useCallback, useEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { IOS_EASE, haptic } from "./gesture";

export interface SwipeAction {
  label: string;
  icon: ReactNode;
  color: string;
  run: () => void;
  /** The row goes away with it. */
  removes?: boolean;
}

const BUTTON = 78;
const SPRING = { type: "spring", stiffness: 480, damping: 42 } as const;

/** Only one row is open at a time. */
let closeOpen: (() => void) | null = null;

/**
 * A row in a list: swipe it left for `trailing` actions, right for a `leading` one. All the way across does the
 * outermost at once. Without a finger the same actions have to be reachable some other way (hold, or a screen of
 * the row's own), so nothing here is announced to screen readers until the row is open.
 */
export function SwipeRow({ trailing = [], leading, children, className = "" }: { trailing?: SwipeAction[]; leading?: SwipeAction; children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const drag = useRef<{ id: number; x: number; y: number; from: number; on: boolean; t: number; last: number; v: number } | null>(null);
  /** The click that ends a swipe is not a tap on the row. */
  const swiped = useRef(false);
  /** Far enough that letting go does the outermost action. */
  const armed = useRef(false);
  const open = trailing.length * BUTTON;

  const close = useCallback(() => {
    animate(x, 0, SPRING);
  }, [x]);
  useEffect(
    () => () => {
      if (closeOpen === close) closeOpen = null;
    },
    [close],
  );

  function act(a: SwipeAction) {
    const el = root.current;
    if (closeOpen === close) closeOpen = null;
    if (!a.removes || !el) {
      a.run();
      return close();
    }
    const height = el.offsetHeight;
    animate(x, -window.innerWidth, { duration: 0.2, ease: IOS_EASE }).then(() =>
      animate(el, { height: [height, 0] }, { duration: 0.2, ease: IOS_EASE }).then(() => {
        a.run();
        // Still there (it only moved to another group): show it again.
        el.style.height = "";
        x.set(0);
      }),
    );
  }

  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.on) {
      if (Math.abs(e.clientY - d.y) > 10) return void (drag.current = null);
      if (Math.abs(dx) < 10) return;
      d.on = true;
      swiped.current = true;
      if (closeOpen !== close) closeOpen?.();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Already lifted.
      }
    }
    d.v = (e.clientX - d.last) / Math.max(1, e.timeStamp - d.t);
    d.last = e.clientX;
    d.t = e.timeStamp;
    let v = d.from + dx;
    if ((v < 0 && !trailing.length) || (v > 0 && !leading)) v *= 0.15;
    x.set(v);
    const far = Math.abs(v) > window.innerWidth * 0.55;
    if (far !== armed.current) haptic();
    armed.current = far;
  };

  const end = (e: PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.on || d.id !== e.pointerId) return;
    const v = x.get();
    if (armed.current && e.type === "pointerup") {
      armed.current = false;
      const a = v < 0 ? trailing.at(-1) : leading;
      if (a) return act(a);
    }
    armed.current = false;
    // To the right there is one action, done by letting go.
    if (v > BUTTON * 0.8 && leading && e.type === "pointerup") return act(leading);
    if (trailing.length && (v < -open / 2 || d.v < -0.4) && d.v < 0.4) {
      animate(x, -open, SPRING);
      closeOpen = close;
    } else close();
  };

  return (
    <div
      ref={root}
      className={`relative touch-pan-y overflow-hidden ${className}`}
      onPointerDown={(e) => {
        swiped.current = false;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (closeOpen && closeOpen !== close) {
          // The first touch elsewhere only puts the open row back.
          closeOpen();
          closeOpen = null;
          swiped.current = true;
        }
        if ((e.target as Element).closest("[data-swipe-action]")) return;
        x.stop();
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: x.get(), on: false, t: e.timeStamp, last: e.clientX, v: 0 };
      }}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onClickCapture={(e: MouseEvent) => {
        if ((e.target as Element).closest("[data-swipe-action]")) return;
        const isOpen = x.get() < -1;
        if (!swiped.current && !isOpen) return;
        e.preventDefault();
        e.stopPropagation();
        if (isOpen && !swiped.current) close();
        swiped.current = false;
      }}
    >
      {leading && <Leading x={x} action={leading} />}
      {trailing.length > 0 && <Trailing x={x} actions={trailing} onAct={act} />}
      <motion.div className="relative bg-(--row,var(--cell))" style={{ x }}>
        {children}
      </motion.div>
    </div>
  );
}

function Leading({ x, action }: { x: MotionValue<number>; action: SwipeAction }) {
  const opacity = useTransform(x, (v) => (v > 1 ? 1 : 0));
  return (
    <motion.div aria-hidden className="absolute inset-0 flex items-center pl-6 text-white" style={{ background: action.color, opacity }}>
      {action.icon}
    </motion.div>
  );
}

function Trailing({ x, actions, onAct }: { x: MotionValue<number>; actions: SwipeAction[]; onAct: (a: SwipeAction) => void }) {
  const width = useTransform(x, (v) => Math.max(0, -v));
  const visibility = useTransform(x, (v) => (v < -1 ? "visible" : "hidden"));
  return (
    // Hidden while the row is shut, which also keeps the buttons away from the keyboard and screen readers.
    <motion.div className="absolute inset-y-0 right-0 flex" style={{ width, visibility }}>
      {actions.map((a) => (
        <button
          key={a.label}
          data-swipe-action
          onClick={() => onAct(a)}
          aria-label={a.label}
          className="grid min-w-0 flex-1 place-items-center overflow-hidden text-white last:flex-[1.02] active:brightness-90"
          style={{ background: a.color }}
        >
          <span className="flex flex-col items-center gap-1 text-[12px] font-medium whitespace-nowrap">
            {a.icon}
            {a.label}
          </span>
        </button>
      ))}
    </motion.div>
  );
}
