"use client";

import { create } from "zustand";

/** Brightness and Night Shift, both 0 to 1. Not kept for a next visit: nobody wants to come back to a dark screen. */
export const useDisplay = create(() => ({ brightness: 1, warmth: 0 }));

/** Never so dark that the way back can't be found. */
export const setBrightness = (v: number) => useDisplay.setState({ brightness: Math.max(0.12, Math.min(1, v)) });
export const setWarmth = (v: number) => useDisplay.setState({ warmth: Math.max(0, Math.min(1, v)) });

/** Lies over everything: darker, or warmer. Nothing at all when both are at rest. */
export function DisplayFilter() {
  const { brightness, warmth } = useDisplay();
  return (
    <>
      {warmth > 0.01 && <div aria-hidden className="pointer-events-none absolute inset-0 z-[990] mix-blend-multiply" style={{ background: `rgba(255, 160, 60, ${warmth * 0.5})` }} />}
      {brightness < 0.99 && <div aria-hidden className="pointer-events-none absolute inset-0 z-[991] bg-black" style={{ opacity: (1 - brightness) * 0.72 }} />}
    </>
  );
}
