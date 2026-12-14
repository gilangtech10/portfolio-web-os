"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { profile } from "@/content/profile";
import { appMeta, type AppId } from "./meta";
import { immersiveId, useOS, useSettings, wallpapers } from "./store";
import { install, useCanInstall } from "@/pwa/install";
import { newBrowserTab, openUrl } from "./apps/browser/store";
import { newNote } from "./apps/notes/store";
import { emptyTrash } from "./finder/trash";
import { I, WeatherIcon, weatherLabel } from "./icons";
import { Drop, confirmPick } from "./ui";
import { formatTime, refreshWeather, useMediaQuery, useNow, useWeather } from "./hooks";

type Item = { label: string; shortcut?: string; onClick?: () => void; disabled?: boolean; checked?: boolean } | "sep" | { heading: string };

function MenuList({ items, close }: { items: Item[]; close: () => void }) {
  return (
    <div className="glass panel min-w-56 p-1.5 text-[13px] text-fg">
      {items.map((it, i) =>
        it === "sep" ? (
          <div key={i} className="mx-2 my-1 h-px bg-line" />
        ) : "heading" in it ? (
          <div key={i} className="px-2.5 pt-1 pb-0.5 font-mono text-[10px] uppercase tracking-widest text-faint">
            {it.heading}
          </div>
        ) : (
          <button
            key={i}
            disabled={it.disabled}
            role="menuitem"
            onClick={(e) =>
              confirmPick(e.currentTarget, () => {
                close();
                it.onClick?.();
              })
            }
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-[3px] text-left enabled:hover:bg-accent enabled:hover:text-accent-ink disabled:text-faint"
          >
            <span className="w-3 text-[11px]">{it.checked ? "✓" : ""}</span>
            <span className="flex-1 truncate">{it.label}</span>
            {it.shortcut && <span className="text-[12px] opacity-60">{it.shortcut}</span>}
          </button>
        ),
      )}
    </div>
  );
}

function MiniCalendar({ now }: { now: Date }) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: first + days }, (_, i) => (i < first ? null : i - first + 1));
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-[13px] font-semibold">{now.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-[11px]">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i} className="text-faint">
            {d}
          </span>
        ))}
        {cells.map((d, i) => (
          <span key={i} className={`mx-auto grid size-6 place-items-center rounded-full ${d === now.getDate() ? "bg-[#ff453a] font-semibold text-white" : ""}`}>
            {d ?? ""}
          </span>
        ))}
      </div>
    </div>
  );
}

