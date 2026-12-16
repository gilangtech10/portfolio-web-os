"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { type Win } from "../store";
import { useMediaQuery } from "../hooks";
import { I } from "../icons";
import { profile } from "@/content/profile";
import { PaneContent, panes, searchable, type Pane } from "./settings/panes";
import { PhoneSettings } from "./settings/Phone";
import { t } from "@/lib/i18n";

/** The search field, with what it finds in place of `children`. */
function Search({ onPick, children }: { onPick: (pane: Pane, row?: string) => void; children: ReactNode }) {
  const [q, setQ] = useState("");
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = searchable().filter((s) => s.key !== "assist" && terms.every((w) => `${s.title} ${s.words ?? ""}`.toLowerCase().includes(w)));
  const pick = (s: ReturnType<typeof searchable>[number] | undefined) => s && onPick(s.pane, s.row);
  return (
    <>
      <label className="mb-2 flex capsule h-7 items-center gap-1.5 px-2.5 text-muted focus-within:ring-2 focus-within:ring-accent">
        <I.search size={13} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") pick(found[0]);
            else if (e.key === "Escape") setQ("");
          }}
          placeholder={t("Search", "Cari")}
          aria-label={t("Search settings", "Cari pengaturan")}
          className="min-w-0 flex-1 bg-transparent text-[13px] text-fg outline-none placeholder:text-faint"
        />
        {q && (
          <button onClick={() => setQ("")} aria-label={t("Clear search", "Hapus pencarian")} className="hover:text-fg">
            <I.x size={12} />
          </button>
        )}
      </label>
      {!terms.length && children}
      {terms.length > 0 &&
        found.map((s) => (
          <button key={s.key} onClick={() => pick(s)} className="mb-px block w-full rounded-md px-2 py-1 text-left hover:bg-hover">
            <span className="block text-[13px] text-fg">{s.title}</span>
            <span className="block text-[11px] text-muted">{panes.find((p) => p.id === s.pane)!.label}</span>
          </button>
        ))}
      {terms.length > 0 && !found.length && <p className="px-2 py-3 text-[12.5px] text-muted">{t(`No settings match “${q}”.`, `Tidak ada pengaturan yang cocok dengan “${q}”.`)}</p>}
    </>
  );
}

/** Opened with a pane's name ("widgets"), it goes straight there. */
const paneOf = (win: Win) => panes.find((p) => p.id === win.payload)?.id;

export function SettingsApp({ win }: { win: Win }) {
  const phone = useMediaQuery("(max-width: 767px)");
  return phone ? <PhoneSettings win={win} /> : <DesktopSettings win={win} />;
}

function DesktopSettings({ win }: { win: Win }) {
  const [pane, setPane] = useState<Pane>(paneOf(win) ?? "appearance");
  const [seenNonce, setSeenNonce] = useState(win.nonce);
  if (seenNonce !== win.nonce) {
    setSeenNonce(win.nonce);
    setPane(paneOf(win) ?? pane);
  }

  // A setting picked from the search: bring its row into view and light it up for a moment.
  const page = useRef<HTMLDivElement>(null);
  const [goal, setGoal] = useState<{ row: string } | null>(null);
  useEffect(() => {
    const row = goal && page.current?.querySelector<HTMLElement>(`[data-setting="${goal.row}"]`);
    if (!row || !page.current) return;
    page.current.scrollTop += row.getBoundingClientRect().top - page.current.getBoundingClientRect().top - 90;
    const lit = "color-mix(in srgb, var(--accent) 28%, transparent)";
    row.animate([{ backgroundColor: lit }, { backgroundColor: lit, offset: 0.45 }, { backgroundColor: "transparent" }], 1600);
  }, [goal]);
  const goTo = (to: Pane, row?: string) => {
    setPane(to);
    setGoal(row ? { row } : null);
  };

  return (
    <div className="flex h-full">
      <aside className="os-scroll floating w-52 shrink-0 p-2">
        <div data-titlebar className="-mx-2 -mt-2 h-11" />
        <div className="mb-3 flex items-center gap-2.5 rounded-lg p-2">
          <div className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-[#5b5bd6] to-[#2b1d5c] text-[13px] font-bold text-white">{profile.initials}</div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold text-fg">{profile.name}</div>
            <div className="text-[11px] text-muted">{t("Visitor session", "Sesi pengunjung")}</div>
          </div>
        </div>
        <Search onPick={goTo}>
          {panes.map((p) => (
            <button
              key={p.id}
              onClick={() => setPane(p.id)}
              className={`mb-px flex w-full items-center gap-2 rounded-lg px-2 py-[5px] text-left text-[13px] ${pane === p.id ? "bg-accent text-accent-ink" : "text-fg hover:bg-hover"}`}
            >
              <span className="grid size-5 place-items-center rounded-[5px] text-white" style={{ background: p.color }}>
                {p.icon}
              </span>
              {p.label}
            </button>
          ))}
        </Search>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <h2 data-titlebar className="flex h-13 shrink-0 items-center px-7 text-[17px] font-bold text-fg">
          {panes.find((p) => p.id === pane)!.label}
        </h2>
        <div ref={page} className="os-scroll min-h-0 flex-1 px-7 pt-1 pb-6">
          <PaneContent pane={pane} />
        </div>
      </div>
    </div>
  );
}
