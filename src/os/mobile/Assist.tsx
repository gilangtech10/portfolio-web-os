"use client";

import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { isIOS, isInstalled } from "@/pwa/install";
import { prefersLessMotion } from "../hooks";
import { I } from "../icons";
import { useOS, useSettings } from "../store";
import { IOS_EASE, haptic, usePan } from "./gesture";
import { navHome, visibleStack } from "./history";
import { useHome } from "./home";
import { closeSheet, closeSheetThen, openSheet, useSheet } from "./sheets";
import { useTasks } from "./tasks";
import { t } from "@/lib/i18n";

/**
 * Installed on an iPhone, the bar at the bottom of the screen is the phone's own: swiping up there leaves
 * this app altogether. Then ours is hidden, and AssistiveTouch is the way back to the home screen.
 */
export const hasSystemBar = () => isInstalled() && isIOS();

/** On until it is switched off in Settings: it also shows visitors who don't know the gestures what there is. */
export const useAssist = () => useSettings((s) => s.assistiveTouch) ?? true;

const SIZE = 58;
const EDGE = 6;
const PANEL = 296;

/** Where the button was left, also when picking another language builds the phone anew. */
let rest: { right: boolean; y: number } | null = null;

/** The Home button: puts away what is on top, leaves the app, and from the home screen goes to its first page. */
function goHome() {
  if (useSheet.getState().sheet) closeSheet();
  if (useTasks.getState().switcher) useTasks.getState().setSwitcher(false);
  if (useHome.getState().editing) useHome.getState().setEditing(false);
  if (visibleStack(useOS.getState().windows).length) {
    useSettings.getState().update({ knowsHome: true });
    navHome();
  } else if (useHome.getState().folder) useHome.getState().openFolder(null);
  else {
    const pager = document.querySelector<HTMLElement>("[data-pager]");
    pager?.scrollTo({ left: pager.clientWidth, behavior: prefersLessMotion() ? "auto" : "smooth" });
  }
}

/** Run `then` with nothing pulled down over the screen. */
const clear = (then: () => void) => (useSheet.getState().sheet ? closeSheetThen(then) : then());

