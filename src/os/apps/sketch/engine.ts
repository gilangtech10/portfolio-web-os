/* Sketch — geometry, hit-testing, rough.js drawables and PNG export. */

import rough from "roughjs";
import type { Drawable, Options } from "roughjs/bin/core";
import { color, NOTE_COLORS, NOTE_INK, type El, type LineEl, type NoteEl, type ShapeEl, type TextEl } from "./model";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export type Pt = { x: number; y: number };

export const LINE_H = 1.2;
export const NOTE_PAD = 14;
const STROKE_W = { 1: 1.4, 2: 2.4, 4: 4.2 } as const;

/* ───────────────────────── Text ───────────────────────── */

let measureCtx: CanvasRenderingContext2D | null = null;
function ctx2d() {
  if (!measureCtx) measureCtx = document.createElement("canvas").getContext("2d");
  return measureCtx!;
}

export const fontString = (size: number, family: string, weight = 500) => `${weight} ${size}px ${family}`;

export function textWidth(line: string, size: number, family: string) {
  const c = ctx2d();
  c.font = fontString(size, family);
  return c.measureText(line).width;
}

/** Split on newlines, then wrap words greedily to `maxW`. */
export function wrap(text: string, maxW: number, size: number, family: string) {
  const out: string[] = [];
  for (const para of text.split("\n")) {
    const words = para.split(" ");
    let line = "";
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (line && textWidth(next, size, family) > maxW) {
        out.push(line);
        line = w;
      } else line = next;
    }
    out.push(line);
  }
  return out;
}

export function textBox(el: TextEl, family: string): Box {
  const lines = el.text.split("\n");
  const w = Math.max(el.fontSize * 0.6, ...lines.map((l) => textWidth(l, el.fontSize, family)));
  return { x: el.x, y: el.y, w, h: lines.length * el.fontSize * LINE_H };
}

/* ───────────────────────── Geometry ───────────────────────── */

export function bounds(el: El, family: string): Box {
  switch (el.type) {
    case "rect":
    case "ellipse":
    case "note":
      return { x: el.x, y: el.y, w: el.w, h: el.h };
    case "line":
    case "arrow":
      return { x: Math.min(el.x1, el.x2), y: Math.min(el.y1, el.y2), w: Math.abs(el.x2 - el.x1), h: Math.abs(el.y2 - el.y1) };
    case "pen": {
      const xs = el.points.map((p) => p[0]);
      const ys = el.points.map((p) => p[1]);
      const x = Math.min(...xs);
      const y = Math.min(...ys);
      return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
    }
    case "text":
      return textBox(el, family);
  }
}

export function unionBox(boxes: Box[]): Box | null {
  if (!boxes.length) return null;
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  return { x, y, w: Math.max(...boxes.map((b) => b.x + b.w)) - x, h: Math.max(...boxes.map((b) => b.y + b.h)) - y };
}

function distToSegment(p: Pt, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.y - ay) * dy) / len)) : 0;
  return Math.hypot(p.x - (ax + t * dx), p.y - (ay + t * dy));
}

export function hit(el: El, p: Pt, tol: number, family: string) {
  switch (el.type) {
    case "line":
    case "arrow":
      return distToSegment(p, el.x1, el.y1, el.x2, el.y2) <= tol + STROKE_W[el.width];
    case "pen":
      for (let i = 0; i < el.points.length - 1; i++) {
        const [ax, ay] = el.points[i];
        const [bx, by] = el.points[i + 1];
        if (distToSegment(p, ax, ay, bx, by) <= tol + STROKE_W[el.width]) return true;
      }
      return el.points.length === 1 && Math.hypot(p.x - el.points[0][0], p.y - el.points[0][1]) <= tol + 3;
    case "ellipse": {
      const rx = el.w / 2 + tol;
      const ry = el.h / 2 + tol;
      const nx = (p.x - (el.x + el.w / 2)) / rx;
      const ny = (p.y - (el.y + el.h / 2)) / ry;
      return nx * nx + ny * ny <= 1;
    }
    default: {
      const b = bounds(el, family);
      return p.x >= b.x - tol && p.x <= b.x + b.w + tol && p.y >= b.y - tol && p.y <= b.y + b.h + tol;
    }
  }
}

export function translate(el: El, dx: number, dy: number): El {
  switch (el.type) {
    case "line":
    case "arrow":
      return { ...el, x1: el.x1 + dx, y1: el.y1 + dy, x2: el.x2 + dx, y2: el.y2 + dy };
    case "pen":
      return { ...el, points: el.points.map(([x, y]) => [x + dx, y + dy] as [number, number]) };
    default:
      return { ...el, x: el.x + dx, y: el.y + dy };
  }
}

export type Handle = "nw" | "ne" | "sw" | "se" | "p1" | "p2";

