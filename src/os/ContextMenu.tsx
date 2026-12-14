"use client";

import { useEffect } from "react";
import { dockSpace } from "./store";
import { useViewport } from "./hooks";
import { Drop, confirmPick } from "./ui";

export type MenuItem = { label: string; onClick: () => void; disabled?: boolean } | "sep";

/** The menu behind a right click, at the pointer but always fully in view. */
export function ContextMenu({ at, items, onClose }: { at: { x: number; y: number } | null; items: MenuItem[]; onClose: () => void }) {
  const { vw, vh } = useViewport();
  const open = !!at;

  useEffect(() => {
    if (!open) return;
    window.addEventListener("pointerdown", onClose);
    window.addEventListener("keydown", onClose);
    return () => {
      window.removeEventListener("pointerdown", onClose);
      window.removeEventListener("keydown", onClose);
    };
  }, [open, onClose]);

  const height = 12 + items.reduce((sum, m) => sum + (m === "sep" ? 9 : 26), 0);
  return (
    <Drop show={open} className="absolute top-0 left-0 z-[700]">
      {at && (
        <div
          className="glass panel absolute w-max min-w-56 p-1.5 text-[13px] text-fg"
          style={{ left: Math.min(at.x, vw - 260), top: Math.min(at.y, vh - dockSpace() - height) }}
          onPointerDown={(e) => e.stopPropagation()}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          role="menu"
        >
          {items.map((m, i) =>
            m === "sep" ? (
              <div key={i} className="mx-2 my-1 h-px bg-line" />
            ) : (
              <button
                key={i}
                role="menuitem"
                disabled={m.disabled}
                // Enter would also count as "any key closes the menu", before the click it makes.
                onKeyDown={(e) => e.key !== "Escape" && e.stopPropagation()}
                onClick={(e) =>
                  confirmPick(e.currentTarget, () => {
                    onClose();
                    m.onClick();
                  })
                }
                className="block w-full rounded-lg px-3 py-[3px] text-left enabled:hover:bg-accent enabled:hover:text-accent-ink disabled:text-faint"
              >
                {m.label}
              </button>
            ),
          )}
        </div>
      )}
    </Drop>
  );
}
