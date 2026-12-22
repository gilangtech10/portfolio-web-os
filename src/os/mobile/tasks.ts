"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { useOS, type Win } from "../store";
import { visibleStack } from "./history";

/**
 * Apps the visitor has left for the home screen, each with the screens it had
 * open (app first), so it resumes where it was, the way a phone does.
 * The app on screen is not a task here: it is the visible stack.
 */
export interface Task {
  screens: string[];
  at: number;
}

interface TaskState {
  tasks: Task[];
  switcher: boolean;
  setSwitcher: (open: boolean) => void;
}

export const useTasks = create<TaskState>()((set) => ({
  tasks: [],
  switcher: false,
  setSwitcher: (switcher) => set({ switcher }),
}));

/* ───────────────────────── Launching ───────────────────────── */

/** The element an app was last launched from, so it can open out of it. */
let lastLaunch: { id: string; el: Element; at: number } | null = null;

/** The element the app `id` was launched from just now, if it was. */
export function launchOrigin(id: string) {
  return lastLaunch && lastLaunch.id === id && Date.now() - lastLaunch.at < 800 ? lastLaunch.el : null;
}

/** Note that the app `id` is about to open out of `el` (an icon). */
export function markLaunch(id: string, el: Element | null) {
  if (el) lastLaunch = { id, el, at: Date.now() };
}

/** Bring back a task's screens in order, so the last one is on top. */
function resume(ids: string[]) {
  const os = useOS.getState();
  for (const id of ids) os.focus(id);
}

/**
 * Open from the home screen: resume the app if it was left open, otherwise
 * run `open` to start it. `el` is what was tapped, to open out of.
 */
export function launch(id: string, el: Element | null, open: () => void) {
  markLaunch(id, el);
  const task = useTasks.getState().tasks.find((t) => t.screens[0] === id);
  if (task) resume(task.screens);
  else open();
}

/** From the app switcher: leave the current app and resume another. */
export function switchTo(ids: string[]) {
  useOS.getState().minimizeAll();
  resume(ids);
}

let slide: { dir: 1 | -1; at: number } | null = null;

/** Apps are changing places sideways right now: 1 to the right, -1 to the left, otherwise 0. */
export const sliding = () => (slide && Date.now() - slide.at < 600 ? slide.dir : 0);

/**
 * Swiped along the bar at the bottom: to the right for the app used before this one, to the left for the one at
 * the other end, so the open apps go round. False when this is the only one.
 */
export function switchBeside(dir: 1 | -1) {
  const { tasks } = useTasks.getState();
  const next = dir === 1 ? tasks[0] : tasks.at(-1);
  if (!next) return false;
  const left = visibleStack(useOS.getState().windows)[0]?.id;
  slide = { dir, at: Date.now() };
  switchTo(next.screens);
  // The app just left comes after all the others, or the next swipe would only go back to it.
  if (dir === 1) useTasks.setState((s) => ({ tasks: [...s.tasks.filter((t) => t.screens[0] !== left), ...s.tasks.filter((t) => t.screens[0] === left)] }));
  return true;
}

/** Swiped away in the app switcher. */
export function quit(ids: string[]) {
  const os = useOS.getState();
  for (const id of ids) os.close(id);
}

/* ───────────────────────── Tracking ───────────────────────── */

let prev: Win[] = [];

function track(windows: Win[]) {
  const stack = visibleStack(windows);
  const exists = new Set(windows.map((w) => w.id));
  const onScreen = new Set(stack.map((w) => w.id));
  const before = useTasks.getState().tasks;

  // Closed windows leave their task; screens back on screen are no longer parked.
  let tasks = before
    .map((t) => ({ ...t, screens: t.screens.filter((id) => exists.has(id) && !onScreen.has(id)) }))
    .filter((t) => t.screens.length > 0);

  // The app on screen was just left for home: park it with its screens.
  if (stack.length === 0 && prev.length > 0) {
    const screens = prev.map((w) => w.id).filter((id) => exists.has(id));
    if (screens.length) tasks = [{ screens, at: Date.now() }, ...tasks.filter((t) => t.screens[0] !== screens[0])];
  }
  prev = stack;

  const same = tasks.length === before.length && tasks.every((t, i) => t.at === before[i].at && t.screens.join() === before[i].screens.join());
  if (!same) useTasks.setState({ tasks });
  if (useTasks.getState().switcher && tasks.length === 0 && stack.length === 0) useTasks.setState({ switcher: false });
}

export function useTaskTracking() {
  useEffect(() => {
    prev = visibleStack(useOS.getState().windows);
    return useOS.subscribe((s) => track(s.windows));
  }, []);
}
