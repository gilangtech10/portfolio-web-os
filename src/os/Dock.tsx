"use client";

import { motion, useAnimate } from "motion/react";
import { useRef, type ReactNode } from "react";
import { appMeta, dockApps, type AppId } from "./meta";
import { useOS, useSettings, type Win } from "./store";
import { AppIcon } from "./icons";
import { LaunchpadGlyph, useLaunchpad } from "./Launchpad";
import { MAGNIFY, useMagnify } from "./useMagnify";

/** One slot in the Dock. Its size is fixed; useMagnify moves the slot and scales the icon with transforms. */
function DockItem({ size, label, running, onClick, children }: { size: number; label: string; running?: boolean; onClick: () => void; children: ReactNode }) {
  const [icon, animate] = useAnimate<HTMLSpanElement>();
  const full = size * MAGNIFY;

  return (
    <button
      data-dock-item
      aria-label={`Open ${label}`}
      onClick={() => {
        if (!running) animate(icon.current, { y: [0, -18, 0, -8, 0] }, { duration: 0.8, ease: "easeOut" });
        onClick();
      }}
      style={{ width: size, height: size + 7 }}
      className="group relative shrink-0 group-data-magnified/dock:will-change-transform"
    >
      <span data-dock-tip className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 rounded-md bg-[rgba(30,30,32,.92)] px-2.5 py-1 text-[12px] whitespace-nowrap text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        {label}
      </span>
      <span ref={icon} className="absolute inset-x-0 bottom-[7px] block">
        <span
          data-dock-icon
          className="absolute bottom-0 left-1/2 block origin-bottom group-data-magnified/dock:will-change-transform"
          style={{ width: full, height: full, marginLeft: -full / 2, transform: `scale(${1 / MAGNIFY})` }}
        >
          {children}
        </span>
      </span>
      <span className={`absolute bottom-0 left-1/2 -ml-0.5 size-1 rounded-full bg-[var(--menubar-fg)] transition-opacity ${running ? "opacity-80" : "opacity-0"}`} />
    </button>
  );
}

const Divider = () => <div data-dock-line className="relative mx-1 w-px self-stretch bg-[var(--menubar-fg)] opacity-20" />;

export function Dock({ hidden }: { hidden?: boolean }) {
  const row = useRef<HTMLDivElement>(null);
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
  useMagnify(row, { size: dockSize, enabled: magnify, count: minimized.length });

  return (
    <motion.div
      initial={{ y: 120 }}
      animate={{ y: hidden ? 120 : 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
      className="pointer-events-none fixed inset-x-0 bottom-1.5 z-[800] flex justify-center"
    >
      <div ref={row} role="toolbar" aria-label="Dock" className="group/dock pointer-events-auto relative flex items-end gap-[6px] border border-transparent px-2 pt-2 pb-1" style={{ height: dockSize + 18 }}>
        {/* The glass is separate from the icons, so it can widen without moving them. */}
        <div
          data-dock-plate
          className="glass absolute -inset-px rounded-[22px] border border-[var(--dock-line)] bg-[var(--dock)] shadow-[0_10px_40px_rgba(0,0,0,.25),inset_0_0_0_.5px_rgba(255,255,255,.2)]"
        />
        <DockItem size={dockSize} label="Launchpad" onClick={() => useLaunchpad.getState().setOpen(!useLaunchpad.getState().open)}>
          <span className="block size-full drop-shadow-[0_3px_6px_rgba(0,0,0,.25)]">
            <LaunchpadGlyph />
          </span>
        </DockItem>
        {dockApps.map((app) => (
          <DockItem key={app} size={dockSize} label={appMeta[app].title} running={runningApps.has(app)} onClick={() => launch(app)}>
            <AppIcon app={app} size={dockSize * MAGNIFY} />
          </DockItem>
        ))}
        <Divider />
        <DockItem size={dockSize} label="System Settings" running={runningApps.has("settings")} onClick={() => launch("settings")}>
          <AppIcon app="settings" size={dockSize * MAGNIFY} />
        </DockItem>
        {minimized.length > 0 && <Divider />}
        {minimized.map((w) => (
          <DockItem key={w.id} size={dockSize} label={w.title} onClick={() => os.focus(w.id)}>
            <span className="relative block size-full overflow-hidden rounded-[22%] border border-white/40 bg-win shadow-md">
              <span className="absolute inset-x-0 top-0 h-[18%] bg-titlebar" />
              <span className="absolute inset-0 grid place-items-center">
                <AppIcon app={w.app} size={(dockSize * MAGNIFY) / 2} />
              </span>
            </span>
          </DockItem>
        ))}
      </div>
    </motion.div>
  );
}
