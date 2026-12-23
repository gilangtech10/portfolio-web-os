"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { ISLAND_OPEN, ISLAND_SPRING as SPRING, useActivity, type Activity } from "../activity";
import { useOS } from "../store";
import { useLongPress } from "./gesture";
import { visibleStack } from "./history";
import { useHome } from "./home";
import { useSheet } from "./sheets";
import { launch, useTasks } from "./tasks";
import { t } from "@/lib/i18n";

const CLOSED = { width: 128, height: 34, borderRadius: 17 };

/**
 * The Dynamic Island: what goes on in an app that isn't in front. Tap to go there, press and hold for its
 * controls. An installed app leaves it to the phone, which may have a real one in that place.
 */
export function Island() {
  const activity = useActivity();
  const front = useOS((s) => visibleStack(s.windows).at(-1)?.app);
  const covered = useSheet((s) => !!s.sheet);
  const switcher = useTasks((s) => s.switcher);
  const editing = useHome((s) => s.editing);
  const banner = useOS((s) => s.notices.length > 0);
  /** Which activity shows its controls. When that one ends, the next starts out small. */
  const [held, setHeld] = useState<Activity["id"] | null>(null);
  const shown = activity && activity.app !== front && !covered && !switcher && !editing && !banner ? activity : null;
  if (held && held !== shown?.id) setHeld(null);
  const open = !!held && held === shown?.id;

  const hold = useLongPress(() => setHeld(shown?.id ?? null));

  // It folds up again by itself.
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => setHeld(null), 7000);
    return () => clearTimeout(timer);
  }, [open]);

  const size = open && shown ? { width: Math.min(window.innerWidth - 20, 380), ...ISLAND_OPEN[shown.app as "music" | "clock"] } : CLOSED;

  return (
    <div className="phone-island">
      {open && <div className="absolute inset-0 z-[59]" onPointerDown={() => setHeld(null)} />}
      <AnimatePresence>
        {shown && (
          <motion.div
            key="island"
            className="absolute inset-x-0 top-[5px] z-[60] mx-auto overflow-hidden bg-black text-white shadow-[0_4px_18px_rgba(0,0,0,.25)]"
            initial={{ ...CLOSED, width: 60, opacity: 0, scale: 0.5 }}
            animate={{ ...size, opacity: 1, scale: 1 }}
            exit={{ width: 60, height: 34, opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
            transition={SPRING}
          >
            <AnimatePresence initial={false} mode="popLayout">
              {open ? (
                <motion.div key="full" className="absolute inset-0" initial={{ opacity: 0, scale: 0.8, filter: "blur(6px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={SPRING}>
                  {shown.full}
                </motion.div>
              ) : (
                <motion.button
                  key="small"
                  {...(hold as object)}
                  onClick={(e) => {
                    // Another app, not a further screen of this one, which stays open in the app switcher.
                    const el = e.currentTarget;
                    useOS.getState().minimizeAll();
                    launch(shown.app, el, () => useOS.getState().open(shown.app));
                  }}
                  aria-label={`${shown.label}. ${t("Open", "Buka")} ${shown.app === "clock" ? t("Clock", "Jam") : t("Music", "Musik")}`}
                  className="no-callout absolute inset-0 flex items-center justify-between px-2.5"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                >
                  {shown.left}
                  {shown.right}
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
