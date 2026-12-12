"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { accents, useOS, useSettings, wallpapers, type ThemePref, type Win } from "../store";
import { WIDGETS_MIN_W, placeWidgets, widgetList, type WidgetId } from "../widgetLayout";
import { formatTime, useMediaQuery, useNow, useViewport } from "../hooks";
import { I, AppIcon } from "../icons";
import { profile } from "@/content/profile";
import { Segmented } from "../ui";

type Pane = "appearance" | "accessibility" | "wallpaper" | "desktop" | "widgets" | "time" | "about";

const panes: { id: Pane; label: string; color: string; icon: ReactNode }[] = [
  { id: "appearance", label: "Appearance", color: "#1d1d1f", icon: <I.monitor size={13} /> },
  { id: "accessibility", label: "Accessibility", color: "#0a84ff", icon: <I.person size={13} /> },
  { id: "wallpaper", label: "Wallpaper", color: "#32ade6", icon: <I.sparkle size={13} /> },
  { id: "desktop", label: "Desktop & Dock", color: "#0a84ff", icon: <I.grid size={13} /> },
  { id: "widgets", label: "Widgets", color: "#ff9f0a", icon: <I.star size={13} /> },
  { id: "time", label: "Date, Time & Units", color: "#5e5ce6", icon: <I.clock size={13} /> },
  { id: "about", label: "About", color: "#8e8e93", icon: <I.sidebar size={13} /> },
];

/** What the search finds. `row` is the label of the row to point out; without one it just opens the pane. */
const searchable: { pane: Pane; title: string; row?: string; words?: string }[] = [
  { pane: "appearance", title: "Appearance", row: "Appearance", words: "dark light auto theme mode night" },
  { pane: "appearance", title: "Accent colour", row: "Accent colour", words: "color highlight" },
  { pane: "accessibility", title: "Reduce motion", row: "Reduce motion", words: "animation accessibility" },
  { pane: "accessibility", title: "Reduce transparency", row: "Reduce transparency", words: "blur glass solid accessibility performance slow" },
  { pane: "accessibility", title: "Text size", row: "Text size", words: "font zoom bigger larger reading accessibility" },
  { pane: "wallpaper", title: "Wallpaper", words: `background desktop picture ${wallpapers.map((w) => w.name).join(" ")}` },
  { pane: "desktop", title: "Dock size", row: "Size", words: "icons" },
  { pane: "desktop", title: "Dock magnification", row: "Magnification", words: "zoom grow hover" },
  { pane: "desktop", title: "Hide the Dock", row: "Automatically hide the Dock", words: "automatically autohide show" },
  { pane: "desktop", title: "Minimize windows using", row: "Minimize windows using", words: "genie scale effect animation minimise" },
  { pane: "desktop", title: "Play intro on every visit", row: "Play intro on every visit", words: "boot lock screen" },
  { pane: "desktop", title: "Clean up desktop icons", row: "Desktop icons", words: "arrange sort" },
  { pane: "desktop", title: "Replay intro", row: "Replay intro", words: "boot screen" },
  { pane: "desktop", title: "Reset all settings", row: "Reset all settings", words: "default clear erase" },
  { pane: "widgets", title: "Widgets", words: `show hide remove style ${widgetList.map((w) => w.name).join(" ")}` },
  { pane: "time", title: "24-hour time", row: "24-hour time", words: "clock am pm hours" },
  { pane: "time", title: "Temperature", row: "Temperature", words: "celsius fahrenheit weather degrees units" },
  { pane: "about", title: "About", words: "version built with stack" },
];