export function handlesOf(el: El, family: string): { id: Handle; x: number; y: number }[] {
  if (el.type === "line" || el.type === "arrow")
    return [
      { id: "p1", x: el.x1, y: el.y1 },
      { id: "p2", x: el.x2, y: el.y2 },
    ];
  if (el.type === "rect" || el.type === "ellipse" || el.type === "note") {
    const b = bounds(el, family);
    return [
      { id: "nw", x: b.x, y: b.y },
      { id: "ne", x: b.x + b.w, y: b.y },
      { id: "sw", x: b.x, y: b.y + b.h },
      { id: "se", x: b.x + b.w, y: b.y + b.h },
    ];
  }
  return [];
}

export function resize(el: El, handle: Handle, p: Pt, keepRatio: boolean): El {
  if (el.type === "line" || el.type === "arrow") return handle === "p1" ? { ...el, x1: p.x, y1: p.y } : { ...el, x2: p.x, y2: p.y };
  if (el.type !== "rect" && el.type !== "ellipse" && el.type !== "note") return el;
  const fx = handle.includes("w") ? el.x + el.w : el.x;
  const fy = handle.includes("n") ? el.y + el.h : el.y;
  let w = p.x - fx;
  let h = p.y - fy;
  if (keepRatio) {
    const s = Math.max(Math.abs(w) / el.w, Math.abs(h) / el.h);
    w = Math.sign(w || 1) * el.w * s;
    h = Math.sign(h || 1) * el.h * s;
  }
  const min = el.type === "note" ? 80 : 8;
  const nw = Math.max(min, Math.abs(w));
  const nh = Math.max(min, Math.abs(h));
  return { ...el, x: w < 0 ? fx - nw : fx, y: h < 0 ? fy - nh : fy, w: nw, h: nh };
}

/** Box spanned by a drag from `a` to `b`; `square` keeps it 1:1 (Shift). */
export function dragBox(a: Pt, b: Pt, square: boolean): Box {
  let w = b.x - a.x;
  let h = b.y - a.y;
  if (square) {
    const s = Math.max(Math.abs(w), Math.abs(h));
    w = Math.sign(w || 1) * s;
    h = Math.sign(h || 1) * s;
  }
  return { x: w < 0 ? a.x + w : a.x, y: h < 0 ? a.y + h : a.y, w: Math.abs(w), h: Math.abs(h) };
}

/** Snap a line end to 15° steps (Shift). */
export function snapAngle(a: Pt, b: Pt): Pt {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const step = Math.PI / 12;
  const ang = Math.round(Math.atan2(b.y - a.y, b.x - a.x) / step) * step;
  return { x: a.x + Math.cos(ang) * len, y: a.y + Math.sin(ang) * len };
}

/** Drop points closer than `min` to the previous one. */
export function simplify(points: [number, number][], min = 1.5) {
  const out: [number, number][] = [];
  for (const p of points) {
    const last = out[out.length - 1];
    if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) >= min) out.push(p);
  }
  return out;
}

/* ───────────────────────── Drawing ───────────────────────── */

const generator = rough.generator();

function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

function baseOptions(el: ShapeEl | LineEl, dark: boolean, sketchy: boolean): Options {
  return {
    seed: el.seed,
    roughness: sketchy ? 1.15 : 0,
    bowing: sketchy ? 1 : 0,
    disableMultiStroke: !sketchy,
    disableMultiStrokeFill: !sketchy,
    preserveVertices: !sketchy,
    stroke: color(el.stroke, dark),
    strokeWidth: STROKE_W[el.width],
    strokeLineDash: el.dashed ? [10, 9] : undefined,
  };
}

/** rough.js drawables for shapes and lines (pen, text and notes are drawn directly). */
export function drawables(el: El, dark: boolean, sketchy: boolean): Drawable[] {
  if (el.type === "rect" || el.type === "ellipse") {
    const c = color(el.stroke, dark);
    const o: Options = {
      ...baseOptions(el, dark, sketchy),
      fill: el.fill === "none" ? undefined : hexA(c, el.fill === "solid" ? (dark ? 0.28 : 0.2) : dark ? 0.6 : 0.5),
      fillStyle: el.fill === "solid" ? "solid" : "hachure",
      hachureGap: 7,
      fillWeight: 1.3,
    };
    return [el.type === "rect" ? generator.rectangle(el.x, el.y, el.w, el.h, o) : generator.ellipse(el.x + el.w / 2, el.y + el.h / 2, el.w, el.h, o)];
  }
  if (el.type === "line" || el.type === "arrow") {
    const o = baseOptions(el, dark, sketchy);
    const out = [generator.line(el.x1, el.y1, el.x2, el.y2, o)];
    if (el.type === "arrow") {
      const a = Math.atan2(el.y2 - el.y1, el.x2 - el.x1);
      const L = 10 + STROKE_W[el.width] * 2.2;
      out.push(
        generator.linearPath(
          [
            [el.x2 - L * Math.cos(a - 0.45), el.y2 - L * Math.sin(a - 0.45)],
            [el.x2, el.y2],
            [el.x2 - L * Math.cos(a + 0.45), el.y2 - L * Math.sin(a + 0.45)],
          ],
          { ...o, strokeLineDash: undefined },
        ),
      );
    }
    return out;
  }
  return [];
}

