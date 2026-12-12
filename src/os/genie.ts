import { prefersLessMotion } from "./hooks";
import { MAGNIFY } from "./useMagnify";
import { useOS, useSettings } from "./store";

/**
 * Minimising a window into its slot in the Dock and back, like macOS.
 *
 * Genie: the window is copied into horizontal strips, and each frame bends every strip to the outline
 * of a funnel that runs from the window to the slot. Only transforms change, so once the strips are
 * drawn the browser just moves them around.
 * Scale: the window itself shrinks into the slot. A window with a web page in it (the Browser app)
 * also flies as itself, since a page in a frame can't be copied; it gets the funnel in a single strip.
 *
 * As on a Mac, holding Shift plays it in slow motion.
 */

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** One strip: the part of the window from `top` to `bottom`, as fractions of its height. */
interface Strip {
  el: HTMLElement;
  h: number;
  top: number;
  bottom: number;
}

interface Flight {
  /** 0: the window is in its place. 1: it is in the Dock. */
  p: number;
  effect: "genie" | "scale";
  home: Rect;
  slot: Rect;
  strips: Strip[];
  shadow: HTMLElement | null;
  /** The animation frame it is waiting for. */
  frame: number;
  /** Takes the strips away again. */
  clear: () => void;
}

const SECONDS = { genie: 0.56, scale: 0.36 };
const SLOW_MOTION = 8;
const STRIPS = 16;
/** A window that flies in one piece would look bent out of shape if its top were much wider than its bottom. */
const MAX_TAPER = 1.8;
/** One frame at 60 per second, in ms. */
const STEP = 1000 / 60;
/** Above the Dock, below the menu bar. */
const Z = "810";

const flights = new Map<string, Flight>();
/** Where a window's slot was just before it left the Dock. */
const leftFrom = new Map<string, Rect>();
/** What to do when a window lands in the Dock. */
const docked = new Map<string, () => void>();
let slow = false;

const clamp = (v: number, min = 0, max = 1) => Math.min(Math.max(v, min), max);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
/** 0 until `from`, 1 after `to`, eased in between. */
const ramp = (p: number, from: number, to: number) => smooth(clamp((p - from) / (to - from)));

export const windowElement = (id: string) => document.querySelector<HTMLElement>(`[data-window="${CSS.escape(id)}"]`);
const tileElement = (id: string) => document.querySelector<HTMLElement>(`[data-dock-window="${CSS.escape(id)}"]`);

/** Takes a window off the screen, or puts it back. [data-away] (globals.css) keeps what is in it from lingering. */
export function setAway(el: HTMLElement, away: boolean) {
  el.toggleAttribute("data-away", away);
  el.style.visibility = away ? "hidden" : "";
}

/* ───────────────────────── Pictures of a window ─────────────────────────
 * Twenty-odd full copies of a window take far too long to lay out. So its layout is read once, and a copy
 * of part of the window holds only what shows there, each thing pinned to the place it was measured at.
 */

interface Part {
  el: Element;
  /** Pins a copy to its place. */
  css: string;
  /** The stretch of the window it can be seen in. */
  top: number;
  bottom: number;
  /** null: copied whole (text, drawings, anything turned or scaled). */
  parts: Part[] | null;
}

/** Shadows and the like reach outside an element's own box. */
const BLEED = 24;
const HIDDEN: Pick<Part, "css" | "parts"> = { css: "display:none", parts: [] };

const turned = (s: CSSStyleDeclaration) => s.transform !== "none" || s.translate !== "none" || s.scale !== "none" || s.rotate !== "none";
const blockLevel = (s: CSSStyleDeclaration) => !/^(inline|contents|table-|ruby)/.test(s.display);

