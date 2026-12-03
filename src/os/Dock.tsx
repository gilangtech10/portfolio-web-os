"use client";

import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { appMeta, dockApps, type AppId } from "./meta";
import { useOS, useSettings, type Win } from "./store";
import { AppIcon } from "./icons";
import { LaunchpadGlyph, useLaunchpad } from "./Launchpad";

function DockItem({ mouseX, size, magnify, label, running, onClick, children }: { mouseX: MotionValue<number>; size: number; magnify: boolean; label: string; running?: boolean; onClick: () => void; children: (s: MotionValue<number>) => ReactNode }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [bounce, setBounce] = useState(0);
  const distance = useTransform(mouseX, (x) => {
    const b = ref.current?.getBoundingClientRect();
    if (!b || x === Infinity) return 999;
    return x - (b.left + b.width / 2);
  });
  const target = useTransform(distance, [-150, 0, 150], [size, magnify ? size * 1.65 : size, size]);
  const s = useSpring(target, { stiffness: 380, damping: 28, mass: 0.2 });

  return (
    <motion.button
      ref={ref}
      aria-label={`Open ${label}`}
      onClick={() => {
        if (!running) setBounce((b) => b + 1);
        onClick();
      }}
      style={{ width: s }}
      className="group relative flex flex-col items-center justify-end"
    >
      <span className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 rounded-md bg-[rgba(30,30,32,.82)] px-2.5 py-1 text-[12px] whitespace-nowrap text-white opacity-0 shadow-lg backdrop-blur transition-opacity group-hover:opacity-100">
        {label}
      </span>
      <motion.span key={bounce} animate={bounce ? { y: [0, -18, 0, -8, 0] } : undefined} transition={{ duration: 0.8, ease: "easeOut" }} className="block">
        {children(s)}
      </motion.span>
      <span className={`mt-[3px] size-1 rounded-full bg-[var(--menubar-fg)] transition-opacity ${running ? "opacity-80" : "opacity-0"}`} />
    </motion.button>
  );
}

function ScaledIcon({ app, s }: { app: AppId; s: MotionValue<number> }) {
  return (
    <motion.span style={{ width: s, height: s }} className="block">
      <AppIconFill app={app} />
    </motion.span>
  );
}

/** App icon that fills its parent (so the Dock can animate the size). */
function AppIconFill({ app }: { app: AppId }) {
  return (
    <span className="block size-full [&>div]:!size-full [&>div]:!rounded-[22.5%] [&_svg]:!size-full">
      <AppIcon app={app} size={64} />
    </span>
  );
}

export function Dock({ hidden }: { hidden?: boolean }) {
  const mouseX = useMotionValue(Infinity);
  const windows = useOS((s) => s.windows);
  const dockSize = useSettings((s) => s.dockSize);
  const magnify = useSettings((s) => s.magnify);
  const os = useOS.getState();

  function launch(app: AppId) {
    const mine = windows.filter((w) => w.app === app).sort((a, b) => b.z - a.z);
    if (mine.length) os.focus(mine[0].id);
    else os.open(app);
  }

  const minimized: Win[] = windows.filter((w) => w.minimized);
  const runningApps = new Set(windows.map((w) => w.app));

  return (
    <motion.div
      initial={{ y: 120 }}
      animate={{ y: hidden ? 120 : 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
      className="pointer-events-none fixed inset-x-0 bottom-1.5 z-[800] flex justify-center"
    >
      <div
        onMouseMove={(e) => mouseX.set(e.clientX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        role="toolbar"
        aria-label="Dock"
        className="glass pointer-events-auto flex items-end gap-[6px] rounded-[22px] border border-[var(--dock-line)] bg-[var(--dock)] px-2 pt-2 pb-1 shadow-[0_10px_40px_rgba(0,0,0,.25),inset_0_0_0_.5px_rgba(255,255,255,.2)]"
        style={{ height: dockSize + 18 }}
      >
        <DockItem mouseX={mouseX} size={dockSize} magnify={magnify} label="Launchpad" onClick={() => useLaunchpad.getState().setOpen(!useLaunchpad.getState().open)}>
          {(s) => (
            <motion.span style={{ width: s, height: s }} className="block drop-shadow-[0_2px_4px_rgba(0,0,0,.25)]">
              <LaunchpadGlyph />
            </motion.span>
          )}
        </DockItem>
        {dockApps.map((app) => (
          <DockItem key={app} mouseX={mouseX} size={dockSize} magnify={magnify} label={appMeta[app].title} running={runningApps.has(app)} onClick={() => launch(app)}>
            {(s) => <ScaledIcon app={app} s={s} />}
          </DockItem>
        ))}
        <div className="mx-1 w-px self-stretch bg-[var(--menubar-fg)] opacity-20" />
        <DockItem mouseX={mouseX} size={dockSize} magnify={magnify} label="System Settings" running={runningApps.has("settings")} onClick={() => launch("settings")}>
          {(s) => <ScaledIcon app="settings" s={s} />}
        </DockItem>
        {minimized.length > 0 && <div className="mx-1 w-px self-stretch bg-[var(--menubar-fg)] opacity-20" />}
        {minimized.map((w) => (
          <DockItem key={w.id} mouseX={mouseX} size={dockSize} magnify={magnify} label={w.title} onClick={() => os.focus(w.id)}>
            {(s) => (
              <motion.span style={{ width: s, height: s }} className="relative block overflow-hidden rounded-[22%] border border-white/40 bg-win shadow-md">
                <span className="absolute inset-x-0 top-0 h-[18%] bg-titlebar" />
                <span className="absolute inset-0 grid place-items-center">
                  <span className="block size-1/2">
                    <AppIconFill app={w.app} />
                  </span>
                </span>
              </motion.span>
            )}
          </DockItem>
        ))}
      </div>
    </motion.div>
  );
}