export const toPaths = (d: Drawable) => generator.toPaths(d);

export const penWidth = (w: 1 | 2 | 4) => STROKE_W[w] * 1.25;

/** Smooth SVG path through freehand points (quadratic curves through midpoints). */
export function penPath(points: [number, number][]) {
  if (!points.length) return "";
  if (points.length === 1) return `M${points[0][0]} ${points[0][1]}l0.01 0`;
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += ` Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
  }
  const last = points[points.length - 1];
  return `${d} L${last[0]} ${last[1]}`;
}

/** Lines and their baselines for a centred label inside a shape. */
export function labelLayout(el: ShapeEl, family: string) {
  const lines = wrap(el.label, Math.max(20, el.w - 16), el.fontSize, family);
  const lh = el.fontSize * LINE_H;
  const top = el.y + el.h / 2 - (lines.length * lh) / 2;
  return lines.map((t, i) => ({ t, x: el.x + el.w / 2, y: top + i * lh + el.fontSize * 0.92 }));
}

export function noteLayout(el: NoteEl, family: string) {
  const lines = wrap(el.text, el.w - NOTE_PAD * 2, el.fontSize, family);
  const lh = el.fontSize * LINE_H;
  return lines.map((t, i) => ({ t, x: el.x + NOTE_PAD, y: el.y + NOTE_PAD + i * lh + el.fontSize * 0.92 }));
}

export function textLayout(el: TextEl) {
  const lh = el.fontSize * LINE_H;
  return el.text.split("\n").map((t, i) => ({ t, x: el.x, y: el.y + i * lh + el.fontSize * 0.92 }));
}

/* ───────────────────────── PNG export ───────────────────────── */

export async function exportPng(elements: El[], opts: { dark: boolean; sketchy: boolean; family: string; filename?: string }) {
  const { dark, sketchy, family } = opts;
  await document.fonts.load(fontString(24, family)).catch(() => undefined);
  const box = unionBox(elements.map((e) => bounds(e, family)));
  if (!box) return false;
  const pad = 48;
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil((box.w + pad * 2) * scale);
  canvas.height = Math.ceil((box.h + pad * 2) * scale);
  const c = canvas.getContext("2d")!;
  c.scale(scale, scale);
  c.fillStyle = dark ? "#1c1c1e" : "#fbfbfa";
  c.fillRect(0, 0, box.w + pad * 2, box.h + pad * 2);
  c.translate(pad - box.x, pad - box.y);
  const rc = rough.canvas(canvas);

  const drawLines = (rows: { t: string; x: number; y: number }[], size: number, fill: string, align: CanvasTextAlign, weight = 500) => {
    c.font = fontString(size, family, weight);
    c.fillStyle = fill;
    c.textAlign = align;
    c.textBaseline = "alphabetic";
    rows.forEach((r) => c.fillText(r.t, r.x, r.y));
  };

  for (const el of elements) {
    c.save();
    c.globalAlpha = el.opacity;
    if (el.type === "rect" || el.type === "ellipse") {
      drawables(el, dark, sketchy).forEach((d) => rc.draw(d));
      drawLines(labelLayout(el, family), el.fontSize, color(el.stroke, dark), "center");
    } else if (el.type === "line" || el.type === "arrow") {
      drawables(el, dark, sketchy).forEach((d) => rc.draw(d));
    } else if (el.type === "pen") {
      c.strokeStyle = color(el.stroke, dark);
      c.lineWidth = penWidth(el.width);
      c.lineCap = "round";
      c.lineJoin = "round";
      c.stroke(new Path2D(penPath(el.points)));
    } else if (el.type === "text") {
      drawLines(textLayout(el), el.fontSize, color(el.stroke, dark), "left");
    } else if (el.type === "note") {
      c.shadowColor = "rgba(0,0,0,.18)";
      c.shadowBlur = 16;
      c.shadowOffsetY = 6;
      c.fillStyle = NOTE_COLORS[el.color];
      c.beginPath();
      c.roundRect(el.x, el.y, el.w, el.h, 4);
      c.fill();
      c.shadowColor = "transparent";
      drawLines(noteLayout(el, family), el.fontSize, NOTE_INK, "left");
    }
    c.restore();
  }

  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = opts.filename ?? "sketch.png";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