/** The search field, with what it finds in place of `children`. */
function Search({ onPick, children }: { onPick: (pane: Pane, row?: string) => void; children: ReactNode }) {
  const [q, setQ] = useState("");
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = searchable.filter((s) => terms.every((t) => `${s.title} ${s.words ?? ""}`.toLowerCase().includes(t)));
  const pick = (s: (typeof searchable)[number] | undefined) => s && onPick(s.pane, s.row);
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
          placeholder="Search"
          aria-label="Search settings"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-fg outline-none placeholder:text-faint"
        />
        {q && (
          <button onClick={() => setQ("")} aria-label="Clear search" className="hover:text-fg">
            <I.x size={12} />
          </button>
        )}
      </label>
      {!terms.length && children}
      {terms.length > 0 &&
        found.map((s) => (
          <button key={s.title} onClick={() => pick(s)} className="mb-px block w-full rounded-md px-2 py-1 text-left hover:bg-hover">
            <span className="block text-[13px] text-fg">{s.title}</span>
            <span className="block text-[11px] text-muted">{panes.find((p) => p.id === s.pane)!.label}</span>
          </button>
        ))}
      {terms.length > 0 && !found.length && <p className="px-2 py-3 text-[12.5px] text-muted">No settings match “{q}”.</p>}
    </>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div data-setting={label} className="flex items-center justify-between gap-x-6 gap-y-2 px-4 py-3 max-sm:flex-wrap">
      <div className="max-sm:flex-[1_1_55%]">
        <div className="text-[13px] text-fg">{label}</div>
        {hint && <div className="text-[11.5px] text-muted">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative h-[22px] w-[38px] shrink-0 rounded-full transition disabled:opacity-50 ${on ? "bg-accent" : "bg-black/15 dark:bg-white/20"}`}
    >
      <span className={`absolute top-[2px] size-[18px] rounded-full bg-white shadow transition-all ${on ? "left-[18px]" : "left-[2px]"}`} />
    </button>
  );
}

function Group({ children }: { children: ReactNode }) {
  return <div className="divide-y divide-line rounded-xl border border-line bg-win-2/60">{children}</div>;
}

function WidgetsPane() {
  const s = useSettings();
  const { vw, vh } = useViewport();
  const { noRoom } = placeWidgets(s.hiddenWidgets, vh);
  const desktop = vw >= 768;
  const tooNarrow = desktop && vw < WIDGETS_MIN_W;
  const set = (id: WidgetId, on: boolean) => s.update({ hiddenWidgets: on ? s.hiddenWidgets.filter((w) => w !== id) : [...s.hiddenWidgets, id] });

  return (
    <div className="space-y-5">
      {desktop && (
        <Group>
          <Row label="Show widgets" hint={tooNarrow ? "Make the browser wider to see them" : "On the left side of the desktop"}>
            <Toggle label="Show widgets" on={s.showWidgets} onChange={(v) => s.update({ showWidgets: v })} />
          </Row>
          <Row label="Widget style" hint="Automatic fades their colours while a window is active">
            <Segmented
              size="sm"
              value={s.dimWidgets ? "auto" : "colour"}
              options={[
                { value: "auto", label: "Automatic" },
                { value: "colour", label: "Full Colour" },
              ]}
              onChange={(v) => s.update({ dimWidgets: v === "auto" })}
            />
          </Row>
        </Group>
      )}
      <Group>
        {/* A phone has the profile on its home screen instead. */}
        {widgetList
          .filter((w) => desktop || w.id !== "profile")
          .map((w) => (
            <Row key={w.id} label={w.name} hint={desktop && s.showWidgets && !tooNarrow && noRoom.includes(w.id) ? "No room on this screen. Turn another one off to see it" : w.hint}>
              <Toggle label={w.name} on={!s.hiddenWidgets.includes(w.id)} onChange={(v) => set(w.id, v)} />
            </Row>
          ))}
      </Group>
      <p className="text-[12px] text-muted">{desktop ? "You can also right-click a widget to remove it." : "Shown on the Today page, left of the home screen."}</p>
    </div>
  );
}

function AccessibilityPane() {
  const s = useSettings();
  const systemMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <div className="space-y-5">
      <Group>
        <Row label="Reduce motion" hint={systemMotion ? "Your device already asks for this, so it is on" : "Windows, menus and the Dock change without moving"}>
          <Toggle label="Reduce motion" on={s.reduceMotion || systemMotion} disabled={systemMotion} onChange={(v) => s.update({ reduceMotion: v })} />
        </Row>
        <Row label="Reduce transparency" hint="Solid surfaces instead of frosted glass. Also easier on a slow computer">
          <Toggle label="Reduce transparency" on={s.reduceTransparency} onChange={(v) => s.update({ reduceTransparency: v })} />
        </Row>
      </Group>
      <Group>
        <Row label="Text size" hint="For apps you read in, such as Projects, Résumé and Mail">
          <Segmented
            size="sm"
            value={String(s.textSize)}
            options={[
              { value: "1", label: "Default" },
              { value: "1.12", label: "Large" },
              { value: "1.25", label: "Larger" },
            ]}
            onChange={(v) => s.update({ textSize: Number(v) })}
          />
        </Row>
      </Group>
    </div>
  );
}

function TimePane() {
  const s = useSettings();
  const now = useNow(1000);
  return (
    <div className="space-y-5">
      <Group>
        <Row label="24-hour time" hint={now ? `It is ${formatTime(now)} where you are` : undefined}>
          <Toggle label="24-hour time" on={s.clock24} onChange={(v) => s.update({ clock24: v })} />
        </Row>
        <Row label="Temperature" hint="In the Weather app, the widget and the menu bar">
          <Segmented
            size="sm"
            value={s.fahrenheit ? "f" : "c"}
            options={[
              { value: "c", label: "°C" },
              { value: "f", label: "°F" },
            ]}
            onChange={(v) => s.update({ fahrenheit: v === "f" })}
          />
        </Row>
      </Group>
    </div>
  );
}

/** Opened with a pane's name ("widgets"), it goes straight there. */
const paneOf = (win: Win) => panes.find((p) => p.id === win.payload)?.id;

export function SettingsApp({ win }: { win: Win }) {
  const [pane, setPane] = useState<Pane>(paneOf(win) ?? "appearance");
  const [seenNonce, setSeenNonce] = useState(win.nonce);
  if (seenNonce !== win.nonce) {
    setSeenNonce(win.nonce);
    setPane(paneOf(win) ?? pane);
  }
  const s = useSettings();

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
      <aside className="os-scroll floating w-52 shrink-0 p-2 max-sm:hidden">
        <div data-titlebar className="-mx-2 -mt-2 h-11 max-md:hidden" />
        <div className="mb-3 flex items-center gap-2.5 rounded-lg p-2">
          <div className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-[#5b5bd6] to-[#2b1d5c] text-[13px] font-bold text-white">{profile.initials}</div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold text-fg">{profile.name}</div>
            <div className="text-[11px] text-muted">Visitor session</div>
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
        <h2 data-titlebar className="flex h-13 shrink-0 items-center px-7 text-[17px] font-bold text-fg max-sm:px-4">
          {panes.find((p) => p.id === pane)!.label}
        </h2>
        <div ref={page} className="os-scroll min-h-0 flex-1 px-7 pt-1 pb-6 max-sm:px-4">
          <div className="sm:hidden">
            <Search onPick={goTo}>
              <div className="mb-4 flex flex-wrap gap-1">
                {panes.map((p) => (
                  <button key={p.id} onClick={() => setPane(p.id)} className={`rounded-md px-2 py-1 text-[12px] ${pane === p.id ? "bg-accent text-accent-ink" : "text-muted"}`}>
                    {p.label}
                  </button>
                ))}
              </div>
            </Search>
          </div>

          {pane === "appearance" && (
            <div className="space-y-6">
              <Group>
                <div data-setting="Appearance" className="px-4 py-4">
                  <div className="mb-3 text-[13px] text-fg">Appearance</div>
                  <div className="flex gap-4">
                    {(["light", "dark", "auto"] as ThemePref[]).map((t) => (
                      <button key={t} onClick={() => s.update({ theme: t })} className="group flex flex-col items-center gap-1.5">
                        <span
                          className={`relative block h-[60px] w-[88px] overflow-hidden rounded-lg border-[3px] transition ${s.theme === t ? "border-accent" : "border-transparent group-hover:border-line-strong"}`}
                          style={{
                            background:
                              t === "light" ? "linear-gradient(135deg,#dbeafe,#f5f5f7)" : t === "dark" ? "linear-gradient(135deg,#1e293b,#0b0b0d)" : "linear-gradient(90deg,#dbeafe 0 50%,#0f172a 50% 100%)",
                          }}
                        >
                          <span className={`absolute top-2 left-2 h-[34px] w-[54px] rounded-[5px] shadow ${t === "dark" ? "bg-[#2c2c2e]" : "bg-white"}`}>
                            <span className="absolute top-1.5 left-1.5 flex gap-0.5">
                              <i className="size-1.5 rounded-full bg-[#ff5f57]" />
                              <i className="size-1.5 rounded-full bg-[#febc2e]" />
                              <i className="size-1.5 rounded-full bg-[#28c840]" />
                            </span>
                            <span className="absolute bottom-1.5 left-1.5 h-1.5 w-6 rounded-full" style={{ background: s.accent }} />
                          </span>
                        </span>
                        <span className={`text-[12px] capitalize ${s.theme === t ? "font-semibold text-fg" : "text-muted"}`}>{t}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div data-setting="Accent colour" className="px-4 py-4">
                  <div className="mb-3 text-[13px] text-fg">Accent colour</div>
                  <div className="flex flex-wrap gap-2.5">
                    {accents.map((a) => (
                      <button
                        key={a.value}
                        title={a.name}
                        aria-label={`Accent ${a.name}`}
                        onClick={() => s.update({ accent: a.value })}
                        className="grid size-6 place-items-center rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.15)]"
                        style={{ background: a.value }}
                      >
                        {s.accent === a.value && <span className="size-2 rounded-full bg-white" />}
                      </button>
                    ))}
                  </div>
                </div>
              </Group>
              <p className="text-[12px] leading-relaxed text-muted">
                Design rule: the shell stays restrained: app icons, case-study colours and primary actions keep their contrast. Every choice is saved on this device.
              </p>
            </div>
          )}

          {pane === "wallpaper" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {wallpapers.map((w) => (
                  <button key={w.id} onClick={() => s.update({ wallpaper: w.id })} className="group text-left">
                    <span className={`relative block aspect-[16/10] overflow-hidden rounded-xl border-[3px] transition ${s.wallpaper === w.id ? "border-accent" : "border-transparent group-hover:border-line-strong"}`}>
                      <span className={`wp wp-thumb wp-${w.id}`} />
                    </span>
                    <span className="mt-1.5 block text-[12.5px] font-medium text-fg">{w.name}</span>
                    <span className="block text-[11px] text-muted">{w.note}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {pane === "desktop" && (
            <div className="space-y-5">
              <Group>
                <Row label="Size" hint="Dock icon size">
                  <input type="range" min={40} max={68} value={s.dockSize} onChange={(e) => s.update({ dockSize: Number(e.target.value) })} className="w-40 accent-[var(--accent)]" />
                </Row>
                <Row label="Magnification" hint="Icons grow as the pointer passes over them">
                  <Toggle label="Magnification" on={s.magnify} onChange={(v) => s.update({ magnify: v })} />
                </Row>
                <Row label="Automatically hide the Dock" hint="Move the pointer to the bottom of the screen to see it">
                  <Toggle label="Automatically hide the Dock" on={s.dockAutoHide} onChange={(v) => s.update({ dockAutoHide: v })} />
                </Row>
                <Row label="Minimize windows using" hint="Hold Shift while minimizing for slow motion">
                  <Segmented
                    size="sm"
                    value={s.minimizeEffect}
                    options={[
                      { value: "genie", label: "Genie Effect" },
                      { value: "scale", label: "Scale Effect" },
                    ]}
                    onChange={(v) => s.update({ minimizeEffect: v })}
                  />
                </Row>
              </Group>
              <Group>
                <Row label="Play intro on every visit" hint="Boot screen, then the lock screen">
                  <Toggle label="Play intro" on={s.introEveryVisit} onChange={(v) => s.update({ introEveryVisit: v })} />
                </Row>
                <Row label="Desktop icons" hint="Put the icons back in their columns">
                  <button onClick={() => s.update({ iconPositions: {} })} className="rounded-md border border-line-strong px-2.5 py-1 text-[12px] text-fg hover:bg-hover">
                    Clean Up
                  </button>
                </Row>
              </Group>
              <Group>
                <Row label="Replay intro" hint="Watch the boot sequence again">
                  <button onClick={() => useOS.getState().replayIntro()} className="rounded-md border border-line-strong px-2.5 py-1 text-[12px] text-fg hover:bg-hover">
                    Replay
                  </button>
                </Row>
                <Row label="Reset all settings" hint="Theme, wallpaper, dock, drafts and sent items">
                  <button onClick={() => s.reset()} className="rounded-md border border-[#ff453a]/40 px-2.5 py-1 text-[12px] text-[#ff453a] hover:bg-[#ff453a]/10">
                    Reset
                  </button>
                </Row>
              </Group>
            </div>
          )}

          {pane === "widgets" && <WidgetsPane />}
          {pane === "accessibility" && <AccessibilityPane />}
          {pane === "time" && <TimePane />}

          {pane === "about" && (
            <div className="space-y-5">
              <div className="flex flex-col items-center gap-2 rounded-xl border border-line bg-win-2/60 py-8 text-center">
                <AppIcon app="system" size={72} />
                <div className="mt-2 text-lg font-bold text-fg">{profile.osName}</div>
                <div className="text-[12px] text-muted">Version 26.1 (Jakarta)</div>
              </div>
              <Group>
                {[
                  ["Built with", "Next.js 16 · React 19 · TypeScript"],
                  ["Styling", "Tailwind CSS 4 · Motion"],
                  ["State", "Zustand (persisted to localStorage)"],
                  ["Backend", "Route Handlers · Zod validation"],
                  ["Weather", "Open-Meteo API"],
                ].map(([k, v]) => (
                  <Row key={k} label={k}>
                    <span className="text-right text-[12.5px] text-muted">{v}</span>
                  </Row>
                ))}
              </Group>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
