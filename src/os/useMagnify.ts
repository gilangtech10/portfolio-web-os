import { animate, cancelFrame, frame, useMotionValue } from "motion/react";
import { useLayoutEffect, useRef, type RefObject } from "react";
import { prefersLessMotion } from "./hooks";

/** How large the icon under the pointer gets. Icons are laid out at this size and scaled down, so they stay sharp. */
export const MAGNIFY = 1.65;

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

/**
 * The Dock's magnification, done with transforms only. The row's layout never changes: it is measured
 * once, and each frame works out where everything goes from that. (Animating the width of every icon
 * made the browser lay out and repaint the whole Dock on each frame.)
 *
 * The point under the pointer stays where it is and its neighbours move outwards, so an icon never
 * slides away from the pointer.
 *
 * Inside `row`: [data-dock-item] holds a [data-dock-icon] and a [data-dock-tip]; [data-dock-line] only moves,
 * and [data-dock-plate] is the glass behind them.
 * `items` names the things in the row. When it changes, everything glides from its old place to the new one
 * while new icons grow in.
 */
export function useMagnify(row: RefObject<HTMLElement | null>, { size, enabled, items: names }: { size: number; enabled: boolean; items: string }) {
  /** 0 at rest, 1 fully magnified. */
  const amount = useMotionValue(0);
  const pointer = useRef(0);
  /** 1 when something has just been added or removed, 0 once the row has settled. */
  const unsettled = useMotionValue(0);
  /** The row as it was last drawn. Places are measured from its middle, which stays put. */
  const last = useRef<{ names: string; half: number; places: Map<HTMLElement, number> } | null>(null);
  const gliding = useRef(new Map<HTMLElement, number>());
  const glidingPlate = useRef(0);

  useLayoutEffect(() => {
    const el = row.current;
    if (!el) return;
    const reach = size * 2.9;
    const plate = el.querySelector<HTMLElement>("[data-dock-plate]");

    let left = 0;
    let width = 0;
    let items: { el: HTMLElement; icon: HTMLElement | null; tip: HTMLElement | null; x: number; w: number }[] = [];
    let lines: { el: HTMLElement; x: number }[] = [];
    /** How far each thing still has to glide from where it was, at unsettled = 1. */
    const behind = new Map<HTMLElement, number>();
    let plateBehind = 0;
    const isNew = new Set<HTMLElement>();
    const measure = () => {
      left = el.getBoundingClientRect().left + el.clientLeft;
      width = el.clientWidth;
      items = [...el.querySelectorAll<HTMLElement>("[data-dock-item]")].map((i) => ({ el: i, icon: i.querySelector("[data-dock-icon]"), tip: i.querySelector("[data-dock-tip]"), x: i.offsetLeft, w: i.offsetWidth }));
      lines = [...el.querySelectorAll<HTMLElement>("[data-dock-line]")].map((l) => ({ el: l, x: l.offsetLeft }));
    };

    const changed = () => {
      const before = last.current;
      const half = width / 2;
      const places = new Map([...items, ...lines].map((i) => [i.el, i.x - half]));
      if (before && before.names !== names && !prefersLessMotion()) {
        const k = unsettled.get();
        // Where something was drawn, if it was still gliding when the row changed again.
        const drawn = (el: HTMLElement) => before.places.get(el)! + (gliding.current.get(el) ?? 0) * k;
        for (const [el, at] of places) {
          if (before.places.has(el)) behind.set(el, drawn(el) - at);
          else isNew.add(el);
        }
        plateBehind = before.half + glidingPlate.current * k - half;
        unsettled.jump(1);
        animate(unsettled, 0, { type: "spring", stiffness: 260, damping: 30 });
      }
      gliding.current = behind;
      glidingPlate.current = plateBehind;
      last.current = { names, half, places };
    };

    const render = () => {
      const a = amount.get();
      const k = unsettled.get();
      const p = clamp(pointer.current - left, 0, width);
      /**
       * How far the point `at` moves. One smooth curve for the whole row rather than a sum over the
       * icons: past its reach the shift is constant, so the far icons and the glass hold still while
       * the pointer travels along the Dock.
       */
      const shift = (at: number) => {
        const d = clamp(at - p, -reach, reach);
        return (a * (MAGNIFY - 1) * (d + (reach / Math.PI) * Math.sin((Math.PI * d) / reach))) / 2;
      };

      for (const { el: item, icon, tip, x, w } of items) {
        const l = shift(x);
        const r = shift(x + w);
        item.style.transform = `translateX(${(l + r) / 2 + (behind.get(item) ?? 0) * k}px)`;
        const grown = isNew.has(item) ? clamp(1 - k, 0, 1) : 1;
        if (icon) icon.style.transform = `scale(${(grown * (w + r - l)) / (w * MAGNIFY)})`;
        if (tip) tip.style.transform = `translate(-50%, ${l - r}px)`;
      }
      for (const line of lines) line.el.style.transform = `translateX(${shift(line.x) + (behind.get(line.el) ?? 0) * k}px)`;
      if (plate) {
        // One pixel outside the row's padding, over its border.
        plate.style.left = `${shift(0) - 1 - plateBehind * k}px`;
        plate.style.right = `${-shift(width) - 1 - plateBehind * k}px`;
      }
      // Own layers only while moving: at rest the icons are drawn at their exact size.
      el.toggleAttribute("data-moving", a > 0 || k !== 0);
      el.toggleAttribute("data-magnified", a > 0);
    };
    const schedule = () => frame.render(render);

    let over = false;
    const to = (v: number) => animate(amount, v, { type: "spring", stiffness: 420, damping: 36, mass: 0.7 });
    const move = (e: PointerEvent) => {
      if (!enabled || e.pointerType === "touch") return;
      if (!over) {
        over = true;
        measure();
        to(1);
      }
      pointer.current = e.clientX;
      schedule();
    };
    const leave = () => {
      over = false;
      to(0);
    };

    measure();
    changed();
    render();
    if (!enabled) amount.jump(0);
    const stops = [amount.on("change", schedule), unsettled.on("change", schedule)];
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      stops.forEach((stop) => stop());
      cancelFrame(render);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [row, size, enabled, names, amount, unsettled]);
}