/** A button that floats over everything. Tap: its menu. Hold: home. Drag it anywhere along the sides. */
export function AssistiveTouch() {
  const on = useAssist();
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState({ x: 0, y: 0 });
  if (!on) return null;
  return (
    <>
      <Button
        hidden={open}
        onOpen={(at) => {
          setFrom(at);
          setOpen(true);
        }}
      />
      <AnimatePresence>{open && <Menu key="menu" from={from} onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}

function Button({ hidden, onOpen }: { hidden: boolean; onOpen: (at: { x: number; y: number }) => void }) {
  const side = (right: boolean) => (right ? window.innerWidth - SIZE - EDGE : EDGE);
  const within = (v: number) => Math.max(70, Math.min(window.innerHeight - SIZE - 70, v));
  const x = useMotionValue(side(rest?.right ?? true));
  const y = useMotionValue(within(rest?.y ?? window.innerHeight * 0.7));
  const from = useRef({ x: 0, y: 0 });
  const hold = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const [touched, setTouched] = useState(true);

  // Out of the way again a moment after it was used.
  useEffect(() => {
    if (!touched) return;
    const timer = setTimeout(() => setTouched(false), 2500);
    return () => clearTimeout(timer);
  }, [touched]);

  // The phone was turned, or the browser's bars came or went.
  useEffect(() => {
    const dock = () => {
      x.set(rest?.right === false ? EDGE : window.innerWidth - SIZE - EDGE);
      y.set(Math.max(70, Math.min(window.innerHeight - SIZE - 70, y.get())));
    };
    window.addEventListener("resize", dock);
    return () => window.removeEventListener("resize", dock);
  }, [x, y]);

  const open = () => onOpen({ x: x.get() + SIZE / 2, y: y.get() + SIZE / 2 });

  const pan = usePan({
    onStart: () => {
      x.stop();
      y.stop();
      from.current = { x: x.get(), y: y.get() };
      held.current = false;
      setTouched(true);
      hold.current = window.setTimeout(() => {
        held.current = true;
        haptic();
        goHome();
      }, 450);
    },
    onMove: ({ dx, dy }) => {
      if (Math.hypot(dx, dy) < 8) return;
      clearTimeout(hold.current);
      x.set(from.current.x + dx);
      y.set(from.current.y + dy);
    },
    onEnd: ({ dx, dy, vx, vy, cancelled }) => {
      clearTimeout(hold.current);
      if (Math.hypot(dx, dy) < 8) {
        if (!held.current && !cancelled) open();
        return;
      }
      // Thrown or let go, it comes to rest against a side.
      const right = x.get() + SIZE / 2 + vx * 160 > window.innerWidth / 2;
      rest = { right, y: within(y.get() + vy * 120) };
      const spring = { type: "spring", stiffness: 320, damping: 28 } as const;
      animate(x, side(right), spring);
      animate(y, rest.y, spring);
    },
  });

  return (
    <motion.button
      {...pan}
      // A click without a pointer comes from a keyboard or a screen reader.
      onClick={(e) => e.detail === 0 && open()}
      aria-label={t("AssistiveTouch menu. Hold to go home", "Menu AssistiveTouch. Tahan untuk ke Home")}
      aria-haspopup="dialog"
      inert={hidden}
      className="no-callout absolute top-0 left-0 z-[71] grid touch-none place-items-center rounded-[18px] bg-[rgba(28,28,32,.72)] shadow-[inset_0_0_0_.5px_rgba(255,255,255,.18)]"
      style={{ x, y, width: SIZE, height: SIZE }}
      initial={false}
      animate={{ opacity: hidden ? 0 : touched ? 1 : 0.5 }}
      transition={{ duration: hidden ? 0.08 : 0.35 }}
    >
      <span className="grid size-[46px] place-items-center rounded-full bg-white/20">
        <span className="grid size-[37px] place-items-center rounded-full bg-white/30">
          <span className="size-[28px] rounded-full bg-white/95" />
        </span>
      </span>
    </motion.button>
  );
}

const HomeGlyph = () => <span className="block size-[30px] rounded-full border-[2.5px] border-current" />;
const BellGlyph = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12 2.5a6 6 0 0 0-6 6v3.6l-1.7 3.2c-.4.7.1 1.6 1 1.6h13.4c.9 0 1.4-.9 1-1.6L18 12.1V8.5a6 6 0 0 0-6-6zM9.6 18.6a2.5 2.5 0 0 0 4.8 0z" />
  </svg>
);

/** The panel the button grows into: up to eight things around an empty middle, as on an iPhone. */
function Menu({ from, onClose }: { from: { x: number; y: number }; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  const then = (run: () => void) => () => {
    onClose();
    run();
  };
  const items: { at: string; label: string; icon: ReactNode; run: () => void }[] = [
    { at: "1 / 1", label: t("Notifications", "Notifikasi"), icon: <BellGlyph />, run: then(() => clear(() => openSheet("notifications"))) },
    { at: "1 / 2", label: t("Search", "Cari"), icon: <I.search size={29} strokeWidth={2.2} />, run: then(() => clear(() => openSheet("search"))) },
    { at: "1 / 3", label: "Control Center", icon: <I.toggles size={29} />, run: then(() => clear(() => openSheet("control"))) },
    { at: "2 / 1", label: t("Open Apps", "App Terbuka"), icon: <I.tabs size={28} />, run: then(() => clear(() => useTasks.getState().setSwitcher(true))) },
    {
      at: "2 / 3",
      label: dark ? "Light Mode" : "Dark Mode",
      icon: dark ? <I.sun size={29} /> : <I.moon size={27} fill="currentColor" />,
      // The panel stays, so the change can be seen, and undone.
      run: () => {
        useSettings.getState().update({ theme: dark ? "light" : "dark" });
        setDark(!dark);
      },
    },
    { at: "3 / 1", label: t("Lock Screen", "Kunci Layar"), icon: <I.lock size={27} />, run: then(() => clear(() => useOS.getState().replayIntro("lock"))) },
    { at: "3 / 2", label: "Home", icon: <HomeGlyph />, run: then(goHome) },
    { at: "3 / 3", label: t("Contact Me", "Hubungi Saya"), icon: <I.mail size={28} />, run: then(() => clear(() => useOS.getState().open("mail", "compose:"))) },
  ];

  // Out of the button, and back into it.
  const small = { x: from.x - window.innerWidth / 2, y: from.y - window.innerHeight / 2, scale: SIZE / PANEL, opacity: 0.4 };

  return (
    <div className="absolute inset-0 z-[72] grid touch-none place-items-center" onClick={onClose}>
      <motion.div
        ref={panel}
        role="dialog"
        aria-label="AssistiveTouch"
        tabIndex={-1}
        className="grid grid-cols-3 grid-rows-3 rounded-[40px] bg-[rgba(32,32,36,.86)] p-2 text-white shadow-[inset_0_0_0_.5px_rgba(255,255,255,.16),0_20px_60px_rgba(0,0,0,.35)] outline-none backdrop-blur-2xl"
        style={{ width: PANEL, height: PANEL }}
        initial={small}
        animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
        exit={{ ...small, opacity: 0, transition: { duration: 0.24, ease: IOS_EASE } }}
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
        onClick={(e) => e.stopPropagation()}
      >
        {items.map((a) => (
          <button key={a.at} onClick={a.run} style={{ gridArea: a.at }} className="flex flex-col items-center justify-center gap-1.5 rounded-[26px] active:bg-white/15">
            <span className="grid h-8 place-items-center">{a.icon}</span>
            <span className="text-[11.5px] leading-tight font-medium">{a.label}</span>
          </button>
        ))}
      </motion.div>
    </div>
  );
}
