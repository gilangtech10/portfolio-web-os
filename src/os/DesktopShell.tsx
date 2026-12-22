"use client";

import { AnimatePresence, MotionConfig } from "motion/react";
import { useEffect, useMemo } from "react";
import { useOS, useSettings } from "./store";
import { useMediaQuery, useViewport } from "./hooks";
import { MenuBar } from "./MenuBar";
import { Dock } from "./Dock";
import { DesktopIcons } from "./Desktop";
import { Widgets } from "./Widgets";
import { Window } from "./Window";
import { Alert } from "./Alert";
import { Welcome } from "./Welcome";
import { DisplayFilter } from "./Display";
import { useNoticeHistory } from "./mobile/notices";
import { TilePreview, tileKey, useRetile } from "./tiling";
import { AppContent, windowToolbar } from "./AppContent";
import { Spotlight } from "./Spotlight";
import { Notifications } from "./Notifications";
import { Launchpad } from "./Launchpad";
import { QuickLook } from "./finder/QuickLook";
import { watchDock } from "./genie";
import { WIDGETS_MIN_W } from "./widgetLayout";
import { desktopSpots, missionSpots } from "./spread";

function WindowLayer() {
  const windows = useOS((s) => s.windows);
  const spread = useOS((s) => s.spread);
  const { vw, vh } = useViewport();
  const spots = useMemo(() => (spread ? (spread === "mission" ? missionSpots : desktopSpots)(windows, vw, vh) : null), [spread, windows, vw, vh]);

  useEffect(watchDock, []);
  useRetile();
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (tileKey(e)) return;
      const os = useOS.getState();
      if (e.ctrlKey && e.key === "ArrowUp") {
        e.preventDefault();
        os.setSpread(os.spread ? null : "mission");
      } else if (e.key === "Escape" && os.spread) os.setSpread(null);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  return (
    <>
      <TilePreview />
      <AnimatePresence>
        {windows.map((w) => (
          <Window key={w.id} win={w} toolbar={windowToolbar(w)} spot={spots?.[w.id]} pickable={!!spread}>
            <AppContent win={w} />
          </Window>
        ))}
      </AnimatePresence>
    </>
  );
}

/** Everything on a wide screen. Its own chunk, so phones don't download it (and MobileHome the other way round). */
export function DesktopShell({ booting }: { booting: boolean }) {
  const showWidgets = useSettings((s) => s.showWidgets);
  const reduceMotion = useSettings((s) => s.reduceMotion);
  useNoticeHistory();
  const roomForWidgets = useMediaQuery(`(min-width: ${WIDGETS_MIN_W}px)`);
  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
      <DesktopIcons />
      {showWidgets && roomForWidgets && <Widgets />}
      <WindowLayer />
      <QuickLook />
      <MenuBar />
      <Dock hidden={booting} />
      <Launchpad />
      <Spotlight />
      <Notifications />
      <Alert />
      <Welcome />
      <DisplayFilter />
    </MotionConfig>
  );
}
