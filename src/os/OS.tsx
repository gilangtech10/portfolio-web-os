"use client";

import { AnimatePresence, MotionConfig } from "motion/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { appMeta, defaultTitles, launcherApps, type AppId } from "./meta";
import { useOS, useSettings } from "./store";
import { useMediaQuery } from "./hooks";
import { BootScreen } from "./BootScreen";
import { catchLinks } from "./apps/browser/store";
import { secretFrom } from "./apps/crypto/link";
import { relabelStarters } from "./mobile/notices";
import { Welcome, greet, showWelcome } from "./Welcome";
import { resolveLang, setLang, t } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

const DesktopShell = dynamic(() => import("./DesktopShell").then((m) => m.DesktopShell), { ssr: false });
const MobileHome = dynamic(() => import("./MobileHome").then((m) => m.MobileHome), { ssr: false });

/** "/?app=messages" goes straight to an app: the shortcuts of the installed app use it, and it can be shared. "compose" starts a message. */
function openAsked() {
  const app = new URLSearchParams(window.location.search).get("app");
  if (!app) return false;
  // A locked message can come along after the #, which stays in the browser. See secretLink.
  const secret = secretFrom(window.location.hash);
  // Once: not again when the page is reloaded.
  window.history.replaceState(window.history.state, "", "/");
  const os = useOS.getState();
  if (app === "compose") os.open("mail", "compose:");
  else if (app === "crypto" && secret) os.open("crypto", `secret:${secret}`);
  else if (launcherApps.includes(app as AppId)) os.open(app as AppId);
  else return false;
  return true;
}

export function OS() {
  const [mounted, setMounted] = useState(false);
  const bootNonce = useOS((s) => s.bootNonce);
  const introStart = useOS((s) => s.introStart);
  // The intro is showing until it has finished for the current boot nonce ("Replay intro" bumps the nonce).
  const [bootedNonce, setBootedNonce] = useState<number | null>(null);
  const booting = bootedNonce !== bootNonce;
  const theme = useSettings((s) => s.theme);
  const accent = useSettings((s) => s.accent);
  const wallpaper = useSettings((s) => s.wallpaper);
  const reduceMotion = useSettings((s) => s.reduceMotion);
  const reduceTransparency = useSettings((s) => s.reduceTransparency);
  const systemDark = useMediaQuery("(prefers-color-scheme: dark)");
  const isMobile = useMediaQuery("(max-width: 767px)");
  const language = useSettings((s) => s.language);
  // The desktop or phone remounts when this changes, so every string is read again in the new language.
  // The lock screen re-renders instead (it reads the language itself), so its intro does not start over.
  const lang = useLang();

  // Load persisted settings once on the client (keeps the server render deterministic).
  useEffect(() => {
    Promise.resolve(useSettings.persist.rehydrate()).then(() => {
      const s = useSettings.getState();
      setLang(resolveLang(s.language));
      const opened = openAsked();
      if (opened || !s.introEveryVisit) {
        setBootedNonce(useOS.getState().bootNonce);
        // Whoever asked for one app gets that app.
        if (!opened) greet(900);
      }
      setMounted(true);
    });
  }, []);

  useEffect(() => {
    // Until the settings are here, firstPaintScript has set the theme.
    if (!mounted) return;
    const root = document.documentElement;
    root.dataset.theme = theme === "auto" ? (systemDark ? "dark" : "light") : theme;
    root.style.setProperty("--accent", accent);
    root.style.setProperty("--accent-ink", accent === "#e5a800" ? "#1d1d1f" : "#ffffff");
  }, [mounted, theme, systemDark, accent]);

  useEffect(() => {
    if (!mounted) return;
    setLang(resolveLang(language));
  }, [language, mounted]);

  useEffect(() => {
    document.documentElement.lang = lang;
    // Windows that kept their app's name are renamed; a project or a note keeps its own title.
    useOS.setState((s) => ({ windows: s.windows.map((w) => (defaultTitles(w.app).includes(w.title) ? { ...w, title: appMeta[w.app].title } : w)) }));
    relabelStarters();
  }, [lang]);

  // See [data-less-motion] and [data-less-transparency] in globals.css.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-less-motion", reduceMotion);
    document.documentElement.toggleAttribute("data-less-transparency", reduceTransparency);
  }, [reduceMotion, reduceTransparency]);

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

  // The desktop is up: fetch the apps in the background, so they open at once.
  useEffect(() => {
    if (booting) return;
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const load = () => void import("./AppContent").then((m) => m.preloadApps());
    if (!("requestIdleCallback" in window)) {
      const t = setTimeout(load, 1500);
      return () => clearTimeout(t);
    }
    const id = requestIdleCallback(load, { timeout: 4000 });
    return () => cancelIdleCallback(id);
  }, [booting]);

  useEffect(() => {
    const offline = () =>
      useOS.getState().notify({
        app: "system",
        title: t("You're offline", "Anda sedang offline"),
        body: t("The desktop and its apps keep working. Weather, web pages and sending mail need a connection.", "Desktop dan app-nya tetap berjalan. Cuaca, halaman web, dan pengiriman email memerlukan internet."),
      });
    window.addEventListener("offline", offline);
    return () => window.removeEventListener("offline", offline);
  }, []);

  const finishBoot = useCallback(() => {
    setBootedNonce(useOS.getState().bootNonce);
    // After the lock screen, the visitor knows their way around.
    if (useOS.getState().bootNonce === 0) setTimeout(showWelcome, 700);
  }, []);

  return (
    <div className="os-root" onClick={catchLinks}>
      <div className={`wp wp-${wallpaper} noise`} />
      {mounted &&
        (isMobile ? (
          <MotionConfig reducedMotion={reduceMotion ? "always" : "never"}>
            <MobileHome key={lang} />
          </MotionConfig>
        ) : (
          <DesktopShell key={lang} booting={booting} />
        ))}
      {/* Out here, so it stays as it is when picking a language builds the desktop anew. */}
      {mounted && <Welcome />}
      <AnimatePresence>{booting && <BootScreen key={bootNonce} active={mounted} first={bootNonce === 0} start={introStart} lock={bootNonce > 0} onDone={finishBoot} />}</AnimatePresence>
    </div>
  );
}
