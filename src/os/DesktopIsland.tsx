"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { ISLAND_OPEN, ISLAND_SPRING, useActivity, type Activity } from "./activity";
import { MENUBAR_H, useOS } from "./store";
import { t } from "@/lib/i18n";

const CLOSED = { width: 132, height: 24, borderRadius: 12 };
const WIDTH = { music: 340, clock: 280 };
/** Kept free on either side of it. */
const ROOM = 14;

/** The middle of the screen if the menu bar is empty there, or else of the gap that is left, or else below the bar. */
function useSpot(left: RefObject<HTMLElement | null>, right: RefObject<HTMLElement | null>) {
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      if (!left.current || !right.current) return;
      const vw = window.innerWidth;
      const from = left.current.getBoundingClientRect().right + ROOM;
      const to = right.current.getBoundingClientRect().left - ROOM;
      const half = CLOSED.width / 2;
      const next =
        vw / 2 - half >= from && vw / 2 + half <= to
          ? { x: vw / 2, y: (MENUBAR_H - CLOSED.height) / 2 }
          : to - from >= CLOSED.width
            ? { x: Math.round((from + to) / 2), y: (MENUBAR_H - CLOSED.height) / 2 }
            : { x: vw / 2, y: MENUBAR_H + 4 };
      setSpot((s) => (s?.x === next.x && s.y === next.y ? s : next));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(left.current!);
    watch.observe(right.current!);
    window.addEventListener("resize", measure);
    return () => {
      watch.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [left, right]);
  return spot;
}

/**
 * The Dynamic Island in the menu bar: a timer, the stopwatch or the music, while its app isn't in front, and nothing
 * the rest of the time. It opens under the pointer to show the controls; a click goes to the app.
 */
export function DesktopIsland({ left, right, quiet }: { left: RefObject<HTMLElement | null>; right: RefObject<HTMLElement | null>; quiet: boolean }) {
  const activity = useActivity();
  const spot = useSpot(left, right);
  const front = useOS((s) => s.windows.find((w) => w.id === s.focusedId)?.app);
  const [held, setHeld] = useState<Activity["id"] | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const shown = activity && activity.app !== front ? activity : null;
  // What it showed the controls of has ended, or a menu needs the place.
  if (held && (held !== shown?.id || quiet)) setHeld(null);
  const open = !!held && held === shown?.id;

  useEffect(() => () => clearTimeout(timer.current), []);
  const later = (id: Activity["id"] | null, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setHeld(id), ms);
  };

  // On a touch screen it is out until something else is touched.
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !(e.target as Element).closest?.("[data-island]") && setHeld(null);
    window.addEventListener("pointerdown", down, true);
    return () => window.removeEventListener("pointerdown", down, true);
  }, [open]);

  if (!spot) return null;
  const kind = shown?.app as "music" | "clock" | undefined;
  const size = open && kind ? { ...ISLAND_OPEN[kind], width: WIDTH[kind] } : CLOSED;
  // Near the edge of a small screen the open island moves over to stay in view.
  const reach = open ? size.width / 2 + 8 : 0;
  const x = Math.max(reach, Math.min(spot.x, window.innerWidth - reach));

  const enter = () => {
    clearTimeout(timer.current);
    if (shown) useOS.getState().open(shown.app);
  };

  return (
    <div className="pointer-events-none absolute z-10 flex w-0 justify-center transition-[left] duration-300 [text-shadow:none]" style={{ left: x, top: spot.y }}>
      <AnimatePresence>
        {shown && (
          <motion.div
            key="island"
            data-island={open ? "open" : "closed"}
            className="pointer-events-auto relative shrink-0 cursor-pointer overflow-hidden bg-black text-white shadow-[0_0_0_.5px_rgba(255,255,255,.14),0_4px_18px_rgba(0,0,0,.3)]"
            initial={{ ...CLOSED, width: 50, opacity: 0, scale: 0.5 }}
            animate={{ ...size, opacity: 1, scale: 1 }}
            exit={{ width: 50, height: CLOSED.height, opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
            transition={ISLAND_SPRING}
            onPointerEnter={(e) => e.pointerType === "mouse" && !quiet && later(shown.id, 120)}
            onPointerLeave={(e) => e.pointerType === "mouse" && later(null, 300)}
          >
            <AnimatePresence initial={false} mode="popLayout">
              {open ? (
                <motion.div
                  key="full"
                  onClick={(e) => !(e.target as Element).closest("button") && enter()}
                  className="absolute inset-0 [&_button]:cursor-pointer [&_button]:transition-opacity [&_button]:hover:opacity-75"
                  initial={{ opacity: 0, scale: 0.8, filter: "blur(6px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  transition={ISLAND_SPRING}
                >
                  {shown.full}
                </motion.div>
              ) : (
                <motion.button
                  key="small"
                  onClick={(e) => ((e.nativeEvent as unknown as PointerEvent).pointerType === "touch" ? setHeld(shown.id) : enter())}
                  aria-label={`${shown.label}. ${t("Open", "Buka")} ${shown.app === "clock" ? t("Clock", "Jam") : t("Music", "Musik")}`}
                  className="absolute inset-0 flex cursor-pointer items-center justify-between rounded-[inherit] px-2 outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                >
                  <span className="grid origin-left scale-[.78] place-items-center">{shown.left}</span>
                  <span className="grid origin-right scale-[.9] place-items-center">{shown.right}</span>
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
