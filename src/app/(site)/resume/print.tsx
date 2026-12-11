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