/** Reads the layout of a window. The result is good until the window changes. */
export function measureWindow(root: HTMLElement) {
  const box = root.getBoundingClientRect();
  // The window may still be growing into place.
  const zoom = box.width / root.offsetWidth || 1;

  /** A drawing keeps its own arrangement; shapes that don't show are left out. */
  const shapes = (el: Element): Part[] =>
    [...el.children].map((k): Part => {
      const r = k.getBoundingClientRect();
      const solid = k instanceof SVGGraphicsElement && !(k instanceof SVGDefsElement) && r.width + r.height > 0;
      const at = solid ? { top: (r.top - box.top) / zoom - BLEED, bottom: (r.bottom - box.top) / zoom + BLEED } : { top: -Infinity, bottom: Infinity };
      return { el: k, css: "", ...at, parts: solid && k instanceof SVGGElement && k.children.length ? shapes(k) : null };
    });

  const read = (el: Element, style: CSSStyleDeclaration, rect: DOMRect, from: { x: number; y: number }, clip: { top: number; bottom: number }): Part => {
    const top = (rect.top - box.top) / zoom;
    const bottom = top + rect.height / zoom;
    // Lengths inside an app are multiplied by the text size (CSS zoom).
    const px = zoom * (el.currentCSSZoom ?? 1);
    const css = `position:absolute;inset:auto;left:${(rect.left - from.x) / px}px;top:${(rect.top - from.y) / px}px;width:${rect.width / px}px;height:${rect.height / px}px;min-width:0;min-height:0;max-width:none;max-height:none;margin:0;box-sizing:border-box`;

    if (el instanceof SVGSVGElement && rect.height > 80) return { el, css, top: top - BLEED, bottom: bottom + BLEED, parts: shapes(el) };

    const kids = [...el.children] as HTMLElement[];
    const styles = kids.map((k) => getComputedStyle(k));
    const whole =
      !(el instanceof HTMLElement) ||
      !kids.length ||
      [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.nodeValue?.trim()) ||
      styles.some((s) => s.display !== "none" && (!blockLevel(s) || turned(s)));
    if (whole) return { el, css, top: top - BLEED, bottom: bottom + BLEED, parts: null };

    const clips = style.overflowY !== "visible";
    const view = clips ? { top: Math.max(clip.top, top), bottom: Math.min(clip.bottom, bottom) } : clip;
    const origin = { x: rect.left + el.clientLeft * px, y: rect.top + el.clientTop * px };
    const parts = kids.map((k, i): Part => {
      const r = k.getBoundingClientRect();
      const t = (r.top - box.top) / zoom;
      const gone = styles[i].display === "none" || styles[i].visibility === "hidden";
      const away = t > view.bottom + BLEED || t + r.height / zoom < view.top - BLEED;
      if (gone || away) return { el: k, ...HIDDEN, top: Infinity, bottom: -Infinity };
      return read(k, styles[i], r, origin, view);
    });
    return {
      el,
      // What is in it no longer needs arranging.
      css: `${css};display:block;padding:0${clips ? ";overflow:hidden" : ""}`,
      top: Math.min(top - BLEED, ...(clips ? [] : parts.map((p) => p.top))),
      bottom: Math.max(bottom + BLEED, ...(clips ? [] : parts.map((p) => p.bottom))),
      parts,
    };
  };
  // A window in the Dock is hidden, and everything in it reads as hidden too.
  const { visibility } = root.style;
  root.style.visibility = "visible";
  const part = read(root, getComputedStyle(root), box, { x: box.left, y: box.top }, { top: 0, bottom: root.offsetHeight });
  root.style.visibility = visibility;
  return part;
}

/** Text typed into a field, and how far it is scrolled, aren't part of a copied element. */
function copyWhole(el: Element) {
  const copy = el.cloneNode(true) as HTMLElement;
  const fix = (from: Element, to: Element) => {
    if (from instanceof HTMLTextAreaElement) to.textContent = from.value;
    else if (from instanceof HTMLInputElement) {
      to.setAttribute("value", from.value);
      // Two radio buttons with one name would switch each other off.
      to.removeAttribute("name");
      to.removeAttribute("autofocus");
    } else if (from instanceof HTMLImageElement) {
      to.setAttribute("decoding", "sync");
      to.setAttribute("loading", "eager");
    } else if (from instanceof HTMLIFrameElement) {
      // A page in a frame can't be copied, and must not be loaded again.
      for (const name of ["src", "srcdoc"]) to.removeAttribute(name);
      (to as HTMLElement).style.background = "#fff";
    }
    if (from.scrollTop || from.scrollLeft) (to as HTMLElement).dataset.scrolled = `${from.scrollLeft},${from.scrollTop}`;
  };
  fix(el, copy);
  const copies = copy.querySelectorAll("*");
  el.querySelectorAll("*").forEach((from, i) => fix(from, copies[i]));
  return copy;
}

/** A copy of the window from `top` to `bottom`: to look at, not to use. Call `settleCopies` once it is in the document. */
export function copyWindow(window: Part, top: number, bottom: number) {
  const copy = (part: Part): HTMLElement => {
    const shown = part.top < bottom && part.bottom > top;
    const to = part.parts || !shown ? (part.el.cloneNode(false) as HTMLElement) : copyWhole(part.el);
    // Hidden things stay in the list, or :last-child and friends would mean something else.
    to.style.cssText += `;${shown ? part.css : HIDDEN.css}`;
    if (shown) part.parts?.forEach((p) => to.append(copy(p)));
    return to;
  };
  const to = copy(window);
  for (const name of ["data-window", "role", "aria-label"]) to.removeAttribute(name);
  to.classList.add("window-copy");
  Object.assign(to.style, { left: "0", top: `${-top}px`, transform: "none", opacity: "1", visibility: "visible", boxShadow: "none", zIndex: "auto", willChange: "" });
  return to;
}

