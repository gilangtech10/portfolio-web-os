"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { I } from "../../icons";
import { LargeTitle, ListGroup, ListRow, RowIcon, SearchField } from "../../mobile/List";
import { useOS, useSettings, wallpapers, type Win } from "../../store";
import { Avatar } from "../../ui";
import { PaneContent, panes, searchable, type Pane } from "./panes";

/* Settings on the phone: a list of groups, and each pane on a screen of its own. */

/** There is no desktop and no Dock here; what is left of that pane is called General, as on a phone. */
const label = (id: Pane) => (id === "desktop" ? "General" : panes.find((p) => p.id === id)!.label);

/** Opens a pane, and points out one of its rows ("accessibility#Text size"). */
const openPane = (id: Pane, row?: string) => useOS.getState().open("setting", row ? `${id}#${row}` : id, label(id));

const DESKTOP_ONLY = ["Dock size", "Dock magnification", "Hide the Dock", "Minimize windows using", "Clean up desktop icons"];

export function PhoneSettings({ win }: { win: Win }) {
  const s = useSettings();
  const [q, setQ] = useState("");

  // Opened for one pane ("widgets"): go on to it.
  const asked = panes.find((p) => p.id === win.payload)?.id;
  const { nonce } = win;
  useEffect(() => {
    if (asked) openPane(asked);
  }, [asked, nonce]);

  const value: Partial<Record<Pane, string>> = {
    appearance: s.theme === "auto" ? "Auto" : s.theme === "dark" ? "Dark" : "Light",
    wallpaper: wallpapers.find((w) => w.id === s.wallpaper)?.name,
  };
  const row = (id: Pane) => {
    const p = panes.find((x) => x.id === id)!;
    return <ListRow key={id} icon={<RowIcon color={id === "desktop" ? "#8e8e93" : p.color}>{id === "desktop" ? <I.gear size={18} /> : p.icon}</RowIcon>} title={label(id)} value={value[id]} onClick={() => openPane(id)} />;
  };

  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = searchable.filter((x) => !DESKTOP_ONLY.includes(x.title) && terms.every((t) => `${x.title} ${x.words ?? ""}`.toLowerCase().includes(t)));

  return (
    <div className="os-scroll h-full px-4 pb-14">
      <LargeTitle>Settings</LargeTitle>
      <SearchField value={q} onChange={setQ} label="Search settings" />
      {terms.length ? (
        found.length ? (
          <ListGroup>
            {found.map((x) => (
              <ListRow key={x.title} title={x.title} sub={label(x.pane)} onClick={() => openPane(x.pane, x.row)} />
            ))}
          </ListGroup>
        ) : (
          <p className="pt-16 text-center text-[16px] text-muted">No results for “{q}”</p>
        )
      ) : (
        <>
          <ListGroup>
            <button onClick={() => useOS.getState().open("about")} className="flex w-full items-center gap-3.5 p-4 text-left active:bg-hover">
              <Avatar size={60} className="rounded-full! bg-gradient-to-b from-[#dbe7f5] to-[#b4c9e2]" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[20px] font-semibold text-fg">{profile.name}</span>
                <span className="block text-[14px] text-muted">{profile.role}, the owner of this phone</span>
              </span>
              <I.chevronRight size={15} strokeWidth={2.4} className="text-faint" />
            </button>
          </ListGroup>
          <ListGroup>{(["appearance", "wallpaper", "widgets"] as const).map(row)}</ListGroup>
          <ListGroup>{(["accessibility", "time"] as const).map(row)}</ListGroup>
          <ListGroup footer="Every choice is saved on this device only.">{(["desktop", "about"] as const).map(row)}</ListGroup>
        </>
      )}
    </div>
  );
}

export function SettingScreen({ payload }: { payload: string }) {
  const [pane, goal] = payload.split("#") as [Pane, string | undefined];
  const page = useRef<HTMLDivElement>(null);

  // Found by searching: light the row up for a moment.
  useEffect(() => {
    const el = goal && page.current?.querySelector<HTMLElement>(`[data-setting="${goal}"]`);
    if (!el || !page.current) return;
    page.current.scrollTop += el.getBoundingClientRect().top - page.current.getBoundingClientRect().top - 120;
    const lit = "color-mix(in srgb, var(--accent) 28%, transparent)";
    el.animate([{ backgroundColor: lit }, { backgroundColor: lit, offset: 0.6 }, { backgroundColor: "transparent" }], 2000);
  }, [goal]);

  return (
    <div ref={page} className="os-scroll h-full px-4 pt-2 pb-14">
      <PaneContent pane={pane} />
    </div>
  );
}
