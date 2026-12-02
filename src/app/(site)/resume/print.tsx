"use client";

import { useEffect } from "react";

/** Opening /resume#print triggers the browser's "Save as PDF" dialog. */
export function PrintOnHash() {
  useEffect(() => {
    if (window.location.hash === "#print") {
      const t = setTimeout(() => window.print(), 600);
      return () => clearTimeout(t);
    }
  }, []);
  return null;
}

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-1.5 text-[13px] font-medium text-fg hover:bg-hover"
    >
      ↓ Download CV (PDF)
    </button>
  );
}