export function settleCopies(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>("[data-scrolled]").forEach((el) => {
    const [x, y] = el.dataset.scrolled!.split(",").map(Number);
    el.scrollLeft = x;
    el.scrollTop = y;
  });
}

/* ───────────────────────── The shape ───────────────────────── */

/** Where the window's edge at height `v` (0 top, 1 bottom) is at moment `p`. */
function edge({ effect, home, slot }: Flight, p: number, v: number) {
  if (effect === "scale") {
    const t = smooth(p);
    return { y: mix(home.y, slot.y, t) + v * mix(home.h, slot.h, t), left: mix(home.x, slot.x, t), width: mix(home.w, slot.w, t) };
  }
  // The bottom is drawn into the Dock first; the top holds on, then slides down the funnel after it.
  const top = mix(home.y, slot.y, ramp(p, 0.22, 1));
  const bottom = mix(home.y + home.h, slot.y + slot.h, ramp(p, 0, 0.62));
  const y = mix(top, bottom, v);
  const down = clamp((y - home.y) / Math.max(slot.y - home.y, 40));
  // The last part only matters for a window that hangs below the Dock's edge: it has to fit the slot too.
  const narrow = Math.max(smooth(down) * ramp(p, 0, 0.42), ramp(p, 0.65, 1));
  return { y, left: mix(home.x, slot.x, narrow), width: mix(home.w, slot.w, narrow) };
}

function draw(flight: Flight) {
  const { p, home } = flight;
  for (const s of flight.strips) {
    const a = edge(flight, p, s.top);
    const b = edge(flight, p, s.bottom);
    if (flight.strips.length === 1 && a.width > b.width * MAX_TAPER) {
      const width = a.width / MAX_TAPER;
      b.left += (b.width - width) / 2;
      b.width = width;
    }
    // The transform that turns a w × h box into the trapezoid between the two edges.
    const far = a.width / b.width;
    const g = (far - 1) / s.h;
    const m = [a.width / home.w, 0, 0, 0, (b.left * far - a.left) / s.h, (b.y * far - a.y) / s.h, 0, g, 0, 0, 1, 0, a.left, a.y, 0, 1];
    s.el.style.transform = `matrix3d(${m.map((n) => +n.toFixed(7)).join(",")})`;
  }
  if (flight.shadow) flight.shadow.style.opacity = String(1 - clamp(p / 0.12));
}

/* ───────────────────────── Flying ───────────────────────── */

/** The slot of a minimised window, where it will be once the Dock has finished making room. */
function slotRect(tile: HTMLElement): Rect | null {
  const item = tile.closest<HTMLElement>("[data-dock-item]");
  const icon = tile.closest<HTMLElement>("[data-dock-icon]");
  const row = item?.parentElement;
  if (!item || !icon || !row) return null;
  const r = row.getBoundingClientRect();
  return {
    x: r.left + row.clientLeft + item.offsetLeft + tile.offsetLeft / MAGNIFY,
    y: r.top + row.clientTop + item.offsetTop + tile.offsetTop / MAGNIFY,
    w: tile.offsetWidth / MAGNIFY,
    h: tile.offsetHeight / MAGNIFY,
  };
}

function takeOff(id: string, el: HTMLElement, p: number, slot: Rect): Flight {
  const home = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
  const effect = useSettings.getState().minimizeEffect;
  const flight: Flight = { p, effect, home, slot, strips: [], shadow: null, frame: 0, clear: () => {} };

  if (effect === "scale" || el.querySelector("iframe")) {
    const { transform, transformOrigin, left, top, zIndex } = el.style;
    setAway(el, false);
    Object.assign(el.style, { transformOrigin: "0 0", left: "0", top: "0", transition: "none", zIndex: Z, willChange: "transform" });
    flight.strips = [{ el, h: home.h, top: 0, bottom: 1 }];
    flight.clear = () => {
      const z = el.style.zIndex === Z ? zIndex : el.style.zIndex;
      Object.assign(el.style, { transform, transformOrigin, left, top, zIndex: z, willChange: "" });
      // Its position jumps back from 0, 0: don't let the window's own transition animate that.
      void el.offsetWidth;
      el.style.transition = "";
    };
  } else {
    const layer = document.createElement("div");
    layer.inert = true;
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = `position:fixed;inset:0;z-index:${Z};overflow:hidden;pointer-events:none`;

    const shadow = document.createElement("div");
    shadow.style.cssText = `position:absolute;left:${home.x}px;top:${home.y}px;width:${home.w}px;height:${home.h}px;border-radius:12px;box-shadow:var(--shadow-win);will-change:opacity`;
    layer.append(shadow);
    flight.shadow = shadow;

    const layout = measureWindow(el);
    const strips = document.createDocumentFragment();
    for (let i = 0; i < STRIPS; i++) {
      const from = Math.round((home.h * i) / STRIPS);
      // Reaches a little under the next strip, so no seam shows between them.
      const to = Math.min(home.h, Math.round((home.h * (i + 1)) / STRIPS) + 2);
      const strip = document.createElement("div");
      strip.style.cssText = `position:absolute;left:0;top:0;width:${home.w}px;height:${to - from}px;overflow:hidden;contain:strict;transform-origin:0 0;will-change:transform`;
      strip.append(copyWindow(layout, from, to));
      strips.append(strip);
      flight.strips.push({ el: strip, h: to - from, top: from / home.h, bottom: to / home.h });
    }
    layer.append(strips);
    (el.closest(".os-root") ?? document.body).append(layer);
    settleCopies(layer);
    setAway(el, true);
    flight.clear = () => layer.remove();
  }

  flights.set(id, flight);
  draw(flight);
  return flight;
}

