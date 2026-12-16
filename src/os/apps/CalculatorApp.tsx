"use client";

import { useEffect, useState } from "react";
import { useOS, type Win } from "../store";
import { t } from "@/lib/i18n";

type Op = "+" | "−" | "×" | "÷";

interface Calc {
  /** What is on the display, as typed (no grouping). */
  display: string;
  /** The left-hand side, waiting for the right-hand side. */
  acc: number | null;
  op: Op | null;
  /** The next digit starts a new number (just after an operator or "="). */
  fresh: boolean;
  /** Pressing "=" again repeats the last operation, like a real calculator. */
  repeat: { op: Op; b: number } | null;
}

const START: Calc = { display: "0", acc: null, op: null, fresh: false, repeat: null };
const MAX_DIGITS = 9;

function apply(a: number, op: Op, b: number) {
  switch (op) {
    case "+":
      return a + b;
    case "−":
      return a - b;
    case "×":
      return a * b;
    case "÷":
      return b === 0 ? NaN : a / b;
  }
}

/** A result as the display shows it: at most nine significant digits, then scientific notation. */
function toDisplay(n: number) {
  if (!Number.isFinite(n)) return "Error";
  if (n === 0) return "0";
  const abs = Math.abs(n);
  if (abs >= 1e9 || abs < 1e-8) return n.toExponential(5).replace(/\.?0+e/, "e").replace("e+", "e");
  const intDigits = Math.max(1, Math.floor(Math.log10(abs)) + 1);
  return String(Number(n.toFixed(Math.max(0, MAX_DIGITS - intDigits))));
}

/** "1234567.5" → "1,234,567.5", leaving whatever is being typed after the point alone. */
function grouped(display: string) {
  if (display === "Error" || display.includes("e")) return display;
  const [int, frac] = display.split(".");
  const sign = int.startsWith("-") ? "-" : "";
  const digits = sign ? int.slice(1) : int;
  return `${sign}${digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${frac !== undefined ? `.${frac}` : ""}`;
}

function press(c: Calc, key: string): Calc {
  const value = Number(c.display);
  if (c.display === "Error" && key !== "AC") return press(START, key);

  if (/^[0-9]$/.test(key) || key === ".") {
    if (c.fresh) return { ...c, display: key === "." ? "0." : key, fresh: false };
    if (key === "." && c.display.includes(".")) return c;
    if (c.display.replace(/[-.]/g, "").length >= MAX_DIGITS) return c;
    if (c.display === "0" && key !== ".") return { ...c, display: key };
    if (c.display === "-0" && key !== ".") return { ...c, display: `-${key}` };
    return { ...c, display: c.display + key };
  }

  switch (key) {
    case "AC":
      return START;
    case "C":
      return { ...c, display: "0", fresh: false };
    case "⌫":
      if (c.fresh) return c;
      return { ...c, display: c.display.length > 1 && c.display !== "-0" ? c.display.slice(0, -1).replace(/^-$/, "-0") : "0" };
    case "±":
      if (c.fresh) return { ...c, display: "-0", fresh: false };
      return { ...c, display: c.display.startsWith("-") ? c.display.slice(1) : `-${c.display}` };
    case "%": {
      // With + or − pending, % means "that percent of the first number" (100 + 10% = 110).
      const pct = c.acc !== null && (c.op === "+" || c.op === "−") ? (c.acc * value) / 100 : value / 100;
      return { ...c, display: toDisplay(pct), fresh: false };
    }
    case "=": {
      if (c.op && c.acc !== null) {
        const b = c.fresh ? c.acc : value;
        return { display: toDisplay(apply(c.acc, c.op, b)), acc: null, op: null, fresh: true, repeat: { op: c.op, b } };
      }
      if (c.repeat) return { ...c, display: toDisplay(apply(value, c.repeat.op, c.repeat.b)), fresh: true };
      return { ...c, fresh: true };
    }
    default: {
      const op = key as Op;
      // Chained operators work left to right: 2 + 3 × → shows 5, then multiplies.
      if (c.op && c.acc !== null && !c.fresh) {
        const r = apply(c.acc, c.op, value);
        return { display: toDisplay(r), acc: r, op, fresh: true, repeat: null };
      }
      return { ...c, acc: c.fresh && c.op ? c.acc : value, op, fresh: true, repeat: null };
    }
  }
}

