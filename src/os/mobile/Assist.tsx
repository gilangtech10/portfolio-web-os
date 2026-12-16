"use client";

import { animate, motion, useMotionValue } from "motion/react";
import { useRef, useState } from "react";
import { isIOS, isInstalled } from "@/pwa/install";
import { useOS, useSettings } from "../store";
import { IOS_EASE, usePan } from "./gesture";
import { navHome, visibleStack } from "./history";
import { closeSheet, useSheet } from "./sheets";
import { useTasks } from "./tasks";
import { t } from "@/lib/i18n";

/**
 * Installed on an iPhone, the bar at the bottom of the screen is the phone's own: swiping up there leaves
 * this app altogether. Then ours is hidden, and AssistiveTouch is the way back to the home screen.
 */
export const hasSystemBar = () => isInstalled() && isIOS();

/** Switched on or off in Settings; until then it is there where it is needed. */
export const useAssist = () => useSettings((s) => s.assistiveTouch) ?? hasSystemBar();

const SIZE = 58;
const EDGE = 8;

function press() {
  if (useSheet.getState().sheet) closeSheet();
  else if (useTasks.getState().switcher) useTasks.getState().setSwitcher(false);
  else if (visibleStack(useOS.getState().windows).length) {
    useSettings.getState().update({ knowsHome: true });
    navHome();
  } else useTasks.getState().setSwitcher(true);
}

/** A button that floats over everything. Tap: home, or the open apps when already there. Hold: the open apps. Drag it anywhere along the sides. */
export function AssistiveTouch() {
  const on = useAssist();
  return on ? <Button /> : null;
}

function Button() {
  const x = useMotionValue(window.innerWidth - SIZE - EDGE);
  const y = useMotionValue(window.innerHeight * 0.6);
  const from = useRef({ x: 0, y: 0 });
  const hold = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const [touched, setTouched] = useState(false);

  const pan = usePan({
    onStart: () => {
      x.stop();
      y.stop();
      from.current = { x: x.get(), y: y.get() };
      held.current = false;
      setTouched(true);
      hold.current = window.setTimeout(() => {
        held.current = true;
        if ("vibrate" in navigator) navigator.vibrate(10);
        useTasks.getState().setSwitcher(true);
      }, 450);
    },
    onMove: ({ dx, dy }) => {
      if (Math.hypot(dx, dy) < 8) return;
      clearTimeout(hold.current);
      x.set(from.current.x + dx);
      y.set(from.current.y + dy);
    },
    onEnd: ({ dx, dy }) => {
      clearTimeout(hold.current);
      setTouched(false);
      if (Math.hypot(dx, dy) < 8) {
        if (!held.current) press();
        return;
      }
      // It rests against the nearest side.
      const W = window.innerWidth;
      const H = window.innerHeight;
      animate(x, x.get() + SIZE / 2 < W / 2 ? EDGE : W - SIZE - EDGE, { duration: 0.35, ease: IOS_EASE });
      animate(y, Math.max(70, Math.min(H - SIZE - 70, y.get())), { duration: 0.35, ease: IOS_EASE });
    },
  });

  return (
    <motion.button
      {...pan}
      // A click without a pointer comes from a keyboard or a screen reader.
      onClick={(e) => e.detail === 0 && press()}
      aria-label={t("Home. Hold for open apps", "Home. Tahan untuk app yang terbuka")}
      className={`no-callout absolute top-0 left-0 z-[62] grid touch-none place-items-center rounded-[19px] bg-black/60 transition-opacity duration-300 ${touched ? "opacity-100" : "opacity-55"}`}
      style={{ x, y, width: SIZE, height: SIZE }}
    >
      <span className="grid size-11 place-items-center rounded-full bg-white/25">
        <span className="grid size-[34px] place-items-center rounded-full bg-white/40">
          <span className="size-6 rounded-full bg-white/90" />
        </span>
      </span>
    </motion.button>
  );
}
