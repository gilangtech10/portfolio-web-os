import { MENUBAR_H, dockSpace, fills, type Win } from "./store";

/** How far a window moves from its place, and how much it shrinks. */
export interface Spot {
  x: number;
  y: number;
  scale: number;
}

const GAP = 36;
/** How much of a window stays in view at the side of the screen while the desktop is shown. */
const PEEK = 8;

const homeOf = (w: Win, vw: number, vh: number) => (fills(w) ? { x: 0, y: MENUBAR_H, w: vw, h: vh - MENUBAR_H - dockSpace() + 6 } : w);

/** Mission Control: every window side by side, as large as fits, roughly where it was. */
export function missionSpots(windows: Win[], vw: number, vh: number): Record<string, Spot> {
  const homes = windows.filter((w) => !w.minimized).map((w) => ({ id: w.id, ...pick(homeOf(w, vw, vh)) }));
  if (!homes.length) return {};
  const area = { x: 48, y: MENUBAR_H + 36, w: vw - 96, h: vh - MENUBAR_H - dockSpace() - 64 };
  const byHeight = [...homes].sort((a, b) => a.y + a.h / 2 - (b.y + b.h / 2));

  let best: { scale: number; rows: (typeof homes)[] } | null = null;
  for (let n = 1; n <= homes.length; n++) {
    const rows = Array.from({ length: n }, (_, i) => byHeight.slice(Math.round((i * homes.length) / n), Math.round(((i + 1) * homes.length) / n)).sort((a, b) => a.x + a.w / 2 - (b.x + b.w / 2)));
    const across = Math.min(...rows.map((r) => (area.w - GAP * (r.length - 1)) / r.reduce((sum, w) => sum + w.w, 0)));
    const down = (area.h - GAP * (n - 1)) / rows.reduce((sum, r) => sum + Math.max(...r.map((w) => w.h)), 0);
    const scale = Math.min(across, down, 0.85);
    if (!best || scale > best.scale) best = { scale, rows };
  }

  const { scale, rows } = best!;
  const heights = rows.map((r) => Math.max(...r.map((w) => w.h)) * scale);
  let y = area.y + (area.h - heights.reduce((a, b) => a + b, 0) - GAP * (rows.length - 1)) / 2;
  const spots: Record<string, Spot> = {};
  rows.forEach((row, i) => {
    let x = area.x + (area.w - row.reduce((sum, w) => sum + w.w * scale, 0) - GAP * (row.length - 1)) / 2;
    for (const w of row) {
      spots[w.id] = { x: x + (w.w * scale) / 2 - (w.x + w.w / 2), y: y + heights[i] / 2 - (w.y + w.h / 2), scale };
      x += w.w * scale + GAP;
    }
    y += heights[i] + GAP;
  });
  return spots;
}

/** Show Desktop: every window slides off the nearest side. */
export function desktopSpots(windows: Win[], vw: number, vh: number): Record<string, Spot> {
  return Object.fromEntries(
    windows
      .filter((w) => !w.minimized)
      .map((w) => {
        const r = homeOf(w, vw, vh);
        const left = r.x + r.w / 2 < vw / 2;
        return [w.id, { x: left ? PEEK - r.x - r.w : vw - PEEK - r.x, y: 0, scale: 1 }];
      }),
  );
}

function pick({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return { x, y, w, h };
}
