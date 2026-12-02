"use client";

import { create } from "zustand";

/**
 * Tiny store that lets the window title bar (always loaded) drive the Sketch app
 * (lazy-loaded) without importing rough.js into the main bundle.
 */
interface SketchBridge {
  canUndo: boolean;
  canRedo: boolean;
  hasContent: boolean;
  actions: { undo: () => void; redo: () => void; clear: () => void; exportPng: () => void } | null;
  set: (patch: Partial<Omit<SketchBridge, "set">>) => void;
}

export const useSketchBridge = create<SketchBridge>()((set) => ({
  canUndo: false,
  canRedo: false,
  hasContent: false,
  actions: null,
  set: (patch) => set(patch),
}));
