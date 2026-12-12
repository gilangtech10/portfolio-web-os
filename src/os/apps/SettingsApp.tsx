"use client";

import { useState, type ReactNode } from "react";
import { accents, useOS, useSettings, wallpapers, type ThemePref, type Win } from "../store";
import { WIDGETS_MIN_W, placeWidgets, widgetList, type WidgetId } from "../widgetLayout";
import { useViewport } from "../hooks";
import { I, AppIcon } from "../icons";
import { profile } from "@/content/profile";
import { Segmented } from "../ui";

type Pane = "appearance" | "wallpaper" | "desktop" | "widgets" | "about";

const panes: { id: Pane; label: string; color: string; icon: ReactNode }[] = [
  { id: "appearance", label: "Appearance", color: "#1d1d1f", icon: <I.monitor size={13} /> },
  { id: "wallpaper", label: "Wallpaper", color: "#32ade6", icon: <I.sparkle size={13} /> },
  { id: "desktop", label: "Desktop & Dock", color: "#0a84ff", icon: <I.grid size={13} /> },
  { id: "widgets", label: "Widgets", color: "#ff9f0a", icon: <I.star size={13} /> },
  { id: "about", label: "About", color: "#8e8e93", icon: <I.sidebar size={13} /> },
];

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 px-4 py-3">
      <div>
        <div className="text-[13px] text-fg">{label}</div>
        {hint && <div className="text-[11.5px] text-muted">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-[22px] w-[38px] shrink-0 rounded-full transition ${on ? "bg-accent" : "bg-black/15 dark:bg-white/20"}`}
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
      <h2 className="text-xl font-bold text-fg">Widgets</h2>
      {desktop && (
        <Group>
          <Row label="Show widgets" hint={tooNarrow ? "Make the browser wider to see them" : "On the right side of the desktop"}>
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

  return (
    <div className="flex h-full">
      <aside className="os-scroll w-52 shrink-0 border-r border-line bg-sidebar p-2.5 max-sm:hidden">
        <div className="mb-3 flex items-center gap-2.5 rounded-lg p-2">
          <div className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-[#5b5bd6] to-[#2b1d5c] text-[13px] font-bold text-white">{profile.initials}</div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold text-fg">{profile.name}</div>
            <div className="text-[11px] text-muted">Visitor session</div>
          </div>
        </div>
        {panes.map((p) => (
          <button
            key={p.id}
            onClick={() => setPane(p.id)}
            className={`mb-px flex w-full items-center gap-2 rounded-md px-2 py-[5px] text-left text-[13px] ${pane === p.id ? "bg-accent text-accent-ink" : "text-fg hover:bg-hover"}`}
          >
            <span className="grid size-5 place-items-center rounded-[5px] text-white" style={{ background: p.color }}>
              {p.icon}
            </span>
            {p.label}
          </button>
        ))}
      </aside>

      <div className="os-scroll min-w-0 flex-1 px-7 py-6">
        <div className="mb-4 flex flex-wrap gap-1 sm:hidden">
          {panes.map((p) => (
            <button key={p.id} onClick={() => setPane(p.id)} className={`rounded-md px-2 py-1 text-[12px] ${pane === p.id ? "bg-accent text-accent-ink" : "text-muted"}`}>
              {p.label}
            </button>
          ))}
        </div>

        {pane === "appearance" && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-fg">Appearance</h2>
            <Group>
              <div className="px-4 py-4">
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
              <div className="px-4 py-4">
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
            <h2 className="text-xl font-bold text-fg">Wallpaper</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {wallpapers.map((w) => (
                <button key={w.id} onClick={() => s.update({ wallpaper: w.id })} className="group text-left">
                  <span className={`relative block aspect-[16/10] overflow-hidden rounded-xl border-[3px] transition ${s.wallpaper === w.id ? "border-accent" : "border-transparent group-hover:border-line-strong"}`}>
                    <span className={`wp wp-${w.id}`} />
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
            <h2 className="text-xl font-bold text-fg">Desktop & Dock</h2>
            <Group>
              <Row label="Size" hint="Dock icon size">
                <input type="range" min={40} max={68} value={s.dockSize} onChange={(e) => s.update({ dockSize: Number(e.target.value) })} className="w-40 accent-[var(--accent)]" />
              </Row>
              <Row label="Magnification" hint="Icons grow as the pointer passes over them">
                <Toggle label="Magnification" on={s.magnify} onChange={(v) => s.update({ magnify: v })} />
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
              <Row label="Desktop icons" hint="Return icons to their curated layout">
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

        {pane === "about" && (
          <div className="space-y-5">
            <h2 className="text-xl font-bold text-fg">About</h2>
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
  );
}
