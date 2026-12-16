"use client";

import { AnimatePresence, animate, motion, useIsPresent, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useOS, useSettings, type Win } from "../store";
import { appMeta, type AppId } from "../meta";
import { AppIcon } from "../icons";
import { AppContent } from "../AppContent";
import { hasSystemBar } from "./Assist";
import { AppScreen, isDark, shortTitle } from "./AppScreen";
import { IOS_EASE, usePan } from "./gesture";
import { navBack, navHome, setPopAnimator, visibleStack } from "./history";
import { launchOrigin, useTasks } from "./tasks";
import { t } from "@/lib/i18n";

/** How far the screen underneath sits to the left while covered (share of the width). */
const PARALLAX = 0.3;

/* ───────────────────────── Opening out of an icon ───────────────────────── */

interface Pose {
  x: number;
  y: number;
  scale: number;
  opacity: number;
  clipPath: string;
}

const FULL: Pose = { x: 0, y: 0, scale: 1, opacity: 1, clipPath: "inset(0px 0px 0px 0px round 0px)" };

/**
 * The frame shrunk onto `el` (an icon on the home screen): scaled to its width,
 * centred on it and clipped to its height and corner radius. Without one, the
 * app just fades and scales in place.
 */
function poseAt(el: Element | null): Pose {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const r = el?.getBoundingClientRect();
  // Off screen (above, below, or on another home page): no icon to fly into.
  if (!r || !r.width || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) return { ...FULL, scale: 0.86, opacity: 0 };
  const s = r.width / W;
  const clipY = Math.max(0, (H - r.height / s) / 2);
  const round = (Math.min(r.width, r.height) * 0.225) / s;
  return {
    x: r.left + r.width / 2 - W / 2,
    y: r.top + r.height / 2 - H / 2,
    scale: s,
    opacity: 1,
    clipPath: `inset(${clipY}px 0px ${clipY}px 0px round ${round}px)`,
  };
}

/** Which app the frame belongs to, and whether it is opening from a tap (else it closes to its icon). */
interface Origin {
  id: string;
  launch: boolean;
}

function originElement({ id, launch }: Origin) {
  if (launch) return launchOrigin(id);
  return document.querySelector(`[data-launch="${CSS.escape(id)}"]`);
}

const frameVariants = {
  icon: (o: Origin) => ({ ...poseAt(originElement(o)), transition: { duration: 0.42, ease: IOS_EASE } }),
  open: { ...FULL, transition: { duration: 0.5, ease: IOS_EASE } },
};

/** The app's icon over the frame, so the icon grows into the app and the app shrinks back into it. */
const iconCoverVariants = {
  icon: { opacity: 1, transition: { duration: 0.2, delay: 0.14 } },
  open: { opacity: 0, transition: { duration: 0.26, delay: 0.1 } },
};

/* ───────────────────────── The open app ───────────────────────── */

/**
 * The open app on the phone: a navigation stack of screens (app first, then the
 * case studies, articles… opened from it), a home indicator to swipe up
 * (and hold, for the app switcher) and an edge swipe to go back.
 */
export function AppStack() {
  const windows = useOS((s) => s.windows);
  const stack = visibleStack(windows);
  const root = stack[0]?.id ?? null;

  // A fresh frame for each app that comes on screen, even if the last one is still animating away.
  const [shown, setShown] = useState<string | null>(null);
  const [session, setSession] = useState(0);
  const [lastRoot, setLastRoot] = useState<string | null>(null);
  if (root !== shown) {
    const sameApp = shown !== null && stack.some((w) => w.id === shown);
    setShown(root);
    if (root) {
      setLastRoot(root);
      if (!sameApp) setSession((n) => n + 1);
    }
  }

  return (
    <AnimatePresence custom={{ id: lastRoot ?? "", launch: false }}>
      {stack.length > 0 && <AppFrame key={session} stack={stack} />}
    </AnimatePresence>
  );
}