const KEYMAP: Record<string, string> = { "+": "+", "-": "−", "*": "×", x: "×", X: "×", "/": "÷", Enter: "=", "=": "=", Escape: "AC", Backspace: "⌫", "%": "%", ",": "." };

export function CalculatorApp({ win }: { win: Win }) {
  const [c, setC] = useState(START);
  const focused = useOS((s) => s.focusedId === win.id);
  const key = (k: string) => setC((s) => press(s, k));

  // Type on the keyboard while the window is in front.
  useEffect(() => {
    if (!focused) return;
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = /^[0-9.]$/.test(e.key) ? e.key : KEYMAP[e.key];
      if (!k) return;
      e.preventDefault();
      setC((s) => press(s, k));
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [focused]);

  const shown = grouped(c.display);
  const digits = shown.replace(/[^0-9]/g, "").length;
  const scale = digits > 6 ? 6 / digits : 1;
  const clear = c.display !== "0" && !c.fresh ? "C" : "AC";

  const fn = "bg-[#a5a5aa] text-black active:bg-[#d4d4d8]";
  const num = "bg-[#333335] text-white active:bg-[#737378]";
  const op = (o: Op) => (c.op === o && c.fresh ? "bg-white text-[#ff9f0a]" : "bg-[#ff9f0a] text-white active:bg-[#fcc78a]");

  const rows: { k: string; label?: string; cls: string; wide?: boolean }[][] = [
    [
      { k: clear, cls: fn },
      { k: "±", label: "+/−", cls: fn },
      { k: "%", cls: fn },
      { k: "÷", cls: op("÷") },
    ],
    [{ k: "7", cls: num }, { k: "8", cls: num }, { k: "9", cls: num }, { k: "×", cls: op("×") }],
    [{ k: "4", cls: num }, { k: "5", cls: num }, { k: "6", cls: num }, { k: "−", cls: op("−") }],
    [{ k: "1", cls: num }, { k: "2", cls: num }, { k: "3", cls: num }, { k: "+", cls: op("+") }],
    [{ k: "0", cls: num, wide: true }, { k: ".", cls: num }, { k: "=", cls: "bg-[#ff9f0a] text-white active:bg-[#fcc78a]" }],
  ];

  return (
    // The outer box is the size container; sizes inside are relative to its width (cqw), so the keypad scales with the window or phone.
    <div className="@container h-full bg-black">
      <div className="flex h-full flex-col px-[4cqw] pt-2 pb-[max(4cqw,calc(env(safe-area-inset-bottom)+22px))] text-white select-none">
        <button
          onClick={() => key("⌫")}
          aria-live="polite"
          aria-label={t(`Display ${shown}. Tap to delete the last digit.`, `Layar ${shown}. Ketuk untuk menghapus digit terakhir.`)}
          className="flex min-h-0 flex-1 items-end justify-end overflow-hidden px-[2cqw] pb-[1cqw] text-right leading-none font-light tracking-tight tabular-nums"
          style={{ fontSize: `min(${24 * scale}cqw, ${96 * scale}px)` }}
        >
          {shown}
        </button>
        <div className="grid grid-cols-4 gap-[3.2cqw]">
          {rows.flat().map((b) => (
            <button
              key={b.k}
              onClick={() => key(b.k)}
              aria-label={b.k === "⌫" ? t("Delete", "Hapus") : b.label ?? b.k}
              className={`${b.cls} ${b.wide ? "col-span-2 justify-start pl-[8.5cqw]" : "aspect-square justify-center"} flex items-center rounded-full text-[min(9cqw,36px)] font-medium transition-colors duration-150`}
            >
              {b.label ?? b.k}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
