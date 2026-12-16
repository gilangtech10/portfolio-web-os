import { t as tr } from "@/lib/i18n";
/* Sketch — data model, palette, persistence and the example board. */

export type Tool = "select" | "hand" | "pen" | "rect" | "ellipse" | "arrow" | "line" | "text" | "note" | "eraser";
export type ColorKey = "ink" | "red" | "blue" | "green" | "orange" | "purple";
export type NoteColor = "yellow" | "pink" | "blue" | "green";
export type FillKind = "none" | "hachure" | "solid";
export type Width = 1 | 2 | 4;

interface Base {
  id: string;
  /** Fixed per element so hand-drawn strokes don't wobble on every render. */
  seed: number;
  /** 0.2 – 1 */
  opacity: number;
}
export interface ShapeEl extends Base {
  type: "rect" | "ellipse";
  x: number;
  y: number;
  w: number;
  h: number;
  stroke: ColorKey;
  fill: FillKind;
  width: Width;
  dashed: boolean;
  label: string;
  fontSize: number;
}
export interface LineEl extends Base {
  type: "line" | "arrow";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: ColorKey;
  width: Width;
  dashed: boolean;
}
export interface PenEl extends Base {
  type: "pen";
  points: [number, number][];
  stroke: ColorKey;
  width: Width;
}
export interface TextEl extends Base {
  type: "text";
  x: number;
  y: number;
  text: string;
  stroke: ColorKey;
  fontSize: number;
}
export interface NoteEl extends Base {
  type: "note";
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  color: NoteColor;
  fontSize: number;
}
export type El = ShapeEl | LineEl | PenEl | TextEl | NoteEl;

/** Style applied to new elements and edited through the side panel. */
export interface Style {
  stroke: ColorKey;
  fill: FillKind;
  width: Width;
  dashed: boolean;
  opacity: number;
  fontSize: number;
  note: NoteColor;
}

export const DEFAULT_STYLE: Style = { stroke: "ink", fill: "none", width: 2, dashed: false, opacity: 1, fontSize: 26, note: "yellow" };

export const COLORS: Record<ColorKey, { light: string; dark: string; label: string }> = {
  ink: { light: "#1d1d1f", dark: "#f2f2f7", get label() { return tr("Ink", "Tinta"); } },
  red: { light: "#e5372c", dark: "#ff6961", get label() { return tr("Red", "Merah"); } },
  blue: { light: "#0a6fdc", dark: "#4da3ff", get label() { return tr("Blue", "Biru"); } },
  green: { light: "#1f9d48", dark: "#4cd964", get label() { return tr("Green", "Hijau"); } },
  orange: { light: "#e8820c", dark: "#ffb340", get label() { return tr("Orange", "Oranye"); } },
  purple: { light: "#9b3fd6", dark: "#d18cff", get label() { return tr("Purple", "Ungu"); } },
};

export const NOTE_COLORS: Record<NoteColor, string> = { yellow: "#ffe680", pink: "#ffc6d9", blue: "#c4e2ff", green: "#c9f0c4" };
export const NOTE_INK = "#3d3200";

export const FONT_SIZES = [
  { label: "S", value: 20 },
  { label: "M", value: 26 },
  { label: "L", value: 36 },
];

export const color = (key: ColorKey, dark: boolean) => COLORS[key][dark ? "dark" : "light"];

export const uid = () => Math.random().toString(36).slice(2, 10);
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

/** Apply the side-panel style to an element, touching only the fields that element has. */
export function applyStyle(el: El, s: Partial<Style>): El {
  const next = { ...el } as El & Record<string, unknown>;
  if (s.opacity !== undefined) next.opacity = s.opacity;
  if (s.stroke !== undefined && el.type !== "note") next.stroke = s.stroke;
  if (s.fill !== undefined && (el.type === "rect" || el.type === "ellipse")) next.fill = s.fill;
  if (s.width !== undefined && (el.type === "rect" || el.type === "ellipse" || el.type === "line" || el.type === "arrow" || el.type === "pen")) next.width = s.width;
  if (s.dashed !== undefined && (el.type === "rect" || el.type === "ellipse" || el.type === "line" || el.type === "arrow")) next.dashed = s.dashed;
  if (s.fontSize !== undefined && (el.type === "text" || el.type === "note" || el.type === "rect" || el.type === "ellipse")) next.fontSize = s.fontSize;
  if (s.note !== undefined && el.type === "note") next.color = s.note;
  return next as El;
}

