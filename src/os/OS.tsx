"use client";

import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { profile } from "@/content/profile";
import { useOS, useSettings } from "./store";
import { useMediaQuery } from "./hooks";
import { BootScreen } from "./BootScreen";
import { MenuBar } from "./MenuBar";
import { Dock } from "./Dock";
import { DesktopIcons } from "./Desktop";
import { Widgets } from "./Widgets";
import { Window } from "./Window";
import { AppContent, windowToolbar } from "./AppContent";
import { Spotlight } from "./Spotlight";
import { Notifications } from "./Notifications";
import { MobileHome } from "./MobileHome";
import { Launchpad } from "./Launchpad";
import { catchLinks } from "./apps/browser/store";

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

const INTRO_KEY = "gilang-intro-seen";

export function OS() {
  const [mounted, setMounted] = useState(false);
  const bootNonce = useOS((s) => s.bootNonce);
  // The intro is showing until it has finished for the current boot nonce ("Replay intro" bumps the nonce).
  const [bootedNonce, setBootedNonce] = useState<number | null>(null);
  const booting = bootedNonce !== bootNonce;
  const theme = useSettings((s) => s.theme);
  const accent = useSettings((s) => s.accent);
  const wallpaper = useSettings((s) => s.wallpaper);
  const showWidgets = useSettings((s) => s.showWidgets);
  const systemDark = useMediaQuery("(prefers-color-scheme: dark)");
  const isMobile = useMediaQuery("(max-width: 767px)");
  const roomForWidgets = useMediaQuery("(min-width: 1180px)");

  // Load persisted settings once on the client (keeps the server render deterministic).
  useEffect(() => {
    Promise.resolve(useSettings.persist.rehydrate()).then(() => {
      const s = useSettings.getState();
      if (!s.introEveryVisit && sessionStorage.getItem(INTRO_KEY)) setBootedNonce(useOS.getState().bootNonce);
      setMounted(true);
    });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme === "auto" ? (systemDark ? "dark" : "light") : theme;
    root.style.setProperty("--accent", accent);
    root.style.setProperty("--accent-ink", accent === "#e5a800" ? "#1d1d1f" : "#ffffff");
  }, [theme, systemDark, accent]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const os = useOS.getState();
        os.setSpotlight(!os.spotlightOpen);
      } else if (e.key === "Escape" && useOS.getState().spotlightOpen) {
        useOS.getState().setSpotlight(false);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  // Frames swallow pointer events, so while something is held down (a window being dragged or
  // resized, a swipe) they let them through. See [data-pressing] in globals.css.
  useEffect(() => {
    const root = document.documentElement;
    const down = () => root.setAttribute("data-pressing", "");
    const up = () => root.removeAttribute("data-pressing");
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", up, true);
    return () => {
      up();
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", up, true);
    };
  }, []);

  const finishBoot = useCallback(() => {
    setBootedNonce(useOS.getState().bootNonce);
    const first = !sessionStorage.getItem(INTRO_KEY);
    sessionStorage.setItem(INTRO_KEY, "1");
    if (first) {
      setTimeout(() => {
        useOS.getState().notify({
          app: "mail",
          title: `${profile.name}`,
          body: window.matchMedia("(max-width: 767px)").matches
            ? "Thanks for stopping by 👋 Swipe up from the bottom to go home, press and hold an icon for shortcuts, pull down to search. Tap to say hi."
            : "Thanks for stopping by 👋 Double-click anything on the desktop, or press ⌘K / Ctrl K to search. Click to say hi.",
          action: { app: "mail", payload: "compose:Hello from your portfolio" },
        });
      }, 6000);
    }
  }, []);

  return (
    <div className="os-root" onClick={catchLinks}>
      <div className={`wp wp-${wallpaper} noise`} />
      {mounted &&
        (isMobile ? (
          <MobileHome />
        ) : (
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
        ))}
      <AnimatePresence>{booting && <BootScreen key={bootNonce} active={mounted} onDone={finishBoot} />}</AnimatePresence>
    </div>
  );
}
