import { animate, cancelFrame, frame, useMotionValue } from "motion/react";
import { useLayoutEffect, useRef, type RefObject } from "react";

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
 * `count` is the number of things in the row: measure again when it changes.
 */
export function useMagnify(row: RefObject<HTMLElement | null>, { size, enabled, count }: { size: number; enabled: boolean; count: number }) {
  /** 0 at rest, 1 fully magnified. */
  const amount = useMotionValue(0);
  const pointer = useRef(0);

  useLayoutEffect(() => {
    const el = row.current;
    if (!el) return;
    const reach = size * 2.9;
    const plate = el.querySelector<HTMLElement>("[data-dock-plate]");

    let left = 0;
    let width = 0;
    let items: { el: HTMLElement; icon: HTMLElement | null; tip: HTMLElement | null; x: number; w: number }[] = [];
    let lines: { el: HTMLElement; x: number }[] = [];
    const measure = () => {
      left = el.getBoundingClientRect().left + el.clientLeft;
      width = el.clientWidth;
      items = [...el.querySelectorAll<HTMLElement>("[data-dock-item]")].map((i) => ({ el: i, icon: i.querySelector("[data-dock-icon]"), tip: i.querySelector("[data-dock-tip]"), x: i.offsetLeft, w: i.offsetWidth }));
      lines = [...el.querySelectorAll<HTMLElement>("[data-dock-line]")].map((l) => ({ el: l, x: l.offsetLeft }));
    };

    const render = () => {
      const a = amount.get();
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
        item.style.transform = `translateX(${(l + r) / 2}px)`;
        if (icon) icon.style.transform = `scale(${(w + r - l) / (w * MAGNIFY)})`;
        if (tip) tip.style.transform = `translate(-50%, ${l - r}px)`;
      }
      for (const line of lines) line.el.style.transform = `translateX(${shift(line.x)}px)`;
      if (plate) {
        // One pixel outside the row's padding, over its border.
        plate.style.left = `${shift(0) - 1}px`;
        plate.style.right = `${-shift(width) - 1}px`;
      }
      // Own layers only while moving: at rest the icons are drawn at their exact size.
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
    render();
    if (!enabled) amount.jump(0);
    const stop = amount.on("change", schedule);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      stop();
      cancelFrame(render);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [row, size, enabled, count, amount]);
}