/** The style an element would show in the side panel. */
export function styleOf(el: El, fallback: Style): Style {
  return {
    stroke: "stroke" in el ? el.stroke : fallback.stroke,
    fill: "fill" in el ? el.fill : fallback.fill,
    width: "width" in el ? el.width : fallback.width,
    dashed: "dashed" in el ? el.dashed : fallback.dashed,
    opacity: el.opacity,
    fontSize: "fontSize" in el ? el.fontSize : fallback.fontSize,
    note: el.type === "note" ? el.color : fallback.note,
  };
}

/* ───────────────────────── Persistence ───────────────────────── */

const KEY = "gilang-sketch-v1";

export interface Saved {
  elements: El[];
  sketchy: boolean;
}

export function load(): Saved | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!Array.isArray(data.elements)) return null;
    return { elements: data.elements, sketchy: data.sketchy !== false };
  } catch {
    return null;
  }
}

export function save(data: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: 1, ...data }));
    return true;
  } catch {
    return false;
  }
}

/* ───────────────────────── Example board ───────────────────────── */

export function exampleBoard(): El[] {
  const base = { opacity: 1, dashed: false, fontSize: 24 };
  const shape = (type: "rect" | "ellipse", x: number, y: number, w: number, h: number, stroke: ColorKey, fill: FillKind, label: string): ShapeEl => ({
    ...base,
    id: uid(),
    seed: newSeed(),
    type,
    x,
    y,
    w,
    h,
    stroke,
    fill,
    width: 2,
    label,
  });
  const line = (type: "line" | "arrow", x1: number, y1: number, x2: number, y2: number, opts: Partial<LineEl> = {}): LineEl => ({
    ...base,
    id: uid(),
    seed: newSeed(),
    type,
    x1,
    y1,
    x2,
    y2,
    stroke: "ink",
    width: 2,
    ...opts,
  });
  const text = (x: number, y: number, t: string, fontSize: number, stroke: ColorKey = "ink", opacity = 1): TextEl => ({
    id: uid(),
    seed: newSeed(),
    type: "text",
    x,
    y,
    text: t,
    fontSize,
    stroke,
    opacity,
  });

  // A hand-drawn loop around the latency note, plus a tick mark.
  const loop: [number, number][] = [];
  for (let i = 0; i <= 44; i++) {
    const a = -2.6 + (i / 40) * Math.PI * 2;
    const wobble = Math.sin(i * 1.7) * 3;
    loop.push([432 + Math.cos(a) * (118 + wobble), 522 + Math.sin(a) * (36 + wobble * 0.6)]);
  }

  return [
    text(40, 24, "iTECH commerce: how it fits together", 38),
    line("line", 42, 76, 540, 73, { stroke: "orange", width: 4 }),
    shape("rect", 40, 140, 170, 96, "blue", "hachure", "4 PWAs\nNext.js"),
    shape("rect", 290, 140, 210, 96, "orange", "solid", "MedusaJS\nmodules · roles"),
    shape("rect", 590, 140, 170, 96, "red", "hachure", "Redis\ncache · events"),
    shape("ellipse", 300, 330, 210, 112, "green", "solid", "Postgres\nprices · orders"),
    shape("rect", 610, 344, 170, 90, "purple", "hachure", "Java ERP\nwarranty · orders"),
    line("arrow", 214, 188, 284, 188),
    line("arrow", 504, 188, 584, 188, { dashed: true }),
    line("arrow", 396, 240, 402, 324),
    line("arrow", 482, 240, 628, 338, { dashed: true }),
    line("arrow", 606, 389, 516, 389),
    text(522, 150, "cache", 20, "ink", 0.6),
    text(568, 262, "REST", 20, "ink", 0.6),
    {
      id: uid(),
      seed: newSeed(),
      type: "note",
      x: 40,
      y: 330,
      w: 210,
      h: 160,
      text: "Notes\n• dealer price per customer\n• scan serial → warranty\n• staging first",
      color: "yellow",
      fontSize: 22,
      opacity: 1,
    },
    text(340, 504, "staging, not prod", 30, "red"),
    { id: uid(), seed: newSeed(), type: "pen", points: loop, stroke: "red", width: 2, opacity: 1 },
    {
      id: uid(),
      seed: newSeed(),
      type: "pen",
      points: [
        [520, 520],
        [530, 532],
        [536, 538],
        [550, 508],
        [562, 490],
      ],
      stroke: "red",
      width: 4,
      opacity: 1,
    },
  ];
}
