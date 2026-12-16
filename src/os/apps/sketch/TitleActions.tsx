"use client";

import type { ReactNode } from "react";
import { useSketchBridge } from "./bridge";
import { t as tr } from "@/lib/i18n";

function Btn({ label, onClick, disabled, children }: { label: string; onClick?: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button aria-label={label} title={label} disabled={disabled} onClick={onClick} className="grid size-7 place-items-center rounded-md text-muted transition hover:bg-hover hover:text-fg disabled:pointer-events-none disabled:opacity-35">
      {children}
    </button>
  );
}

const svg = (children: ReactNode) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);

/** Undo / redo / clear / export, shown in the Sketch window's title bar. */
export function SketchTitleActions() {
  const { canUndo, canRedo, hasContent, actions } = useSketchBridge();
  return (
    <div className="flex items-center gap-0.5">
      <Btn label={tr("Undo (⌘Z)", "Undo (⌘Z)")} disabled={!canUndo} onClick={actions?.undo}>
        {svg(<><path d="m9 14-5-5 5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></>)}
      </Btn>
      <Btn label={tr("Redo (⇧⌘Z)", "Redo (⇧⌘Z)")} disabled={!canRedo} onClick={actions?.redo}>
        {svg(<><path d="m15 14 5-5-5-5" /><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" /></>)}
      </Btn>
      <Btn label={tr("Clear board", "Kosongkan papan")} disabled={!hasContent} onClick={actions?.clear}>
        {svg(<><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></>)}
      </Btn>
      <button
        onClick={actions?.exportPng}
        disabled={!hasContent}
        className="ml-1 flex items-center gap-1.5 rounded-md bg-accent px-2.5 py-1 text-[12px] font-semibold text-accent-ink transition hover:opacity-90 disabled:opacity-40"
      >
        {svg(<><path d="M12 4v11" /><path d="m7 10 5 5 5-5" /><path d="M5 20h14" /></>)}
        PNG
      </button>
    </div>
  );
}
