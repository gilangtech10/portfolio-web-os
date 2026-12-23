"use client";

import { useEffect, useState } from "react";
import { contributionLevels, github } from "@/content/activity";
import type { Contributions } from "@/lib/github";

const SNAPSHOT: Contributions = {
  total: github.totalThisYear,
  longestStreakDays: github.longestStreakDays,
  asOf: github.asOf,
  levels: contributionLevels,
  source: "snapshot",
};

/** Live numbers from /api/github (cached server-side); the bundled snapshot until they arrive. */
export function useContributions() {
  const [data, setData] = useState<Contributions>(SNAPSHOT);
  useEffect(() => {
    let alive = true;
    fetch("/api/github")
      .then((r) => (r.ok ? (r.json() as Promise<Contributions>) : null))
      .then((d) => {
        if (alive && d?.levels?.length) setData(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return data;
}
