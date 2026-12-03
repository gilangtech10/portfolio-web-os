"use client";

import { animate, motionValue } from "motion/react";
import { create } from "zustand";

/**
 * Panels pulled down over everything: Search (pull down on the home screen),
 * Notification Centre (from the top left) and Control Centre (from the top right).
 * One at a time; each follows the finger, then settles open or shut.
 */
export type SheetKind = "search" | "notifications" | "control";

export const useSheet = create<{ sheet: SheetKind | null }>(() => ({ sheet: null }));

/** 0 = hidden, 1 = fully shown. Follows the finger while pulling. */
export const sheetProgress = motionValue(0);

/**
 * Settling after the finger lets go: a spring that starts at the finger's own
 * speed (in panel-heights per second), so the hand-off from drag to animation
 * has no jolt. Critically damped, so it does not bounce past the edge.
 */
const settle = (velocity = 0) => ({ type: "spring" as const, stiffness: 300, damping: 35, velocity, restDelta: 0.0005 });

/** A pull has started: show the panel, at nothing yet. */
export function beginPull(kind: SheetKind) {
  sheetProgress.stop();
  sheetProgress.set(0);
  useSheet.setState({ sheet: kind });
}

export function openSheet(kind: SheetKind, velocity = 0) {
  if (useSheet.getState().sheet !== kind) {
    sheetProgress.set(0);
    useSheet.setState({ sheet: kind });
  }
  animate(sheetProgress, 1, settle(velocity));
}

export function closeSheet(velocity = 0) {
  const kind = useSheet.getState().sheet;
  if (!kind) return;
  // Already shut (a tap on the top edge that never pulled): an animation from 0 to 0 never completes.
  if (sheetProgress.get() < 0.001) {
    sheetProgress.stop();
    sheetProgress.set(0);
    useSheet.setState({ sheet: null });
    return;
  }
  animate(sheetProgress, 0, {
    ...settle(velocity),
    onComplete: () => {
      if (useSheet.getState().sheet === kind) useSheet.setState({ sheet: null });
    },
  });
}

/**
 * The finger let go: open if it pulled far or fast enough, otherwise put the
 * panel back. `velocity` is how fast it was moving, in panel-heights per second.
 */
export function settlePull(open: boolean, velocity = 0) {
  const kind = useSheet.getState().sheet;
  if (open && kind) openSheet(kind, velocity);
  else closeSheet(velocity);
}

/** Close the panel at once and run `then` (an app opening from it should not wait for the panel). */
export function closeSheetThen(then: () => void) {
  sheetProgress.stop();
  sheetProgress.set(0);
  useSheet.setState({ sheet: null });
  then();
}
