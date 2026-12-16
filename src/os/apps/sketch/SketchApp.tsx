"use client";

import {
  memo,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as RKeyboardEvent,
  type MouseEvent as RMouseEvent,
  type PointerEvent as RPointerEvent,
  type ReactNode,
} from "react";
import { useOS, type Win } from "../../store";
import { caveat } from "./font";
import { useSketchBridge } from "./bridge";
import {
  applyStyle,
  color,
  COLORS,
  DEFAULT_STYLE,
  exampleBoard,
  FONT_SIZES,
  load,
  newSeed,
  NOTE_COLORS,
  NOTE_INK,
  save,
  styleOf,
  uid,
  type ColorKey,
  type El,
  type FillKind,
  type NoteColor,
  type NoteEl,
  type ShapeEl,
  type Style,
  type TextEl,
  type Tool,
  type Width,
} from "./model";
import {
  bounds,
  dragBox,
  drawables,
  exportPng,
  fontString,
  handlesOf,
  hit,
  labelLayout,
  LINE_H,
  NOTE_PAD,
  noteLayout,
  penPath,
  penWidth,
  resize,
  simplify,
  snapAngle,
  textLayout,
  textWidth,
  toPaths,
  translate,
  unionBox,
  wrap,
  type Handle,
  type Pt,
} from "./engine";
import { t as tr } from "@/lib/i18n";

const FAMILY = caveat.style.fontFamily;
const MIN_Z = 0.25;
const MAX_Z = 3;
const clampZ = (z: number) => Math.min(MAX_Z, Math.max(MIN_Z, z));

type View = { x: number; y: number; z: number };
type Drag =
  | { mode: "pan"; sx: number; sy: number; v0: View }
  | { mode: "move"; p0: Pt; orig: El; moved: boolean }
  | { mode: "resize"; orig: El; handle: Handle }
  | { mode: "create"; p0: Pt }
  | { mode: "pen" }
  | { mode: "erase"; last: Pt };
type Editing = { el: TextEl | NoteEl | ShapeEl; isNew: boolean };
type Doc = { elements: El[]; past: El[][]; future: El[][] };

/** Follows the OS theme (OS.tsx writes data-theme on <html>). */
function useDark() {
  return useSyncExternalStore(
    (cb) => {
      const mo = new MutationObserver(cb);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      return () => mo.disconnect();
    },
    () => document.documentElement.dataset.theme === "dark",
    () => false,
  );
}

function fitView(elements: El[], w: number, h: number): View {
  const b = unionBox(elements.map((e) => bounds(e, FAMILY)));
  // Leave room for the floating style panel on wide windows (it sits top-left).
  const left = w >= 720 ? 232 : 16;
  const top = 72;
  if (!b || !w || !h) return { x: left + 16, y: top + 16, z: 1 };
  const aw = Math.max(80, w - left - 24);
  const ah = Math.max(80, h - top - 56);
  const z = clampZ(Math.min(aw / Math.max(b.w, 1), ah / Math.max(b.h, 1), 1));
  return { x: left + (aw - b.w * z) / 2 - b.x * z, y: top + (ah - b.h * z) / 2 - b.y * z, z };
}

/* ───────────────────────── Rendering ───────────────────────── */

function Lines({ rows, size, fill, anchor }: { rows: { t: string; x: number; y: number }[]; size: number; fill: string; anchor: "start" | "middle" }) {
  return (
    <text fontFamily={FAMILY} fontSize={size} fontWeight={500} fill={fill} textAnchor={anchor} style={{ whiteSpace: "pre" }}>
      {rows.map((r, i) => (
        <tspan key={i} x={r.x} y={r.y}>
          {r.t || " "}
        </tspan>
      ))}
    </text>
  );
}

const ElementView = memo(function ElementView({ el, dark, sketchy, hideText, shadowId }: { el: El; dark: boolean; sketchy: boolean; fontReady: boolean; hideText: boolean; shadowId: string }) {
  const paths = useMemo(() => drawables(el, dark, sketchy).flatMap(toPaths), [el, dark, sketchy]);
  switch (el.type) {
    case "rect":
    case "ellipse":
    case "line":
    case "arrow": {
      const ink = color(el.stroke, dark);
      return (
        <g opacity={el.opacity}>
          {paths.map((p, i) => (
            <path
              key={i}
              d={p.d}
              stroke={p.stroke}
              strokeWidth={p.strokeWidth}
              fill={p.fill ?? "none"}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={el.dashed && p.stroke === ink ? "10 9" : undefined}
            />
          ))}
          {(el.type === "rect" || el.type === "ellipse") && !hideText && el.label && <Lines rows={labelLayout(el, FAMILY)} size={el.fontSize} fill={ink} anchor="middle" />}
        </g>
      );
    }
    case "pen":
      return <path d={penPath(el.points)} opacity={el.opacity} stroke={color(el.stroke, dark)} strokeWidth={penWidth(el.width)} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    case "text":
      return hideText ? null : (
        <g opacity={el.opacity}>
          <Lines rows={textLayout(el)} size={el.fontSize} fill={color(el.stroke, dark)} anchor="start" />
        </g>
      );
    case "note":
      return (
        <g opacity={el.opacity}>
          <rect x={el.x} y={el.y} width={el.w} height={el.h} rx={4} fill={NOTE_COLORS[el.color]} filter={`url(#${shadowId})`} />
          {!hideText && <Lines rows={noteLayout(el, FAMILY)} size={el.fontSize} fill={NOTE_INK} anchor="start" />}
        </g>
      );
  }
});

