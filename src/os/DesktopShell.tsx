"use client";

import { AnimatePresence } from "motion/react";
import { useOS, useSettings } from "./store";
import { useMediaQuery } from "./hooks";
import { MenuBar } from "./MenuBar";
import { Dock } from "./Dock";
import { DesktopIcons } from "./Desktop";
import { Widgets } from "./Widgets";
import { Window } from "./Window";
import { AppContent, windowToolbar } from "./AppContent";
import { Spotlight } from "./Spotlight";
import { Notifications } from "./Notifications";
import { Launchpad } from "./Launchpad";

function WindowLayer() {
  const windows = useOS((s) => s.windows);
  return (
    <AnimatePresence>
      {windows.map((w) => (
        <Window key={w.id} win={w} toolbar={windowToolbar(w)}>
          <AppContent win={w} />
        </Window>
      ))}
    </AnimatePresence>
  );
}

/** Everything on a wide screen. Its own chunk, so phones don't download it (and MobileHome the other way round). */
export function DesktopShell({ booting }: { booting: boolean }) {
  const showWidgets = useSettings((s) => s.showWidgets);
  const roomForWidgets = useMediaQuery("(min-width: 1180px)");
  return (
    <>
      <DesktopIcons />
      {showWidgets && roomForWidgets && <Widgets />}
      <WindowLayer />
      <MenuBar />
      <Dock hidden={booting} />
      <Launchpad />
      <Spotlight />
      <Notifications />
    </>
  );
}