function AppFrame({ stack }: { stack: Win[] }) {
  const H = () => window.innerHeight;
  /** Pixels the home indicator has been dragged up. */
  const lift = useMotionValue(0);
  const scale = useTransform(lift, (v) => 1 - Math.min(v / window.innerHeight, 1) * 0.55);
  const y = useTransform(lift, (v) => -v * 0.45);
  const radius = useTransform(lift, [0, 60], [0, 44], { clamp: true });

  /** 1 when the top screen fully covers the one beneath it, 0 when it has slid away. */
  const cover = useMotionValue(1);
  const xs = useRef(new Map<string, MotionValue<number>>());
  // Screens there when the app came on screen (a resumed app) are shown in place, not slid in.
  const [born] = useState(() => performance.now());

  useEffect(() => {
    const screens = xs.current;
    setPopAnimator(
      (id) =>
        new Promise((resolve) => {
          const x = screens.get(id);
          if (!x || x.get() >= window.innerWidth) return resolve();
          animate(x, window.innerWidth, { duration: 0.32, ease: IOS_EASE, onComplete: resolve });
        }),
    );
    return () => setPopAnimator(null);
  }, []);

  // Closing: let go of the swipe-up so the app lands squarely on its icon.
  const present = useIsPresent();
  useEffect(() => {
    if (!present) animate(lift, 0, { duration: 0.42, ease: IOS_EASE });
  }, [present, lift]);

  // Swipe up to go home; swipe up and hold for the app switcher.
  const hold = useRef<{ timer: number | null; at: number; armed: boolean }>({ timer: null, at: 0, armed: false });
  const disarm = () => {
    const h = hold.current;
    if (h.timer !== null) window.clearTimeout(h.timer);
    h.timer = null;
  };
  const indicator = usePan({
    onStart: () => {
      lift.stop();
      disarm();
      hold.current.armed = false;
    },
    onMove: ({ dy }) => {
      const v = Math.max(0, -dy);
      lift.set(v);
      const h = hold.current;
      if (h.armed) return;
      if (v < H() * 0.1) return disarm();
      // Restart the pause timer whenever the finger really moves.
      if (h.timer === null || Math.abs(v - h.at) > 4) {
        disarm();
        h.at = v;
        h.timer = window.setTimeout(() => {
          h.timer = null;
          h.armed = true;
          if ("vibrate" in navigator) navigator.vibrate(8);
        }, 160);
      }
    },
    onEnd: ({ dy, vy }) => {
      disarm();
      if (hold.current.armed && vy > -0.5) {
        useTasks.getState().setSwitcher(true);
        animate(lift, 0, { type: "spring", stiffness: 420, damping: 40 });
      } else if (-dy > H() * 0.14 || vy < -0.5 || Math.abs(dy) < 6) {
        // A tap will do as well, for whoever doesn't know the swipe.
        useSettings.getState().update({ knowsHome: true });
        navHome();
      } else {
        animate(lift, 0, { type: "spring", stiffness: 520, damping: 42 });
      }
    },
  });

  const top = stack[stack.length - 1];
  const rootApp = stack[0].id in appMeta ? (stack[0].id as AppId) : null;

  return (
    <motion.div
      className="absolute inset-0 z-50 will-change-transform"
      custom={{ id: stack[0].id, launch: true }}
      variants={frameVariants}
      initial="icon"
      animate="open"
      exit="icon"
    >
      <motion.div
        className={`absolute inset-0 overflow-hidden text-fg shadow-[0_20px_60px_rgba(0,0,0,.35)] ${isSheet(top) ? "bg-black" : "bg-win"}`}
        style={{ y, scale, borderRadius: radius, transformOrigin: "50% 100%" }}
      >
        {stack.map((w, i) => (
          <Screen
            key={w.id}
            win={w}
            index={i}
            depth={stack.length}
            cover={cover}
            born={born}
            backLabel={i === 0 ? "Home" : shortTitle(stack[i - 1])}
            screens={xs}
            underSheet={!!stack[i + 1] && isSheet(stack[i + 1])}
          />
        ))}

        <div
          {...indicator}
          role="button"
          aria-label={`Close ${top.title} and go home`}
          className="absolute inset-x-0 bottom-0 z-30 flex touch-none justify-center pt-3 pb-[max(8px,env(safe-area-inset-bottom))]"
        >
          <span className={`home-bar block h-[5px] w-[134px] rounded-full transition-colors duration-300 ${isDark(top.app) ? "bg-white" : "bg-black dark:bg-white"}`} />
        </div>
        <HomeHint />
      </motion.div>

      {rootApp && (
        <motion.div variants={iconCoverVariants} aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
          <AppIcon app={rootApp} size={typeof window === "undefined" ? 390 : window.innerWidth} />
        </motion.div>
      )}
    </motion.div>
  );
}