/* ───────────────────────── Toolbar & panel ───────────────────────── */

const ic = (children: ReactNode) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);

const TOOLS: { id: Tool; key: string; label: string; icon: ReactNode }[] = [
  { id: "select", key: "V", get label() { return tr("Select", "Pilih"); }, icon: ic(<path d="M5 3l14 8-6 2-3 6z" />) },
  { id: "hand", key: "H", get label() { return tr("Pan", "Geser"); }, icon: ic(<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V13M17 9.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-5-2.7L4.5 14a1.5 1.5 0 0 1 2.5-1.7L8 14" />) },
  { id: "pen", key: "P", get label() { return tr("Pen", "Pena"); }, icon: ic(<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />) },
  { id: "rect", key: "R", get label() { return tr("Rectangle", "Persegi"); }, icon: ic(<rect x="4" y="5" width="16" height="14" rx="2" />) },
  { id: "ellipse", key: "O", get label() { return tr("Ellipse", "Elips"); }, icon: ic(<ellipse cx="12" cy="12" rx="8.5" ry="7" />) },
  { id: "arrow", key: "A", get label() { return tr("Arrow", "Panah"); }, icon: ic(<path d="M5 19 19 5M10 5h9v9" />) },
  { id: "line", key: "L", get label() { return tr("Line", "Garis"); }, icon: ic(<path d="M5 19 19 5" />) },
  { id: "text", key: "T", get label() { return tr("Text", "Teks"); }, icon: ic(<path d="M5 6V4h14v2M12 4v16M9 20h6" />) },
  { id: "note", key: "N", get label() { return tr("Sticky note", "Sticky note"); }, icon: ic(<><path d="M4 4h16v10l-6 6H4z" /><path d="M14 20v-6h6" /></>) },
  { id: "eraser", key: "E", get label() { return tr("Eraser", "Penghapus"); }, icon: ic(<><path d="m7 21-4-4 11-11 7 7-7 8z" /><path d="M8 21h13" /></>) },
];
const KEY_TO_TOOL = Object.fromEntries(TOOLS.map((t) => [t.key.toLowerCase(), t.id])) as Record<string, Tool>;

function Seg<T extends string | number>({ value, options, onChange }: { value: T; options: { v: T; label: ReactNode; title: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-1">
      {options.map((o) => (
        <button
          key={String(o.v)}
          title={o.title}
          aria-label={o.title}
          aria-pressed={value === o.v}
          onClick={() => onChange(o.v)}
          className={`grid h-[30px] flex-1 place-items-center rounded-lg text-[11.5px] font-semibold transition ${value === o.v ? "bg-accent/15 text-accent shadow-[inset_0_0_0_1.5px_var(--accent)]" : "bg-hover text-fg hover:bg-line"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-3 first:mt-0">
      <div className="mb-1.5 text-[10px] font-bold tracking-[0.08em] text-muted uppercase">{title}</div>
      {children}
    </div>
  );
}

/* ───────────────────────── App ───────────────────────── */

export function SketchApp({ win }: { win: Win }) {
  const dark = useDark();
  const focused = useOS((s) => s.focusedId === win.id);
  const shadowId = `sk-shadow-${useId().replace(/:/g, "")}`;
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<Drag | null>(null);
  const fitted = useRef(false);

  const [initial] = useState(() => load());
  const [doc, setDoc] = useState<Doc>(() => ({ elements: initial?.elements ?? exampleBoard(), past: [], future: [] }));
  const [sketchy, setSketchy] = useState(initial?.sketchy ?? true);
  const [tool, setTool] = useState<Tool>("select");
  const [style, setStyle] = useState<Style>(DEFAULT_STYLE);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [live, setLive] = useState<El | null>(null);
  const [erasing, setErasing] = useState<Set<string>>(() => new Set());
  const [view, setView] = useState<View>({ x: 40, y: 80, z: 1 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [editing, setEditing] = useState<Editing | null>(null);
  const [draft, setDraft] = useState("");
  const [space, setSpace] = useState(false);
  const [panning, setPanning] = useState(false);
  const [fontReady, setFontReady] = useState(false);

  const { elements } = doc;
  const narrow = size.w > 0 && size.w < 720;

  /* history */
  const commit = (fn: (els: El[]) => El[]) =>
    setDoc((d) => {
      const next = fn(d.elements);
      return next === d.elements ? d : { elements: next, past: [...d.past, d.elements].slice(-100), future: [] };
    });
  const replace = (el: El) => commit((els) => els.map((e) => (e.id === el.id ? el : e)));
  const undo = () => setDoc((d) => (d.past.length ? { elements: d.past[d.past.length - 1], past: d.past.slice(0, -1), future: [d.elements, ...d.future] } : d));
  const redo = () => setDoc((d) => (d.future.length ? { elements: d.future[0], past: [...d.past, d.elements], future: d.future.slice(1) } : d));

  const selected = selectedId ? (live?.id === selectedId ? live : (elements.find((e) => e.id === selectedId) ?? null)) : null;

  /* layout: size + first fit */
  useLayoutEffect(() => {
    const node = wrapRef.current;
    if (!node) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: width, h: height });
      if (!fitted.current && width > 0) {
        fitted.current = true;
        setView(fitView(doc.elements, width, height));
      }
    });
    ro.observe(node);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the first fit needs the initial elements
  }, []);

  /* handwriting font: re-measure text once it has loaded */
  useEffect(() => {
    let alive = true;
    document.fonts
      .load(fontString(24, FAMILY))
      .catch(() => undefined)
      .then(() => alive && setFontReady(true));
    return () => {
      alive = false;
    };
  }, []);

  /* autosave: the document only changes on commit (never mid-drag), so write straight away */
  const warnedStorage = useRef(false);
  useEffect(() => {
    if (save({ elements: doc.elements, sketchy }) || warnedStorage.current) return;
    warnedStorage.current = true;
    useOS.getState().notify({ app: "sketch", title: tr("Sketch couldn't save", "Sketsa gagal menyimpan"), body: tr("This browser blocked local storage, so the board will reset when you leave.", "Browser ini memblokir local storage, jadi papan akan kosong lagi saat Anda keluar.") });
  }, [doc.elements, sketchy]);

  /* coordinates */
  const toWorld = (clientX: number, clientY: number): Pt => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: (clientX - r.left - view.x) / view.z, y: (clientY - r.top - view.y) / view.z };
  };
  const zoomAt = (sx: number, sy: number, factor: number) =>
    setView((v) => {
      const z = clampZ(v.z * factor);
      return { x: sx - (sx - v.x) * (z / v.z), y: sy - (sy - v.y) * (z / v.z), z };
    });
  const topHit = (p: Pt, tol: number, skip?: Set<string>) => {
    for (let i = elements.length - 1; i >= 0; i--) {
      const el = elements[i];
      if (!skip?.has(el.id) && hit(el, p, tol, FAMILY)) return el;
    }
    return null;
  };

  /* text editing */
  const startEdit = (el: TextEl | NoteEl | ShapeEl, isNew: boolean) => {
    setEditing({ el, isNew });
    setDraft(el.type === "text" || el.type === "note" ? el.text : el.label);
    setSelectedId(isNew ? null : el.id);
  };
  const finishEdit = () => {
    if (!editing) return;
    const { el, isNew } = editing;
    const text = draft.replace(/\s+$/, "");
    setEditing(null);
    if (el.type !== "text" && el.type !== "note") {
      if (text !== el.label) replace({ ...el, label: text });
      setSelectedId(el.id);
      return;
    }
    if (el.type === "text" && !text.trim()) {
      if (!isNew) commit((els) => els.filter((e) => e.id !== el.id));
      return;
    }
    const next = { ...el, text };
    if (isNew) commit((els) => [...els, next]);
    else if (text !== el.text) replace(next);
    setSelectedId(el.id);
  };

  /* element factories */
  const common = () => ({ id: uid(), seed: newSeed(), opacity: style.opacity });
  const newText = (p: Pt): TextEl => ({ ...common(), type: "text", x: p.x, y: p.y - style.fontSize * 0.6, text: "", stroke: style.stroke, fontSize: style.fontSize });

  /* pointer */
  function onPointerDown(e: RPointerEvent<SVGSVGElement>) {
    if (editing) {
      (document.activeElement as HTMLElement | null)?.blur();
      return;
    }
    const p = toWorld(e.clientX, e.clientY);
    if (e.button === 1 || space || tool === "hand") {
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { mode: "pan", sx: e.clientX, sy: e.clientY, v0: view };
      setPanning(true);
      return;
    }
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const tol = 6 / view.z;
    const s = style;
    switch (tool) {
      case "select": {
        if (selected) {
          const h = handlesOf(selected, FAMILY).find((h) => Math.hypot(h.x - p.x, h.y - p.y) <= 10 / view.z);
          if (h) {
            drag.current = { mode: "resize", orig: selected, handle: h.id };
            return;
          }
        }
        const target = topHit(p, tol);
        setSelectedId(target?.id ?? null);
        if (target) drag.current = { mode: "move", p0: p, orig: target, moved: false };
        return;
      }
      case "eraser": {
        drag.current = { mode: "erase", last: p };
        const t = topHit(p, 8 / view.z);
        if (t) setErasing(new Set([t.id]));
        return;
      }
      case "pen":
        setSelectedId(null);
        setLive({ ...common(), type: "pen", points: [[p.x, p.y]], stroke: s.stroke, width: s.width });
        drag.current = { mode: "pen" };
        return;
      case "rect":
      case "ellipse":
        setSelectedId(null);
        setLive({ ...common(), type: tool, x: p.x, y: p.y, w: 0, h: 0, stroke: s.stroke, fill: s.fill, width: s.width, dashed: s.dashed, label: "", fontSize: s.fontSize });
        drag.current = { mode: "create", p0: p };
        return;
      case "line":
      case "arrow":
        setSelectedId(null);
        setLive({ ...common(), type: tool, x1: p.x, y1: p.y, x2: p.x, y2: p.y, stroke: s.stroke, width: s.width, dashed: s.dashed });
        drag.current = { mode: "create", p0: p };
        return;
      case "text":
        e.preventDefault();
        startEdit(newText(p), true);
        setTool("select");
        return;
      case "note":
        e.preventDefault();
        startEdit({ ...common(), type: "note", x: p.x - 100, y: p.y - 80, w: 200, h: 160, text: "", color: s.note, fontSize: 22 }, true);
        setTool("select");
        return;
    }
  }

  function onPointerMove(e: RPointerEvent<SVGSVGElement>) {
    const d = drag.current;
    if (!d) return;
    if (d.mode === "pan") {
      setView({ ...d.v0, x: d.v0.x + e.clientX - d.sx, y: d.v0.y + e.clientY - d.sy });
      return;
    }
    const p = toWorld(e.clientX, e.clientY);
    switch (d.mode) {
      case "move": {
        const dx = p.x - d.p0.x;
        const dy = p.y - d.p0.y;
        if (!d.moved && Math.hypot(dx, dy) * view.z < 3) return;
        d.moved = true;
        setLive(translate(d.orig, dx, dy));
        return;
      }
      case "resize":
        setLive(resize(d.orig, d.handle, p, e.shiftKey));
        return;
      case "create":
        setLive((l) => {
          if (!l) return l;
          if (l.type === "rect" || l.type === "ellipse") return { ...l, ...dragBox(d.p0, p, e.shiftKey) };
          if (l.type === "line" || l.type === "arrow") {
            const q = e.shiftKey ? snapAngle(d.p0, p) : p;
            return { ...l, x2: q.x, y2: q.y };
          }
          return l;
        });
        return;
      case "pen": {
        const evs = e.nativeEvent.getCoalescedEvents?.() ?? [];
        const pts = (evs.length ? evs : [e.nativeEvent]).map((ev) => {
          const q = toWorld(ev.clientX, ev.clientY);
          return [q.x, q.y] as [number, number];
        });
        setLive((l) => (l?.type === "pen" ? { ...l, points: [...l.points, ...pts] } : l));
        return;
      }
      case "erase": {
        // Sample along the whole movement so fast swipes still catch thin strokes.
        const found = new Set(erasing);
        const steps = Math.max(1, Math.ceil((Math.hypot(p.x - d.last.x, p.y - d.last.y) * view.z) / 4));
        for (let i = 1; i <= steps; i++) {
          const q = { x: d.last.x + ((p.x - d.last.x) * i) / steps, y: d.last.y + ((p.y - d.last.y) * i) / steps };
          const t = topHit(q, 8 / view.z, found);
          if (t) found.add(t.id);
        }
        d.last = p;
        if (found.size !== erasing.size) setErasing(found);
        return;
      }
    }
  }

  function onPointerUp() {
    const d = drag.current;
    drag.current = null;
    setPanning(false);
    if (!d) return;
    const l = live;
    switch (d.mode) {
      case "move":
      case "resize":
        if (l && (d.mode === "resize" || d.moved)) replace(l);
        setLive(null);
        return;
      case "create": {
        setLive(null);
        if (!l) return;
        let el = l;
        if ((l.type === "rect" || l.type === "ellipse") && l.w * view.z < 6 && l.h * view.z < 6) el = { ...l, x: d.p0.x - 80, y: d.p0.y - 48, w: 160, h: 96 };
        if ((l.type === "line" || l.type === "arrow") && Math.hypot(l.x2 - l.x1, l.y2 - l.y1) * view.z < 6) return;
        commit((els) => [...els, el]);
        setSelectedId(el.id);
        setTool("select");
        return;
      }
      case "pen":
        setLive(null);
        if (l?.type === "pen") commit((els) => [...els, { ...l, points: simplify(l.points, 1 / view.z) }]);
        return;
      case "erase":
        if (erasing.size) {
          const ids = erasing;
          commit((els) => els.filter((e) => !ids.has(e.id)));
          if (selectedId && ids.has(selectedId)) setSelectedId(null);
        }
        setErasing(new Set());
        return;
    }
  }

  function onDoubleClick(e: RMouseEvent<SVGSVGElement>) {
    if (tool !== "select" || editing) return;
    const p = toWorld(e.clientX, e.clientY);
    const t = topHit(p, 6 / view.z);
    if (!t) startEdit(newText(p), true);
    else if (t.type === "text" || t.type === "note" || t.type === "rect" || t.type === "ellipse") startEdit(t, false);
  }

  /* commands */
  const deleteSelected = () => {
    if (!selected) return;
    commit((els) => els.filter((e) => e.id !== selected.id));
    setSelectedId(null);
  };
  const duplicateSelected = () => {
    if (!selected) return;
    const copy = { ...translate(selected, 18, 18), id: uid(), seed: newSeed() };
    commit((els) => [...els, copy]);
    setSelectedId(copy.id);
  };
  const arrange = (where: "front" | "back") => {
    if (!selected) return;
    commit((els) => {
      const rest = els.filter((e) => e.id !== selected.id);
      return where === "front" ? [...rest, selected] : [selected, ...rest];
    });
  };
  const changeStyle = (patch: Partial<Style>) => {
    setStyle((s) => ({ ...s, ...patch }));
    if (selected) commit((els) => els.map((e) => (e.id === selected.id ? applyStyle(e, patch) : e)));
  };
  const fit = (els = elements) => setView(fitView(els, size.w, size.h));
  const loadExample = () => {
    const els = exampleBoard();
    commit(() => els);
    setSelectedId(null);
    fit(els);
  };

  /* title-bar bridge */
  const bridgeUndo = useEffectEvent(() => undo());
  const bridgeRedo = useEffectEvent(() => redo());
  const bridgeClear = useEffectEvent(() => {
    if (!elements.length) return;
    commit(() => []);
    setSelectedId(null);
    useOS.getState().notify({ app: "sketch", title: tr("Board cleared", "Papan dikosongkan"), body: tr("Press ⌘Z (Ctrl Z) in Sketch to bring it back.", "Tekan ⌘Z (Ctrl Z) di Sketsa untuk mengembalikannya.") });
  });
  const bridgeExport = useEffectEvent(() => {
    if (!elements.length) {
      useOS.getState().notify({ app: "sketch", title: tr("Nothing to export", "Belum ada yang bisa diekspor"), body: tr("Draw something first, then export it as a PNG.", "Gambar sesuatu dulu, lalu ekspor sebagai PNG.") });
      return;
    }
    void exportPng(elements, { dark, sketchy, family: FAMILY, filename: `sketch-${new Date().toISOString().slice(0, 10)}.png` });
  });
  useEffect(() => {
    const bridge = useSketchBridge.getState();
    bridge.set({ actions: { undo: () => bridgeUndo(), redo: () => bridgeRedo(), clear: () => bridgeClear(), exportPng: () => bridgeExport() } });
    return () => bridge.set({ actions: null, canUndo: false, canRedo: false, hasContent: false });
  }, []);
  useEffect(() => {
    useSketchBridge.getState().set({ canUndo: doc.past.length > 0, canRedo: doc.future.length > 0, hasContent: doc.elements.length > 0 });
  }, [doc]);

  /* keyboard */
  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if (!focused || editing) return;
    if ((e.target as HTMLElement | null)?.closest?.("input,textarea,select,[contenteditable=true]")) return;
    const mod = e.metaKey || e.ctrlKey;
    const k = e.key.toLowerCase();
    if (mod && k === "z") {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
      return;
    }
    if (mod && k === "y") {
      e.preventDefault();
      redo();
      return;
    }
    if (mod && k === "d") {
      e.preventDefault();
      duplicateSelected();
      return;
    }
    if (mod || e.altKey) return;
    if (e.key === " ") {
      e.preventDefault();
      setSpace(true);
      return;
    }
    if ((e.key === "Backspace" || e.key === "Delete") && selected) {
      e.preventDefault();
      deleteSelected();
      return;
    }
    if (e.key === "Escape") {
      setSelectedId(null);
      setTool("select");
      return;
    }
    if (e.key === "Enter" && selected && (selected.type === "text" || selected.type === "note" || selected.type === "rect" || selected.type === "ellipse")) {
      e.preventDefault();
      startEdit(selected, false);
      return;
    }
    const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (arrows[e.key] && selected) {
      e.preventDefault();
      const step = e.shiftKey ? 10 : 1;
      replace(translate(selected, arrows[e.key][0] * step, arrows[e.key][1] * step));
      return;
    }
    const next = KEY_TO_TOOL[k];
    if (next) {
      setTool(next);
      if (next !== "select") setSelectedId(null);
    }
  });
  const onKeyUp = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === " ") setSpace(false);
  });
  useEffect(() => {
    const down = (e: KeyboardEvent) => onKeyDown(e);
    const up = (e: KeyboardEvent) => onKeyUp(e);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  /* wheel: pan, or zoom with ⌘/Ctrl (also trackpad pinch) */
  const onWheel = useEffectEvent((e: WheelEvent) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      const r = svgRef.current!.getBoundingClientRect();
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.01));
    } else setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
  });
  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return;
    const h = (e: WheelEvent) => onWheel(e);
    node.addEventListener("wheel", h, { passive: false });
    return () => node.removeEventListener("wheel", h);
  }, []);

  /* what to draw */
  const shown = useMemo(() => {
    let list = erasing.size ? elements.filter((e) => !erasing.has(e.id)) : elements;
    if (live) list = list.some((e) => e.id === live.id) ? list.map((e) => (e.id === live.id ? live : e)) : [...list, live];
    if (editing?.isNew) list = [...list, editing.el];
    return list;
  }, [elements, erasing, live, editing]);

  const panelKind: El["type"] | null = selected ? selected.type : tool === "pen" || tool === "rect" || tool === "ellipse" || tool === "line" || tool === "arrow" || tool === "text" || tool === "note" ? tool : null;
  const ps = selected ? styleOf(selected, style) : style;
  const cursor = panning ? "grabbing" : space || tool === "hand" ? "grab" : tool === "select" ? "default" : tool === "text" ? "text" : "crosshair";

  /* selection overlay in screen space */
  let overlay: ReactNode = null;
  if (selected && !editing) {
    const b = bounds(selected, FAMILY);
    const pad = 6;
    const sx = view.x + b.x * view.z - pad;
    const sy = view.y + b.y * view.z - pad;
    const line = selected.type === "line" || selected.type === "arrow";
    overlay = (
      <g pointerEvents="none">
        {!line && <rect x={sx} y={sy} width={b.w * view.z + pad * 2} height={b.h * view.z + pad * 2} fill="none" stroke="var(--accent)" strokeWidth={1.5} rx={3} />}
        {handlesOf(selected, FAMILY).map((h) =>
          line ? (
            <circle key={h.id} cx={view.x + h.x * view.z} cy={view.y + h.y * view.z} r={5.5} fill="#fff" stroke="var(--accent)" strokeWidth={1.5} />
          ) : (
            <rect key={h.id} x={view.x + h.x * view.z - 4.5 + (h.id.includes("w") ? -pad : pad)} y={view.y + h.y * view.z - 4.5 + (h.id.includes("n") ? -pad : pad)} width={9} height={9} rx={2} fill="#fff" stroke="var(--accent)" strokeWidth={1.5} />
          ),
        )}
      </g>
    );
  }

  /* text editor overlay */
  let editor: ReactNode = null;
  if (editing) {
    const el = editing.el;
    const z = view.z;
    const fs = el.fontSize * z;
    const base = "absolute z-10 resize-none overflow-hidden border-0 bg-transparent p-0 outline-none";
    const commonStyle = { fontFamily: FAMILY, fontWeight: 500, fontSize: fs, lineHeight: LINE_H } as const;
    const keys = (e: RKeyboardEvent<HTMLTextAreaElement>) => {
      e.stopPropagation();
      if (e.key === "Escape" || ((e.metaKey || e.ctrlKey) && e.key === "Enter")) {
        e.preventDefault();
        e.currentTarget.blur();
      }
    };
    if (el.type === "text") {
      const lines = draft.split("\n");
      const w = Math.max(...lines.map((l) => textWidth(l, el.fontSize, FAMILY)), el.fontSize * 2) + el.fontSize;
      editor = (
        <textarea
          autoFocus
          aria-label={tr("Text", "Teks")}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={finishEdit}
          onKeyDown={keys}
          spellCheck={false}
          className={base}
          style={{ ...commonStyle, left: view.x + el.x * z, top: view.y + el.y * z, width: w * z, height: lines.length * fs * LINE_H + 4, color: color(el.stroke, dark), opacity: el.opacity }}
        />
      );
    } else if (el.type === "note") {
      editor = (
        <textarea
          autoFocus
          aria-label={tr("Sticky note text", "Teks sticky note")}
          value={draft}
          placeholder={tr("Write a note…", "Tulis catatan…")}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={finishEdit}
          onKeyDown={keys}
          spellCheck={false}
          className={`${base} placeholder:text-black/30`}
          style={{ ...commonStyle, left: view.x + (el.x + NOTE_PAD) * z, top: view.y + (el.y + NOTE_PAD) * z, width: (el.w - NOTE_PAD * 2) * z, height: (el.h - NOTE_PAD * 2) * z, color: NOTE_INK }}
        />
      );
    } else {
      const lines = Math.max(1, wrap(draft || " ", Math.max(20, el.w - 16), el.fontSize, FAMILY).length);
      const h = lines * fs * LINE_H;
      editor = (
        <textarea
          autoFocus
          aria-label={tr("Shape label", "Label bentuk")}
          value={draft}
          placeholder="Label"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={finishEdit}
          onKeyDown={keys}
          spellCheck={false}
          className={`${base} text-center placeholder:text-muted`}
          style={{ ...commonStyle, left: view.x + (el.x + 8) * z, top: view.y + (el.y + el.h / 2) * z - h / 2, width: (el.w - 16) * z, height: h + 4, color: color(el.stroke, dark) }}
        />
      );
    }
  }

  const strokeOptions = (Object.keys(COLORS) as ColorKey[]).map((k) => ({ k, c: color(k, dark), label: COLORS[k].label }));
  const isShape = panelKind === "rect" || panelKind === "ellipse";
  const hasWidth = isShape || panelKind === "line" || panelKind === "arrow" || panelKind === "pen";
  const hasDash = isShape || panelKind === "line" || panelKind === "arrow";
  const hasSize = isShape || panelKind === "text" || panelKind === "note";

  return (
    <div
      ref={wrapRef}
      className="relative h-full overflow-hidden select-none"
      style={{
        backgroundColor: dark ? "#1c1c1e" : "#fbfbfa",
        backgroundImage: `radial-gradient(${dark ? "rgba(255,255,255,.09)" : "rgba(0,0,0,.09)"} ${1.2}px, transparent ${1.3}px)`,
        backgroundSize: `${22 * view.z}px ${22 * view.z}px`,
        backgroundPosition: `${view.x}px ${view.y}px`,
      }}
    >
      <svg
        ref={svgRef}
        role="img"
        aria-label={tr("Sketch canvas", "Kanvas sketsa")}
        className="absolute inset-0 h-full w-full touch-none"
        style={{ cursor }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={onDoubleClick}
      >
        <defs>
          <filter id={shadowId} x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#000" floodOpacity={dark ? 0.45 : 0.18} />
          </filter>
        </defs>
        <g transform={`translate(${view.x} ${view.y}) scale(${view.z})`}>
          {shown.map((el) => (
            <ElementView key={el.id} el={el} dark={dark} sketchy={sketchy} fontReady={fontReady} hideText={editing?.el.id === el.id} shadowId={shadowId} />
          ))}
        </g>
        {overlay}
      </svg>
      {editor}

      {/* tools */}
      <div className="absolute top-3 left-1/2 z-20 max-w-[calc(100%-16px)] -translate-x-1/2">
        <div role="toolbar" aria-label={tr("Sketch tools", "Alat sketsa")} className="glass flex items-center gap-0.5 overflow-x-auto rounded-[14px] [scrollbar-width:none] bg-menu p-[5px] shadow-[0_0_0_1px_var(--line),0_8px_24px_rgba(0,0,0,.12)]">
          {TOOLS.map((t, i) => (
            <span key={t.id} className="contents">
              {i === 2 && <span className="mx-1 h-5 w-px shrink-0 bg-line-strong" />}
              <button
                title={`${t.label} (${t.key})`}
                aria-label={t.label}
                aria-pressed={tool === t.id}
                onClick={() => {
                  setTool(t.id);
                  if (t.id !== "select") setSelectedId(null);
                }}
                className={`relative grid h-[34px] w-9 shrink-0 place-items-center rounded-[9px] transition ${tool === t.id ? "bg-accent text-accent-ink" : "text-fg hover:bg-hover"}`}
              >
                {t.icon}
                <span className={`absolute right-[3px] bottom-px text-[8.5px] font-semibold ${tool === t.id ? "text-accent-ink/75" : "text-muted"}`}>{t.key}</span>
              </button>
            </span>
          ))}
          <span className="mx-1 h-5 w-px shrink-0 bg-line-strong" />
          <button role="switch" aria-checked={sketchy} onClick={() => setSketchy((v) => !v)} title={tr("Hand-drawn strokes", "Goresan tangan")} className="flex shrink-0 items-center gap-2 rounded-[9px] px-2 py-1.5 text-[11.5px] font-semibold whitespace-nowrap hover:bg-hover">
            <span className={`relative h-[18px] w-[30px] rounded-full transition ${sketchy ? "bg-[#34c759]" : "bg-line-strong"}`}>
              <span className={`absolute top-[2px] size-[14px] rounded-full bg-white shadow transition-all ${sketchy ? "left-[14px]" : "left-[2px]"}`} />
            </span>
            {!narrow && tr("Hand-drawn", "Gaya tangan")}
          </button>
        </div>
      </div>

      {/* style panel */}
      {panelKind && !editing && (!narrow || selected) && (
        <div className={`glass absolute z-20 w-[196px] rounded-[14px] bg-menu p-3.5 shadow-[0_0_0_1px_var(--line),0_8px_24px_rgba(0,0,0,.12)] ${narrow ? "bottom-14 left-2" : "top-[68px] left-3"}`}>
          {panelKind === "note" ? (
            <Section title={tr("Paper", "Kertas")}>
              <div className="flex gap-1.5">
                {(Object.keys(NOTE_COLORS) as NoteColor[]).map((k) => (
                  <button key={k} title={k} aria-label={tr(`${k} note`, `Catatan ${k}`)} aria-pressed={ps.note === k} onClick={() => changeStyle({ note: k })} className="size-[22px] rounded-[7px]" style={{ background: NOTE_COLORS[k], boxShadow: ps.note === k ? "0 0 0 2px var(--win), 0 0 0 4px var(--accent)" : "inset 0 0 0 1px rgba(0,0,0,.12)" }} />
                ))}
              </div>
            </Section>
          ) : (
            <Section title={panelKind === "text" ? tr("Colour", "Warna") : tr("Stroke", "Garis")}>
              <div className="flex gap-1.5">
                {strokeOptions.map((o) => (
                  <button key={o.k} title={o.label} aria-label={o.label} aria-pressed={ps.stroke === o.k} onClick={() => changeStyle({ stroke: o.k })} className="size-[22px] rounded-[7px]" style={{ background: o.c, boxShadow: ps.stroke === o.k ? "0 0 0 2px var(--win), 0 0 0 4px var(--accent)" : `inset 0 0 0 1px ${dark ? "rgba(255,255,255,.25)" : "rgba(0,0,0,.12)"}` }} />
                ))}
              </div>
            </Section>
          )}
          {isShape && (
            <Section title={tr("Fill", "Isian")}>
              <Seg<FillKind>
                value={ps.fill}
                onChange={(fill) => changeStyle({ fill })}
                options={[
                  { v: "none", title: tr("No fill", "Tanpa isian"), label: ic(<rect x="4" y="4" width="16" height="16" rx="3" />) },
                  { v: "hachure", title: tr("Hatched", "Arsir"), label: ic(<><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M4 12 12 4M4 19 19 4M9 20 20 9" /></>) },
                  { v: "solid", title: tr("Solid", "Penuh"), label: <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden><rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" opacity=".75" /></svg> },
                ]}
              />
            </Section>
          )}
          {hasWidth && (
            <Section title={tr("Width", "Ketebalan")}>
              <Seg<Width>
                value={ps.width}
                onChange={(width) => changeStyle({ width })}
                options={([1, 2, 4] as Width[]).map((w) => ({
                  v: w,
                  title: w === 1 ? tr("Thin", "Tipis") : w === 2 ? tr("Medium", "Sedang") : tr("Bold", "Tebal"),
                  label: (
                    <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden>
                      <path d="M3 6h16" stroke="currentColor" strokeWidth={w === 4 ? 5 : w + 0.5} strokeLinecap="round" />
                    </svg>
                  ),
                }))}
              />
            </Section>
          )}
          {hasDash && (
            <Section title={tr("Line", "Garis")}>
              <Seg<"solid" | "dashed">
                value={ps.dashed ? "dashed" : "solid"}
                onChange={(v) => changeStyle({ dashed: v === "dashed" })}
                options={[
                  { v: "solid", title: tr("Solid", "Utuh"), label: <svg width="26" height="10" aria-hidden><path d="M2 5h22" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg> },
                  { v: "dashed", title: tr("Dashed", "Putus-putus"), label: <svg width="26" height="10" aria-hidden><path d="M2 5h22" stroke="currentColor" strokeWidth="2.2" strokeDasharray="5 4" /></svg> },
                ]}
              />
            </Section>
          )}
          {hasSize && (
            <Section title={tr("Text size", "Ukuran teks")}>
              <Seg<number> value={ps.fontSize} onChange={(fontSize) => changeStyle({ fontSize })} options={FONT_SIZES.map((f) => ({ v: f.value, title: tr(`Size ${f.label}`, `Ukuran ${f.label}`), label: f.label }))} />
            </Section>
          )}
          <Section title={tr("Opacity", "Opasitas")}>
            <Seg<number> value={ps.opacity} onChange={(opacity) => changeStyle({ opacity })} options={[0.25, 0.5, 0.75, 1].map((o) => ({ v: o, title: `${o * 100}%`, label: `${o * 100}` }))} />
          </Section>
          {selected && (
            <Section title={tr("Arrange", "Susun")}>
              <div className="grid grid-cols-2 gap-1 text-[11.5px] font-semibold">
                {[
                  { l: tr("Front", "Depan"), f: () => arrange("front") },
                  { l: tr("Back", "Belakang"), f: () => arrange("back") },
                  { l: tr("Duplicate", "Duplikat"), f: duplicateSelected },
                  { l: tr("Delete", "Hapus"), f: deleteSelected, danger: true },
                ].map((b) => (
                  <button key={b.l} onClick={b.f} className={`h-7 rounded-lg bg-hover hover:bg-line ${"danger" in b ? "text-[#ff453a]" : ""}`}>
                    {b.l}
                  </button>
                ))}
              </div>
            </Section>
          )}
        </div>
      )}

      {/* empty state */}
      {!elements.length && !live && !editing && (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
          <div className="pointer-events-auto text-center">
            <p className="text-[28px] text-muted" style={{ fontFamily: FAMILY }}>
              {tr("Empty board. Pick a tool and start sketching", "Papan kosong. Pilih alat dan mulai menggambar")}
            </p>
            <p className="mt-1 text-[12.5px] text-faint">{tr("Press P to draw, R for a box, N for a sticky note.", "Tekan P untuk menggambar, R untuk kotak, N untuk sticky note.")}</p>
            <button onClick={loadExample} className="mt-3 rounded-lg bg-hover px-3 py-1.5 text-[12.5px] font-semibold text-fg hover:bg-line">
              {tr("Load the example board", "Muat papan contoh")}
            </button>
          </div>
        </div>
      )}

      {/* bottom bar */}
      <div className="glass absolute bottom-3 left-3 z-20 flex items-center rounded-[10px] bg-menu text-[12px] font-semibold shadow-[0_0_0_1px_var(--line),0_4px_12px_rgba(0,0,0,.08)]">
        <button aria-label={tr("Zoom out", "Perkecil")} onClick={() => zoomAt(size.w / 2, size.h / 2, 1 / 1.2)} className="px-2.5 py-1.5 hover:text-accent">
          −
        </button>
        <button title={tr("Reset to 100%", "Kembali ke 100%")} onClick={() => zoomAt(size.w / 2, size.h / 2, 1 / view.z)} className="min-w-12 py-1.5 tabular-nums hover:text-accent">
          {Math.round(view.z * 100)}%
        </button>
        <button aria-label={tr("Zoom in", "Perbesar")} onClick={() => zoomAt(size.w / 2, size.h / 2, 1.2)} className="px-2.5 py-1.5 hover:text-accent">
          +
        </button>
        <span className="h-4 w-px bg-line-strong" />
        <button onClick={() => fit()} className="px-2.5 py-1.5 hover:text-accent">
          {tr("Fit", "Pas")}
        </button>
      </div>
      {size.w > 860 && (
        <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-3.5 text-[11.5px] text-muted">
          {[
            [tr("Space", "Spasi"), tr("+ drag to pan", "+ seret untuk menggeser")],
            ["⌘ scroll", "zoom"],
            ["⌘Z", "undo"],
            ["⌫", tr("delete", "hapus")],
          ].map(([k, v]) => (
            <span key={k}>
              <kbd className="rounded bg-menu px-1.5 py-px font-mono text-[10px] text-fg shadow-[0_0_0_1px_var(--line)]">{k}</kbd> {v}
            </span>
          ))}
        </div>
      )}
      <div className="absolute right-3 bottom-4 z-20 flex items-center gap-1.5 text-[11.5px] font-semibold text-muted" aria-live="polite">
        <span className="size-[7px] rounded-full bg-[#34c759]" />
        {tr("Saved on this device", "Tersimpan di perangkat ini")}
      </div>
    </div>
  );
}