function fly(flight: Flight, to: 0 | 1, isNew: boolean, done: () => void) {
  cancelAnimationFrame(flight.frame);
  const step = STEP / (SECONDS[flight.effect] * 1000 * (slow ? SLOW_MOTION : 1));
  let last = 0;
  const tick = (now: number) => {
    // A frame that comes late makes the flight take longer. It never skips ahead.
    const late = last ? Math.min((now - last) / STEP, 2) : 1;
    last = now;
    flight.p = to ? Math.min(flight.p + step * late, 1) : Math.max(flight.p - step * late, 0);
    draw(flight);
    if (flight.p === to) done();
    else flight.frame = requestAnimationFrame(tick);
  };
  // Strips get a frame to be drawn in first, so that work isn't taken out of the animation.
  flight.frame = requestAnimationFrame(isNew ? () => (flight.frame = requestAnimationFrame(tick)) : tick);
}

function land(id: string, flight: Flight) {
  flights.delete(id);
  flight.clear();
}

/** Call once the Dock has a slot for the window. */
export function flyToDock(id: string, el: HTMLElement) {
  const tile = tileElement(id);
  const slot = tile && slotRect(tile);
  if (!slot || prefersLessMotion()) {
    setAway(el, true);
    return;
  }
  const known = flights.get(id);
  const flight = known ?? takeOff(id, el, 0, slot);
  flight.slot = slot;
  tile.style.opacity = "0";

  const showTile = () => {
    setAway(el, true);
    docked.get(id)?.();
    docked.delete(id);
    const now = tileElement(id);
    if (now) now.style.opacity = "";
  };
  fly(flight, 1, !known, () => {
    if (flight.strips[0].el === el) {
      land(id, flight);
      showTile();
      return;
    }
    // The strips stay on top until the picture under them has been drawn.
    showTile();
    flight.frame = requestAnimationFrame(() => (flight.frame = requestAnimationFrame(() => land(id, flight))));
  });
}

/** Call once the window's slot has left the Dock. */
export function flyBack(id: string, el: HTMLElement) {
  const known = flights.get(id);
  const slot = leftFrom.get(id);
  leftFrom.delete(id);
  if (!known && (!slot || prefersLessMotion())) {
    setAway(el, false);
    return;
  }
  const flight = known ?? takeOff(id, el, 1, slot!);
  fly(flight, 0, !known, () => {
    land(id, flight);
    setAway(el, false);
  });
}

/** Runs `then` when the window has arrived in the Dock: now, if it is there already. Returns a way to call it off. */
export function whenDocked(id: string, then: () => void) {
  if (!flights.has(id)) then();
  else docked.set(id, then);
  return () => void docked.delete(id);
}

/** The window is gone: drop whatever is still in the air. */
export function cancelFlight(id: string) {
  const flight = flights.get(id);
  if (!flight) return;
  cancelAnimationFrame(flight.frame);
  land(id, flight);
}

/** Notes what the animations need to know before the screen changes: the Shift key, and slots about to close. */
export function watchDock() {
  const key = (e: PointerEvent | KeyboardEvent) => (slow = e.shiftKey);
  window.addEventListener("pointerdown", key, true);
  window.addEventListener("keydown", key, true);
  const stop = useOS.subscribe((now, before) => {
    if (now.windows === before.windows) return;
    for (const w of before.windows) {
      if (!w.minimized || now.windows.find((n) => n.id === w.id)?.minimized !== false) continue;
      const r = tileElement(w.id)?.getBoundingClientRect();
      if (r) leftFrom.set(w.id, { x: r.left, y: r.top, w: r.width, h: r.height });
    }
  });
  return () => {
    stop();
    window.removeEventListener("pointerdown", key, true);
    window.removeEventListener("keydown", key, true);
  };
}
