"use client";

import { useEffect } from "react";
import { useOS, type Win } from "../store";
import { useTasks } from "./tasks";
import { closeSheet, useSheet } from "./sheets";

/**
 * Keeps the phone's navigation stack and the browser history in step, so the
 * Android back button, the browser back gesture and the in-app back button all
 * do the same thing: pop one screen (or, from an app's first screen, go home).
 *
 * Every screen on the stack owns one history entry, tagged with its depth.
 */

const KEY = "gilangDepth";

/** Screens of the phone's navigation stack, the app's first screen first. */
export function visibleStack(windows: Win[]) {
  return windows.filter((w) => !w.minimized).sort((a, b) => a.z - b.z);
}

type PopAnimator = (id: string) => Promise<void>;

/** Depth the browser history currently mirrors. */
let histDepth = 0;
/** Last stack depth seen by the store subscription. */
let lastDepth = 0;
/** True while a popstate is being applied to the store. */
let applying = false;
/** Popstates we caused ourselves with history.go(). */
let ignorePops = 0;
let animatePop: PopAnimator = async () => {};

/** The app stack registers how a screen slides away before it is closed. */
export function setPopAnimator(fn: PopAnimator | null) {
  animatePop = fn ?? (async () => {});
}

function writeDepth(depth: number, mode: "push" | "replace") {
  const state = { ...(window.history.state ?? {}), [KEY]: depth };
  if (mode === "push") window.history.pushState(state, "", window.location.href);
  else window.history.replaceState(state, "", window.location.href);
}

function apply(fn: () => void) {
  applying = true;
  try {
    fn();
  } finally {
    applying = false;
    lastDepth = visibleStack(useOS.getState().windows).length;
  }
}

/**
 * Back one screen: the same path as the browser and Android back button. Except from the
 * Browser app: pages visited in its frame sit on top of our own history entries, so going
 * back there would turn back a page. Its screen is closed first and the history follows.
 */
export function navBack() {
  const open = visibleStack(useOS.getState().windows);
  if (open.at(-1)?.app === "browser") {
    void popDirectly(open);
    return;
  }
  if (histDepth > 0) {
    window.history.back();
    return;
  }
  const top = visibleStack(useOS.getState().windows).at(-1);
  if (top) useOS.getState().minimize(top.id);
}

async function popDirectly(stack: Win[]) {
  const top = stack[stack.length - 1];
  if (stack.length > 1) await animatePop(top.id);
  apply(() => {
    if (stack.length > 1) useOS.getState().close(top.id);
    else useOS.getState().minimize(top.id);
  });
  reconcile();
}

/**
 * Leave the app for the home screen. The app keeps its screens for later.
 * Home is shown at once; the history entries are unwound afterwards.
 */
export function navHome() {
  apply(() => useOS.getState().minimizeAll());
  reconcile();
}

/**
 * Bring the history in line with the stack: one entry per screen. While one of
 * our own history.go() calls is still on its way, wait for it to land first, or
 * a pushState made meanwhile would be undone by the traversal.
 */
function reconcile() {
  if (ignorePops > 0) return;
  const depth = visibleStack(useOS.getState().windows).length;
  if (depth > histDepth) {
    for (let d = histDepth + 1; d <= depth; d++) writeDepth(d, "push");
    histDepth = depth;
  } else if (depth < histDepth) {
    ignorePops++;
    window.history.go(depth - histDepth);
    histDepth = depth;
    awaitPop();
  }
}

let popTimer: number | undefined;

/**
 * Pages visited in the Browser app's frame add history entries of their own. Going back over
 * those doesn't fire popstate, so if nothing has landed after a while, look where we are and
 * carry on from there (one step closer each time).
 */
function awaitPop() {
  window.clearTimeout(popTimer);
  popTimer = window.setTimeout(() => {
    if (ignorePops === 0) return;
    ignorePops = 0;
    histDepth = Number(window.history.state?.[KEY] ?? 0);
    reconcile();
  }, 350);
}

async function onPopState(e: PopStateEvent) {
  const entry = Number(e.state?.[KEY] ?? 0);
  if (ignorePops > 0) {
    // One of our own traversals has landed.
    ignorePops--;
    histDepth = entry;
    reconcile();
    return;
  }
  if (useSheet.getState().sheet) {
    // Back puts away Search, Notification Centre or Control Centre first.
    closeSheet();
    histDepth = entry;
    reconcile();
    return;
  }
  if (useTasks.getState().switcher) {
    // Back closes the app switcher and leaves the app as it was.
    useTasks.getState().setSwitcher(false);
    histDepth = entry;
    reconcile();
    return;
  }
  const stack = visibleStack(useOS.getState().windows);

  if (entry >= stack.length) {
    // Forward button, or an entry left over from before a reload: there is no screen to bring back.
    histDepth = stack.length;
    writeDepth(stack.length, "replace");
    return;
  }

  histDepth = entry;
  const top = stack[stack.length - 1];
  if (stack.length - 1 > 0) await animatePop(top.id);
  apply(() => {
    for (let i = stack.length - 1; i >= entry; i--) {
      if (i === 0) useOS.getState().minimize(stack[i].id);
      else useOS.getState().close(stack[i].id);
    }
  });
  // Something may have opened while the screen slid away.
  reconcile();
}

/** Screens opened or closed by the app itself (not by back): mirror them in history. */
function sync(depth: number) {
  if (depth === lastDepth) return;
  lastDepth = depth;
  if (!applying) reconcile();
}

export function useStackHistory() {
  useEffect(() => {
    histDepth = 0;
    lastDepth = visibleStack(useOS.getState().windows).length;
    ignorePops = 0;
    writeDepth(0, "replace");
    reconcile();
    const unsubscribe = useOS.subscribe((s) => sync(visibleStack(s.windows).length));
    window.addEventListener("popstate", onPopState);
    return () => {
      unsubscribe();
      window.removeEventListener("popstate", onPopState);
    };
  }, []);
}
