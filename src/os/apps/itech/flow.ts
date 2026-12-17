/*
 * The iTECH phone app as a clickable prototype: each screen is a screenshot (see content/gallery.ts), and the
 * places a finger would tap lead to the next screen. Boxes are percentages of the screenshot: [x, y, w, h].
 */

export type ScreenId =
  | "app-home"
  | "app-category"
  | "app-flash-sale"
  | "app-variant"
  | "app-cart"
  | "app-shipping"
  | "app-orders"
  | "app-dealer"
  | "app-scan"
  | "app-warranty";

export interface Hotspot {
  box: [number, number, number, number];
  to: ScreenId;
}

/** The app's own tab bar, at the bottom of the screens that have one. */
const tabs = (here: ScreenId): Hotspot[] =>
  (
    [
      ["app-home", 0],
      ["app-category", 20],
      ["app-cart", 40],
      ["app-orders", 60],
      ["app-dealer", 80],
    ] as const
  )
    .filter(([id]) => id !== here)
    .map(([to, x]) => ({ box: [x, 93, 20, 7], to }));

const back = (to: ScreenId): Hotspot => ({ box: [0, 0, 11, 6.5], to });

export const FLOW: Record<ScreenId, Hotspot[]> = {
  "app-home": [...tabs("app-home"), { box: [0, 36, 100, 27], to: "app-category" }, { box: [2, 77, 96, 15.5], to: "app-flash-sale" }],
  "app-category": [...tabs("app-category"), { box: [33, 19, 66, 73], to: "app-flash-sale" }],
  "app-flash-sale": [back("app-home"), { box: [21, 92, 78, 7.5], to: "app-variant" }],
  "app-variant": [{ box: [84, 50.5, 12, 5.5], to: "app-flash-sale" }, { box: [2, 92, 96, 7.5], to: "app-cart" }],
  "app-cart": [...tabs("app-cart"), back("app-home"), { box: [59, 86, 40, 6.5], to: "app-shipping" }],
  "app-shipping": [back("app-cart"), { box: [87, 46, 12, 5], to: "app-cart" }, { box: [0, 55, 100, 45], to: "app-orders" }],
  "app-orders": [...tabs("app-orders"), back("app-home")],
  "app-dealer": [...tabs("app-dealer"), { box: [2, 47, 96, 10], to: "app-orders" }],
  "app-scan": [back("app-home"), { box: [6, 13, 88, 9], to: "app-warranty" }, { box: [6, 34, 88, 8], to: "app-warranty" }, { box: [3, 45, 94, 39], to: "app-warranty" }],
  "app-warranty": [back("app-scan"), { box: [86, 21, 11, 6], to: "app-scan" }, { box: [2, 65.5, 96, 7], to: "app-scan" }],
};

/** The tour's order: shopping first, then the warranty check. */
export const ORDER: ScreenId[] = ["app-home", "app-category", "app-flash-sale", "app-variant", "app-cart", "app-shipping", "app-orders", "app-dealer", "app-scan", "app-warranty"];

/** The screenshot's shape (720 × 1538 after the phone's status bar was cropped off). */
export const SCREEN_RATIO = 720 / 1538;
