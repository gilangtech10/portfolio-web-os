"use client";

import { motion, useMotionValueEvent, useTransform } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { buildIndex, webResult, type Result } from "../Spotlight";
import { useOS } from "../store";
import type { AppId } from "../meta";
import { AppIcon, I } from "../icons";
import { usePan } from "./gesture";
import { visibleStack } from "./history";
import { useHome } from "./home";
import { NotificationCenter } from "./NotificationCenter";
import { ControlCenter } from "./ControlCenter";
import { beginPull, closeSheet, closeSheetThen, settlePull, sheetProgress, useSheet, type SheetKind } from "./sheets";

const SEARCH_ID = "mobile-search";

/** Focus the search field now, inside the tap or touch that opened it, so phones bring up the keyboard. */
export function focusSearch() {
  document.getElementById(SEARCH_ID)?.focus();
}

/** Tap the Search pill: open Search and put the cursor in it straight away. */
export function openSearchFromTap() {
  flushSync(() => beginPull("search"));
  settlePull(true);
  focusSearch();
}

/** Whichever panel is pulled down, plus Esc and the strip along the top edge that pulls them. */
export function Panels() {
  const sheet = useSheet((s) => s.sheet);

  useEffect(() => {
    if (!sheet) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSheet();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [sheet]);

  return (
    <>
      <TopEdge />
      {sheet === "search" && <MobileSearch />}
      {sheet === "notifications" && <NotificationCenter />}
      {sheet === "control" && <ControlCenter />}
    </>
  );
}

/**
 * The top edge: pull down from the left for Notification Centre, from the
 * right for Control Centre. On the home screen it is the status bar; inside an
 * app it is the notch area (there is none in a browser tab, only in the
 * installed app).
 */
function TopEdge() {
  const appOpen = useOS((s) => visibleStack(s.windows).length > 0);
  const editing = useHome((s) => s.editing);
  const sheet = useSheet((s) => s.sheet);
  // The strip must stay in place while it is being pulled: it holds the finger until it lets go.
  const [pulling, setPulling] = useState(false);
  // Notification Centre slides down with its edge under the finger; Control Centre fades in over a shorter pull.
  const travel = () => window.innerHeight * (useSheet.getState().sheet === "notifications" ? 1 : 0.45);
  const pan = usePan({
    onStart: ({ x }) => {
      setPulling(true);
      beginPull((x < window.innerWidth * 0.6 ? "notifications" : "control") satisfies SheetKind);
    },
    onMove: ({ dy }) => sheetProgress.set(Math.max(0, Math.min(1, dy / travel()))),
    onEnd: ({ vy }) => {
      setPulling(false);
      const p = sheetProgress.get();
      settlePull(p > 0.3 || vy > 0.35, (vy * 1000) / travel());
    },
  });
  if (editing) return null;
  return (
    <div
      {...pan}
      aria-hidden
      className={`absolute inset-x-0 top-0 z-[58] touch-none ${appOpen ? "h-[env(safe-area-inset-top)]" : "h-[calc(2.75rem+env(safe-area-inset-top))]"} ${sheet && !pulling ? "pointer-events-none" : ""}`}
    />
  );
}

/* ───────────────────────── Search ───────────────────────── */

function MobileSearch() {
  const [q, setQ] = useState("");
  const index = useMemo(() => buildIndex(), []);
  const input = useRef<HTMLInputElement>(null);
  const y = useTransform(sheetProgress, [0, 1], [-30, 0]);

  // Pulled open without a tap that could focus it (a slow drag): focus once it settles.
  useMotionValueEvent(sheetProgress, "animationComplete", () => {
    if (sheetProgress.get() === 1 && document.activeElement !== input.current) input.current?.focus();
  });

  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const results = terms.length ? index.filter((r) => terms.every((t) => `${r.keywords} ${r.title}`.toLowerCase().includes(t))).slice(0, 20).concat(webResult(q)) : [];
  const apps = index.filter((r) => r.group === "Applications").slice(0, 8);
  const suggested = index.filter((r) => r.group === "Projects" || r.group === "Actions").slice(0, 6);

  const choose = (r: Result) => {
    input.current?.blur();
    closeSheetThen(r.run);
  };

  return (
    <motion.div className="absolute inset-0 z-[65] text-white" style={{ opacity: sheetProgress }} role="dialog" aria-label="Search">
      <div className="absolute inset-0 bg-[rgba(10,10,16,.5)] backdrop-blur-2xl" onClick={() => closeSheet()} />
      <motion.div className="relative flex h-full flex-col px-4 pt-[calc(env(safe-area-inset-top)+12px)]" style={{ y }}>
        <div className="flex items-center gap-3">
          <label className="flex h-11 flex-1 items-center gap-2 rounded-xl bg-white/20 px-3">
            <I.search size={18} className="shrink-0 text-white/70" />
            <input
              id={SEARCH_ID}
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && results[0]) choose(results[0]);
              }}
              type="search"
              enterKeyHint="go"
              autoComplete="off"
              placeholder="Search projects, notes, apps"
              aria-label="Search"
              className="min-w-0 flex-1 bg-transparent text-[17px] text-white outline-none placeholder:text-white/55"
            />
          </label>
          <button onClick={() => closeSheet()} className="text-[16px] font-medium text-white active:opacity-50">
            Cancel
          </button>
        </div>

        <div className="os-scroll -mx-4 mt-4 min-h-0 flex-1 overscroll-contain px-4 pb-10" onClick={(e) => e.target === e.currentTarget && closeSheet()}>
          {terms.length === 0 ? (
            <>
              <div className="mb-2 text-[13px] font-semibold text-white/70">Apps</div>
              <div className="grid grid-cols-4 gap-y-4 rounded-[20px] bg-white/15 p-3">
                {apps.map((r) => (
                  <button key={r.id} onClick={() => choose(r)} className="flex flex-col items-center gap-1.5 active:scale-95">
                    <AppIcon app={r.id.slice("app:".length) as AppId} size={52} />
                    <span className="max-w-full truncate text-[11px]">{r.title === "System Settings" ? "Settings" : r.title}</span>
                  </button>
                ))}
              </div>
              <div className="mt-5 mb-2 text-[13px] font-semibold text-white/70">Suggestions</div>
              <ResultList results={suggested} onChoose={choose} />
            </>
          ) : results.length ? (
            <ResultList results={results} onChoose={choose} grouped />
          ) : (
            <p className="pt-10 text-center text-[15px] text-white/65">No results for “{q}”.</p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function ResultList({ results, onChoose, grouped = false }: { results: Result[]; onChoose: (r: Result) => void; grouped?: boolean }) {
  return (
    <div>
      {results.map((r, i) => {
        const header = grouped && (i === 0 || results[i - 1].group !== r.group) ? r.group : null;
        return (
          <div key={r.id}>
            {header && <div className={`mb-2 text-[13px] font-semibold text-white/70 ${i ? "mt-5" : ""}`}>{header}</div>}
            <button onClick={() => onChoose(r)} className="flex w-full items-center gap-3 rounded-xl px-1 py-2 text-left active:bg-white/15">
              <span className="grid size-[30px] shrink-0 place-items-center">{r.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15.5px] font-medium">{r.title}</span>
                <span className="block truncate text-[12.5px] text-white/65">{r.subtitle}</span>
              </span>
              <I.chevronRight size={16} className="shrink-0 text-white/40" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