/** There is no "Home" button, as on a phone: the first time, say how to get back. */
function HomeHint() {
  const knows = useSettings((s) => s.knowsHome);
  const [over, setOver] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setOver(true), 6000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <AnimatePresence>
      {!knows && !over && (
        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-[max(34px,calc(env(safe-area-inset-bottom)+20px))] z-30 flex justify-center"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: [16, 0, 0, -8, 0] }}
          exit={{ opacity: 0 }}
          transition={{ delay: 0.9, duration: 1.8, times: [0, 0.2, 0.55, 0.75, 1] }}
        >
          <span className="rounded-full bg-[rgba(40,40,44,.92)] px-4 py-2 text-[14px] font-medium text-white shadow-lg">{hasSystemBar() ? t("Tap the round button to go home", "Ketuk tombol bulat untuk ke Home") : t("Swipe up to go home", "Swipe ke atas untuk ke Home")}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Comes up from the bottom over the screen before it, which steps back a little. Pull its top edge down to put it away. */
const isSheet = (w: Win) => w.app === "compose";

function Screen({
  win,
  index,
  depth,
  cover,
  born,
  backLabel,
  screens,
  underSheet,
}: {
  win: Win;
  index: number;
  depth: number;
  cover: MotionValue<number>;
  /** When the frame was created: screens mounted later were pushed and slide in. */
  born: number;
  backLabel: string;
  /** Where each screen's slide position is kept, so a back press can animate it away. */
  screens: RefObject<Map<string, MotionValue<number>>>;
  underSheet: boolean;
}) {
  const isTop = index === depth - 1;
  const isUnder = index === depth - 2;
  const pushed = index > 0;

  // A screen pushed on top of another starts off to the right and slides in.
  const [slideIn] = useState(() => pushed && isTop && performance.now() - born > 50);
  const x = useMotionValue(slideIn ? window.innerWidth : 0);
  const underX = useTransform(cover, (v) => -v * PARALLAX * window.innerWidth);
  const shade = useTransform(cover, [0, 1], [0, 0.14]);
  const sheet = pushed && isSheet(win);
  // A sheet's way down is measured along the width too, so everything below works the same for both.
  const y = useTransform(x, (v) => (v / window.innerWidth) * window.innerHeight);
  const back = useTransform(cover, (v) => 1 - v * 0.07);
  const backRadius = useTransform(cover, (v) => v * 34);
  const backY = useTransform(cover, (v) => v * 12);

  useEffect(() => {
    const map = screens.current;
    map.set(win.id, x);
    return () => {
      map.delete(win.id);
    };
  }, [screens, win.id, x]);

  useEffect(() => {
    if (x.get() > 0) animate(x, 0, { duration: 0.42, ease: IOS_EASE });
  }, [x]);

  // The top screen's position decides how far the screen beneath it is covered.
  const topRef = useRef(isTop);
  useEffect(() => {
    topRef.current = isTop;
    if (isTop) cover.set(1 - x.get() / window.innerWidth);
  }, [isTop, cover, x]);
  useMotionValueEvent(x, "change", (v) => {
    if (topRef.current) cover.set(1 - v / window.innerWidth);
  });

  const edge = usePan({
    onStart: () => x.stop(),
    onMove: ({ dx }) => x.set(Math.max(0, dx)),
    onEnd: ({ dx, vx }) => {
      if (dx > window.innerWidth * 0.35 || vx > 0.5) {
        animate(x, window.innerWidth, { duration: 0.22, ease: IOS_EASE, onComplete: navBack });
      } else {
        animate(x, 0, { type: "spring", stiffness: 520, damping: 44 });
      }
    },
  });

  const drop = usePan({
    onStart: () => x.stop(),
    onMove: ({ dy }) => x.set((Math.max(0, dy) / window.innerHeight) * window.innerWidth),
    onEnd: ({ dy, vy }) => {
      if (dy > window.innerHeight * 0.22 || vy > 0.6) animate(x, window.innerWidth, { duration: 0.26, ease: IOS_EASE, onComplete: navBack });
      else animate(x, 0, { type: "spring", stiffness: 520, damping: 44 });
    },
  });

  if (sheet)
    return (
      <motion.div
        {...drop}
        onPointerDown={(e) => {
          const at = e.target as Element;
          if (isTop && at.closest("[data-sheet-handle]") && !at.closest("button")) drop.onPointerDown(e);
        }}
        className="phone-app absolute inset-x-0 top-[calc(var(--status)+6px)] bottom-0 overflow-hidden rounded-t-[36px] bg-(--cell) shadow-[0_-8px_40px_rgba(0,0,0,.2)]"
        style={{ y }}
        inert={!isTop}
        role="dialog"
        aria-label={win.title}
      >
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1.5 z-10 mx-auto h-[5px] w-9 rounded-full bg-fg/20" />
        <AppContent win={win} />
      </motion.div>
    );

  return (
    <motion.div
      className={`absolute inset-0 overflow-hidden bg-win ${pushed ? "shadow-[-10px_0_30px_rgba(0,0,0,.12)]" : ""} ${!isTop && !isUnder ? "invisible" : ""}`}
      style={underSheet ? { x: 0, y: backY, scale: back, borderRadius: backRadius, transformOrigin: "50% 0%" } : { x: isTop ? x : underX, y: 0, scale: 1, borderRadius: 0 }}
      inert={!isTop}
      role={isTop ? "dialog" : undefined}
      aria-label={isTop ? win.title : undefined}
    >
      <AppScreen win={win} backLabel={backLabel} onBack={pushed ? navBack : undefined} />

      {pushed && isTop && <div {...edge} aria-hidden className="absolute bottom-0 left-0 top-[calc(var(--status)+2.75rem)] z-20 w-5 touch-none" />}

      {!isTop && <motion.div aria-hidden className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: shade }} />}
    </motion.div>
  );
}