export function MenuBar() {
  const [open, setOpen] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const now = useNow(1000);
  const weather = useWeather();
  const windows = useOS((s) => s.windows);
  const focusedId = useOS((s) => s.focusedId);
  const os = useOS.getState();
  const settings = useSettings();
  const canInstall = useCanInstall();
  const focused = windows.find((w) => w.id === focusedId);
  const activeApp: AppId | null = focused?.app ?? null;
  const activeTitle = activeApp ? (activeApp === "project" ? "Preview" : activeApp === "article" ? "Journal" : activeApp === "note" ? "Notes" : activeApp === "info" ? "Finder" : appMeta[activeApp].title) : "Finder";

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !barRef.current?.contains(e.target as Node) && setOpen(null);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    // Clicking into a page in the Browser app takes the focus away without a pointer event here.
    const blur = () => setOpen(null);
    window.addEventListener("pointerdown", down);
    window.addEventListener("keydown", key);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("blur", blur);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("keydown", key);
    };
  }, [open]);

  // Over a full-screen window it is out of sight until the pointer reaches the top edge.
  const immersive = useOS((s) => !!immersiveId(s));
  const shown = useOS((s) => s.menuBarShown) || !immersive;
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Out of sight again, unless a menu is open or the mouse is still on it. */
  const tuck = useCallback((ms: number) => {
    clearTimeout(leaving.current);
    leaving.current = setTimeout(() => {
      const bar = barRef.current;
      if (bar?.querySelector("[aria-expanded=true]") || (window.matchMedia("(hover: hover)").matches && bar?.matches(":hover"))) return;
      useOS.getState().setMenuBarShown(false);
    }, ms);
  }, []);
  useEffect(() => {
    if (!open) tuck(400);
    return () => clearTimeout(leaving.current);
  }, [open, tuck]);
  const reveal = {
    onPointerEnter: () => {
      clearTimeout(leaving.current);
      if (immersive) os.setMenuBarShown(true);
    },
    onPointerLeave: (e: RPointerEvent) => tuck(e.pointerType === "mouse" ? 400 : 4000),
  };

  const close = () => setOpen(null);
  const systemDark = useMediaQuery("(prefers-color-scheme: dark)");
  const isDark = settings.theme === "dark" || (settings.theme === "auto" && systemDark);

  const menus: { id: string; label: ReactNode; bold?: boolean; items: Item[] }[] = [
    {
      id: "logo",
      label: <span className="grid h-[17px] place-items-center rounded-[4px] bg-[var(--menubar-fg)] px-1 text-[8.5px] font-black tracking-tight text-[var(--menubar-chip)] [text-shadow:none]">{profile.initials}</span>,
      items: [
        { heading: `${profile.osName} / System` },
        { label: "About This Portfolio", onClick: () => os.open("system") },
        "sep",
        { label: "System Settings…", onClick: () => os.open("settings") },
        ...(canInstall ? [{ label: `Install ${profile.osName}…`, onClick: () => void install() }] : []),
        { label: "Spotlight Search", shortcut: "⌘K", onClick: () => os.setSpotlight(true) },
        "sep",
        { label: "Clean Up Desktop", onClick: () => settings.update({ iconPositions: {} }) },
        { label: "Replay Intro", onClick: () => os.replayIntro() },
        "sep",
        { label: "Minimize All", onClick: () => os.minimizeAll(), disabled: !windows.length },
        { label: "Close All Windows", onClick: () => os.closeAll(), disabled: !windows.length },
      ],
    },
    {
      id: "app",
      bold: true,
      label: activeTitle,
      items: activeApp
        ? [
            { label: `About ${activeTitle}`, onClick: () => os.open("system") },
            "sep",
            ...(appMeta[activeApp].href ? [{ label: "Open in Browser", onClick: () => openUrl(appMeta[activeApp].href!) }] : []),
            { label: `Hide ${activeTitle}`, onClick: () => focused && os.minimize(focused.id) },
            { label: `Quit ${activeTitle}`, onClick: () => focused && os.close(focused.id) },
          ]
        : [
            { label: `About ${profile.name}`, onClick: () => os.open("about") },
            { label: "Selected Projects", onClick: () => os.open("projects") },
            { label: "View Résumé", onClick: () => os.open("resume") },
            { label: "Journal", onClick: () => os.open("journal") },
            "sep",
            { label: "Open Trash", onClick: () => os.open("projects", "trash") },
            { label: "Empty Trash…", disabled: !settings.trash.length, onClick: emptyTrash },
            "sep",
            { label: "New Message", onClick: () => os.open("mail", "compose:") },
          ],
    },
    {
      id: "file",
      label: "File",
      items: [
        { label: "New Message", shortcut: "⌥N", onClick: () => os.open("mail", "compose:") },
        {
          label: "New Note",
          onClick: () => {
            newNote();
            os.open("notes");
          },
        },
        { label: "New Browser Tab", onClick: () => newBrowserTab() },
        { label: "New Terminal", onClick: () => os.open("terminal") },
        "sep",
        { label: "Open Projects", onClick: () => os.open("projects") },
        { label: "Open Résumé", onClick: () => os.open("resume") },
        { label: "Download CV (PDF)", onClick: () => window.open(profile.resumePdf, "_blank") },
        "sep",
        { label: "Close Window", disabled: !focused, onClick: () => focused && os.close(focused.id) },
      ],
    },
    {
      id: "view",
      label: "View",
      items: [
        { label: "Light Appearance", checked: settings.theme === "light", onClick: () => settings.update({ theme: "light" }) },
        { label: "Dark Appearance", checked: settings.theme === "dark", onClick: () => settings.update({ theme: "dark" }) },
        { label: "Match System", checked: settings.theme === "auto", onClick: () => settings.update({ theme: "auto" }) },
        "sep",
        { label: focused?.fullscreen ? "Exit Full Screen" : "Enter Full Screen", disabled: !focused || appMeta[focused.app].resizable === false, onClick: () => focused && os.toggleFullscreen(focused.id) },
        "sep",
        { label: settings.showWidgets ? "Hide Widgets" : "Show Widgets", onClick: () => settings.update({ showWidgets: !settings.showWidgets }) },
        { label: "Next Wallpaper", onClick: () => {
          const i = wallpapers.findIndex((w) => w.id === settings.wallpaper);
          settings.update({ wallpaper: wallpapers[(i + 1) % wallpapers.length].id });
        } },
        { label: "Edit Widgets…", onClick: () => os.open("settings", "widgets") },
        { label: "Change Wallpaper…", onClick: () => os.open("settings", "wallpaper") },
      ],
    },
    {
      id: "window",
      label: "Window",
      items: [
        { label: "Minimize", shortcut: "⌘M", disabled: !focused, onClick: () => focused && os.minimize(focused.id) },
        { label: "Zoom", disabled: !focused || focused.fullscreen || appMeta[focused.app].resizable === false, onClick: () => focused && os.toggleMaximize(focused.id) },
        "sep",
        { label: "Mission Control", shortcut: "⌃↑", disabled: windows.every((w) => w.minimized), onClick: () => os.setSpread("mission") },
        { label: "Show Desktop", disabled: windows.every((w) => w.minimized), onClick: () => os.setSpread("desktop") },
        "sep",
        { label: "Bring All to Front", disabled: !windows.length, onClick: () => windows.forEach((w) => os.focus(w.id)) },
        "sep",
        ...(windows.length
          ? windows.map((w) => ({ label: w.title, checked: w.id === focusedId, onClick: () => os.focus(w.id) }))
          : [{ label: "No open windows", disabled: true }]),
      ],
    },
    {
      id: "help",
      label: "Help",
      items: [
        { label: "Keyboard Shortcuts", onClick: () => os.notify({ app: "system", title: "Keyboard shortcuts", body: "⌘K / Ctrl K: Spotlight · ⌃↑: Mission Control · Double-click: open a file · Space: Quick Look · ⌘I / Ctrl I: Get Info · Arrow keys on a title bar: move window · Esc: close menus" }) },
        { label: "Try the Terminal", onClick: () => os.open("terminal") },
        "sep",
        { label: `Contact ${profile.firstName}`, onClick: () => os.open("mail", "compose:") },
      ],
    },
  ];

  const trigger = (id: string) => ({
    onClick: () => setOpen(open === id ? null : id),
    onPointerEnter: () => open && setOpen(id),
    "aria-expanded": open === id,
  });

  const temp = weather ? `${weather.temp}°` : "--°";

  return (
    <>
      {immersive && <div {...reveal} aria-hidden className="fixed inset-x-0 top-0 z-[899] h-1 touch-none pointer-coarse:h-2.5" />}
      <header
        ref={barRef}
        {...reveal}
        className={`menubar fixed inset-x-0 top-0 z-[900] flex h-7 items-center justify-between px-2 text-[13px] font-medium transition-[translate,visibility] duration-200 ${shown ? "" : "invisible -translate-y-full"}`}
        data-tone={wallpapers.find((w) => w.id === settings.wallpaper)?.tone}
        aria-label="Menu bar"
      >
        <nav className="flex items-center" aria-label="App menus">
          {menus.map((m, i) => (
            <div key={m.id} className={`relative ${i > 2 ? "max-lg:hidden" : ""}`}>
              <button {...trigger(m.id)} className={`flex h-[22px] items-center rounded-full px-2.5 ${m.bold ? "font-bold" : ""} ${open === m.id ? "bg-(--menubar-open)" : ""}`}>
                {m.label}
              </button>
              <Drop show={open === m.id} swap={!!open} className="absolute top-[28px] left-0">
                <MenuList items={m.items} close={close} />
              </Drop>
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-0.5">
          <div className="relative max-sm:hidden">
            <button {...trigger("status")} className={`flex h-[22px] items-center gap-1.5 rounded-full px-2 ${open === "status" ? "bg-(--menubar-open)" : ""}`}>
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#28c840] opacity-60 [animation-iteration-count:4] [animation-fill-mode:forwards]" />
                <span className="relative inline-flex size-2 rounded-full bg-[#28c840]" />
              </span>
              <span className="max-md:hidden">{profile.availability}</span>
            </button>
            <Drop show={open === "status"} swap={!!open} className="absolute top-[28px] right-0">
              <MenuList
                close={close}
                items={[
                  { heading: profile.availabilityDetail },
                  { label: "Get in touch", onClick: () => os.open("mail", "compose:Hello from your portfolio") },
                  { label: "Download CV", onClick: () => window.open(profile.resumePdf, "_blank") },
                ]}
              />
            </Drop>
          </div>

          <span className="px-1.5 opacity-90 max-md:hidden" aria-hidden>
            <I.battery size={20} strokeWidth={1.5} />
          </span>
          <span className="px-1.5 opacity-90 max-md:hidden" aria-hidden>
            <I.wifi size={15} />
          </span>

          <div className="relative">
            <button {...trigger("cc")} aria-label="Control Center" className={`flex h-[22px] items-center rounded-full px-2 ${open === "cc" ? "bg-(--menubar-open)" : ""}`}>
              <I.toggles size={15} />
            </button>
            <AnimatePresence>
              {open === "cc" && (
                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass panel absolute top-[28px] right-0 w-72 rounded-[22px]! p-2.5 text-fg">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => settings.update({ theme: isDark ? "light" : "dark" })}
                      className="flex items-center gap-2 rounded-[14px] bg-win/70 p-2.5 text-left shadow-sm"
                    >
                      <span className={`grid size-7 place-items-center rounded-full ${isDark ? "bg-accent text-white" : "bg-black/10 dark:bg-white/15"}`}>
                        <I.moon size={14} />
                      </span>
                      <span className="text-[12px] leading-tight">
                        <b className="block">Dark Mode</b>
                        <span className="text-muted">{isDark ? "On" : "Off"}</span>
                      </span>
                    </button>
                    <button onClick={() => settings.update({ showWidgets: !settings.showWidgets })} className="flex items-center gap-2 rounded-[14px] bg-win/70 p-2.5 text-left shadow-sm">
                      <span className={`grid size-7 place-items-center rounded-full ${settings.showWidgets ? "bg-accent text-white" : "bg-black/10 dark:bg-white/15"}`}>
                        <I.grid size={14} />
                      </span>
                      <span className="text-[12px] leading-tight">
                        <b className="block">Widgets</b>
                        <span className="text-muted">{settings.showWidgets ? "Shown" : "Hidden"}</span>
                      </span>
                    </button>
                  </div>
                  <div className="mt-2 rounded-[14px] bg-win/70 p-2.5 shadow-sm">
                    <div className="mb-2 text-[12px] font-semibold">Wallpaper</div>
                    <div className="grid grid-cols-6 gap-1.5">
                      {wallpapers.map((w) => (
                        <button key={w.id} title={w.name} onClick={() => settings.update({ wallpaper: w.id })} className={`relative aspect-square overflow-hidden rounded-md ring-2 ${settings.wallpaper === w.id ? "ring-accent" : "ring-transparent"}`}>
                          <span className={`wp wp-thumb wp-${w.id}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-2 rounded-[14px] bg-win/70 p-2.5 shadow-sm">
                    <div className="mb-1 flex justify-between text-[12px] font-semibold">
                      <span>Dock size</span>
                      <span className="text-muted">{settings.dockSize}px</span>
                    </div>
                    <input type="range" min={40} max={68} value={settings.dockSize} onChange={(e) => settings.update({ dockSize: Number(e.target.value) })} className="w-full accent-[var(--accent)]" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button onClick={() => os.setSpotlight(true)} aria-label="Open Spotlight Search" className="flex h-[22px] items-center rounded-full px-2">
            <I.search size={14} />
          </button>

          <div className="relative max-sm:hidden">
            <button {...trigger("weather")} className={`flex h-[22px] items-center gap-1 rounded-full px-2 ${open === "weather" ? "bg-(--menubar-open)" : ""}`}>
              <WeatherIcon code={weather?.code} size={15} />
              <span className="font-medium">{temp}</span>
              <span className="text-[12px] opacity-70 max-md:hidden">{profile.coords.city}</span>
            </button>
            <Drop show={open === "weather"} swap={!!open} className="glass panel absolute top-[28px] right-0 w-72 rounded-[22px]! p-4 text-fg">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] uppercase tracking-widest text-muted">Weather / {profile.coords.city}</span>
                <button onClick={close} aria-label="Close weather" className="text-muted hover:text-fg">
                  <I.x size={14} />
                </button>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <WeatherIcon code={weather?.code} size={34} />
                <span className="text-4xl font-light">{temp}</span>
                <span className="text-[13px] leading-tight text-muted">
                  {weatherLabel(weather?.code)}
                  {weather && (
                    <>
                      <br />H:{weather.high}° L:{weather.low}°
                    </>
                  )}
                </span>
              </div>
              {weather && (
                <>
                  <div className="mt-3 flex justify-between text-[12px] text-muted">
                    <span>Humidity {weather.humidity}%</span>
                    <span>Wind {weather.wind} km/h</span>
                  </div>
                  <div className="mt-3 grid grid-cols-5 gap-1 border-t border-line pt-3 text-center text-[11px]">
                    {weather.daily.map((d) => {
                      return (
                        <div key={d.date} className="flex flex-col items-center gap-1">
                          <span className="text-muted">{new Date(d.date + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" })}</span>
                          <WeatherIcon code={d.code} size={16} />
                          <span>
                            {d.max}°<span className="text-faint"> {d.min}°</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
              <div className="mt-3 flex items-center justify-between border-t border-line pt-2 text-[11px] text-muted">
                <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="underline">
                  Data: Open-Meteo ↗
                </a>
                <button onClick={() => refreshWeather()} className="font-semibold tracking-wider uppercase hover:text-fg">
                  Refresh
                </button>
              </div>
            </Drop>
          </div>

          <div className="relative">
            <button {...trigger("clock")} className={`flex h-[22px] items-center rounded-full px-2 tabular-nums ${open === "clock" ? "bg-(--menubar-open)" : ""}`}>
              {now ? (
                <>
                  <span className="max-sm:hidden">{now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}&nbsp;&nbsp;</span>
                  {formatTime(now)}
                </>
              ) : (
                "--:--"
              )}
            </button>
            <Drop show={open === "clock"} swap={!!open} className="glass panel absolute top-[28px] right-0 w-64 rounded-[22px]! p-4 text-fg">
              {now && <MiniCalendar now={now} />}
              <div className="mt-3 space-y-1.5 border-t border-line pt-3 text-[12px]">
                <div className="flex justify-between">
                  <span className="text-muted">Your time</span>
                  <span className="tabular-nums">{now && formatTime(now)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">
                    {profile.coords.city} ({profile.timezoneLabel})
                  </span>
                  <span className="tabular-nums">{now && formatTime(now, { timeZone: profile.timezone })}</span>
                </div>
              </div>
            </Drop>
          </div>
        </div>
      </header>
    </>
  );
}
