import { Caveat } from "next/font/google";

/** Handwriting face for Sketch text. Not preloaded: it only downloads once Sketch is opened. */
export const caveat = Caveat({ subsets: ["latin"], weight: ["500", "700"], preload: false, display: "swap" });
