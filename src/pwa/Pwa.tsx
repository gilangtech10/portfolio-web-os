"use client";

import { useEffect } from "react";
import { isInstalled, isIOS, useInstall, type InstallPrompt } from "./install";

/** Registers the service worker and keeps the browser's install prompt for later. Renders nothing. */
export function Pwa() {
  useEffect(() => {
    // Not for our own pages shown inside the Browser app.
    if (window.top !== window) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      useInstall.setState({ prompt: e as InstallPrompt });
    };
    const onInstalled = () => useInstall.setState({ prompt: null, manual: false });
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    if (isIOS() && !isInstalled()) useInstall.setState({ manual: true });

    let timer: ReturnType<typeof setTimeout> | undefined;
    if ("serviceWorker" in navigator) {
      if (process.env.NODE_ENV === "production") {
        // It saves the whole site for offline use, so let the page itself finish first.
        const register = () => {
          timer = setTimeout(() => void navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {}), 4000);
        };
        if (document.readyState === "complete") register();
        else window.addEventListener("load", register, { once: true });
      } else {
        // A worker left over from a production build on this address would serve old files in development.
        navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => r.unregister()));
        if ("caches" in window) caches.keys().then((keys) => keys.filter((k) => k.startsWith("gilangos-")).forEach((k) => caches.delete(k)));
      }
    }
    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);
  return null;
}
