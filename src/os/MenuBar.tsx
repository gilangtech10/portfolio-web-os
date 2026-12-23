"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { profile } from "@/content/profile";
import { appMeta, type AppId } from "./meta";
import { immersiveId, useOS, useSettings, wallpapers } from "./store";
import { install, useCanInstall } from "@/pwa/install";
import { newBrowserTab, openUrl } from "./apps/browser/store";
import { newNote } from "./apps/notes/store";
import { showWelcome } from "./Welcome";
import { emptyTrash } from "./finder/trash";
import { ControlCenter } from "./ControlCenter";
import { DesktopIsland } from "./DesktopIsland";
import { I, WeatherIcon, weatherLabel } from "./icons";
import { NotificationCenter } from "./NotificationCenter";
import { arrange, canTile, tileWindow, untileWindow } from "./tiling";
import { Drop, confirmPick } from "./ui";
import { formatTime, refreshWeather, useNow, useWeather } from "./hooks";
import { getLang, locale, t } from "@/lib/i18n";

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
        <span className="text-[13px] font-semibold">{now.toLocaleDateString(locale(), { month: "long", year: "numeric" })}</span>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-[11px]">
        {(getLang() === "id" ? ["M", "S", "S", "R", "K", "J", "S"] : ["S", "M", "T", "W", "T", "F", "S"]).map((d, i) => (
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
  const leftRef = useRef<HTMLElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const now = useNow(1000);
  const weather = useWeather();
  const windows = useOS((s) => s.windows);
  const focusedId = useOS((s) => s.focusedId);
  const os = useOS.getState();
  const settings = useSettings();
  const canInstall = useCanInstall();
  const focused = windows.find((w) => w.id === focusedId);
  const activeApp: AppId | null = focused?.app ?? null;
  const activeTitle = activeApp ? (activeApp === "project" ? t("Preview", "Preview") : activeApp === "article" ? appMeta.journal.title : activeApp === "note" ? appMeta.notes.title : activeApp === "info" ? "Finder" : appMeta[activeApp].title) : "Finder";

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

  const menus: { id: string; label: ReactNode; bold?: boolean; items: Item[] }[] = [
    {
      id: "logo",
      label: <span className="grid h-[17px] place-items-center rounded-[4px] bg-[var(--menubar-fg)] px-1 text-[8.5px] font-black tracking-tight text-[var(--menubar-chip)] [text-shadow:none]">{profile.initials}</span>,
      items: [
        { heading: `${profile.osName} / ${t("System", "Sistem")}` },
        { label: t("About This Portfolio", "Tentang Portofolio Ini"), onClick: () => os.open("system") },
        "sep",
        { label: t("System Settings…", "Pengaturan Sistem…"), onClick: () => os.open("settings") },
        ...(canInstall ? [{ label: t(`Install ${profile.osName}…`, `Install ${profile.osName}…`), onClick: () => void install() }] : []),
        { label: t("Spotlight Search", "Spotlight Search"), shortcut: "⌘K", onClick: () => os.setSpotlight(true) },
        "sep",
        { label: t("Clean Up Desktop", "Rapikan Desktop"), onClick: () => settings.update({ iconPositions: {} }) },
        { label: t("Replay Intro", "Putar Lagi Intro"), onClick: () => os.replayIntro() },
        "sep",
        { label: t("Minimize All", "Minimize Semua"), onClick: () => os.minimizeAll(), disabled: !windows.length },
        { label: t("Close All Windows", "Tutup Semua Window"), onClick: () => os.closeAll(), disabled: !windows.length },
      ],
    },
    {
      id: "app",
      bold: true,
      label: activeTitle,
      items: activeApp
        ? [
            { label: t(`About ${activeTitle}`, `Tentang ${activeTitle}`), onClick: () => os.open("system") },
            "sep",
            ...(appMeta[activeApp].href ? [{ label: t("Open in Browser", "Buka di Browser"), onClick: () => openUrl(appMeta[activeApp].href!) }] : []),
            { label: t(`Hide ${activeTitle}`, `Sembunyikan ${activeTitle}`), onClick: () => focused && os.minimize(focused.id) },
            { label: t(`Quit ${activeTitle}`, `Tutup ${activeTitle}`), onClick: () => focused && os.close(focused.id) },
          ]
        : [
            { label: t(`About ${profile.name}`, `Tentang ${profile.name}`), onClick: () => os.open("about") },
            { label: t("Selected Projects", "Proyek Pilihan"), onClick: () => os.open("projects") },
            { label: t("View Resume", "Lihat CV"), onClick: () => os.open("resume") },
            { label: appMeta.journal.title, onClick: () => os.open("journal") },
            "sep",
            { label: t("Open Trash", "Buka Sampah"), onClick: () => os.open("projects", "trash") },
            { label: t("Empty Trash…", "Kosongkan Sampah…"), disabled: !settings.trash.length, onClick: emptyTrash },
            "sep",
            { label: t("New Message", "Pesan Baru"), onClick: () => os.open("mail", "compose:") },
          ],
    },
    {
      id: "file",
      label: t("File", "File"),
      items: [
        { label: t("New Message", "Pesan Baru"), shortcut: "⌥N", onClick: () => os.open("mail", "compose:") },
        {
          label: t("New Note", "Catatan Baru"),
          onClick: () => {
            newNote();
            os.open("notes");
          },
        },
        { label: t("New Browser Tab", "Tab Browser Baru"), onClick: () => newBrowserTab() },
        { label: t("New Terminal", "Terminal Baru"), onClick: () => os.open("terminal") },
        "sep",
        { label: t("Open Projects", "Buka Proyek"), onClick: () => os.open("projects") },
        { label: t("Open Resume", "Buka CV"), onClick: () => os.open("resume") },
        { label: t("Download CV (PDF)", "Download CV (PDF)"), onClick: () => window.open(profile.resumePdf, "_blank") },
        "sep",
        { label: t("Close Window", "Tutup Window"), disabled: !focused, onClick: () => focused && os.close(focused.id) },
      ],
    },
    {
      id: "view",
      label: t("View", "Tampilan"),
      items: [
        { label: t("Light Appearance", "Light Mode"), checked: settings.theme === "light", onClick: () => settings.update({ theme: "light" }) },
        { label: t("Dark Appearance", "Dark Mode"), checked: settings.theme === "dark", onClick: () => settings.update({ theme: "dark" }) },
        { label: t("Match System", "Ikuti Sistem"), checked: settings.theme === "auto", onClick: () => settings.update({ theme: "auto" }) },
        "sep",
        { label: focused?.fullscreen ? t("Exit Full Screen", "Keluar dari Full Screen") : t("Enter Full Screen", "Full Screen"), disabled: !focused || appMeta[focused.app].resizable === false, onClick: () => focused && os.toggleFullscreen(focused.id) },
        "sep",
        { label: settings.showWidgets ? t("Hide Widgets", "Sembunyikan Widget") : t("Show Widgets", "Tampilkan Widget"), onClick: () => settings.update({ showWidgets: !settings.showWidgets }) },
        { label: t("Next Wallpaper", "Wallpaper Berikutnya"), onClick: () => {
          const i = wallpapers.findIndex((w) => w.id === settings.wallpaper);
          settings.update({ wallpaper: wallpapers[(i + 1) % wallpapers.length].id });
        } },
        { label: t("Edit Widgets…", "Edit Widget…"), onClick: () => os.open("settings", "widgets") },
        { label: t("Change Wallpaper…", "Ganti Wallpaper…"), onClick: () => os.open("settings", "wallpaper") },
      ],
    },
    {
      id: "window",
      label: t("Window", "Window"),
      items: [
        { label: t("Minimize", "Minimize"), shortcut: "⌘M", disabled: !focused, onClick: () => focused && os.minimize(focused.id) },
        { label: t("Left Half", "Setengah Kiri"), shortcut: "⌃⌥←", disabled: !canTile(focused), onClick: () => focused && tileWindow(focused.id, "left") },
        { label: t("Right Half", "Setengah Kanan"), shortcut: "⌃⌥→", disabled: !canTile(focused), onClick: () => focused && tileWindow(focused.id, "right") },
        { label: t("Fill", "Penuh"), shortcut: "⌃⌥↑", disabled: !canTile(focused), onClick: () => focused && tileWindow(focused.id, "fill") },
        { label: t("Arrange Side by Side", "Susun Berdampingan"), disabled: !canTile(focused), onClick: () => focused && arrange(focused.id, ["left", "right"]) },
        ...(focused?.untiled ? [{ label: t("Return to Previous Size", "Kembali ke Ukuran Sebelumnya"), shortcut: "⌃⌥↓", onClick: () => untileWindow(focused.id) }] : []),
        "sep",
        { label: t("Zoom", "Zoom"), disabled: !focused || focused.fullscreen || appMeta[focused.app].resizable === false, onClick: () => focused && os.toggleMaximize(focused.id) },
        "sep",
        { label: "Mission Control", shortcut: "⌃↑", disabled: windows.every((w) => w.minimized), onClick: () => os.setSpread("mission") },
        { label: t("Show Desktop", "Tampilkan Desktop"), disabled: windows.every((w) => w.minimized), onClick: () => os.setSpread("desktop") },
        "sep",
        { label: t("Bring All to Front", "Bawa Semua ke Depan"), disabled: !windows.length, onClick: () => windows.forEach((w) => os.focus(w.id)) },
        "sep",
        ...(windows.length
          ? windows.map((w) => ({ label: w.title, checked: w.id === focusedId, onClick: () => os.focus(w.id) }))
          : [{ label: t("No open windows", "Tidak ada window yang terbuka"), disabled: true }]),
      ],
    },
    {
      id: "help",
      label: t("Help", "Bantuan"),
      items: [
        { label: t("Welcome…", "Selamat Datang…"), onClick: showWelcome },
        {
          label: t("Keyboard Shortcuts", "Shortcut Keyboard"),
          onClick: () =>
            os.notify({
              app: "system",
              title: t("Keyboard shortcuts", "Shortcut keyboard"),
              body: t(
                "⌘K / Ctrl K: Spotlight · ⌃↑: Mission Control · Double-click: open a file · Space: Quick Look · ⌘I / Ctrl I: Get Info · Arrow keys on a title bar: move window · Esc: close menus",
                "⌘K / Ctrl K: Spotlight · ⌃↑: Mission Control · Klik dua kali: buka file · Spasi: Quick Look · ⌘I / Ctrl I: Lihat Info · Tombol panah di title bar: geser window · Esc: tutup menu",
              ),
            }),
        },
        { label: t("Try the Terminal", "Coba Terminal"), onClick: () => os.open("terminal") },
        "sep",
        { label: t(`Contact ${profile.firstName}`, `Hubungi ${profile.firstName}`), onClick: () => os.open("mail", "compose:") },
      ],
    },
  ];

  const trigger = (id: string) => ({
    onClick: () => setOpen(open === id ? null : id),
    onPointerEnter: () => open && setOpen(id),
    "aria-expanded": open === id,
  });

  /** What can be clicked lights up under the pointer; the battery and Wi-Fi signs do not. */
  const item = (id: string) => `cursor-pointer transition-colors duration-150 ${open === id ? "bg-(--menubar-open)" : "hover:bg-(--menubar-hover)"}`;

  const temp = weather ? `${weather.temp}°` : "--°";

  return (
    <>
      {immersive && <div {...reveal} aria-hidden className="fixed inset-x-0 top-0 z-[899] h-1 touch-none pointer-coarse:h-2.5" />}
      <header
        ref={barRef}
        {...reveal}
        className={`menubar fixed inset-x-0 top-0 z-[900] flex h-7 items-center justify-between px-2 text-[13px] font-medium transition-[translate,visibility] duration-200 ${shown ? "" : "invisible -translate-y-full"}`}
        data-tone={wallpapers.find((w) => w.id === settings.wallpaper)?.tone}
        aria-label={t("Menu bar", "Menu bar")}
      >
        <nav ref={leftRef} className="flex items-center" aria-label={t("App menus", "Menu app")}>
          {menus.map((m, i) => (
            <div key={m.id} className={`relative ${i > 2 ? "max-lg:hidden" : ""}`}>
              <button {...trigger(m.id)} className={`flex h-[22px] items-center rounded-full px-2.5 ${m.bold ? "font-bold" : ""} ${item(m.id)}`}>
                {m.label}
              </button>
              <Drop show={open === m.id} swap={!!open} className="absolute top-[28px] left-0">
                <MenuList items={m.items} close={close} />
              </Drop>
            </div>
          ))}
        </nav>

        <div ref={rightRef} className="flex items-center gap-0.5">
          <div className="relative max-sm:hidden">
            <button {...trigger("status")} className={`flex h-[22px] items-center gap-1.5 rounded-full px-2 ${item("status")}`}>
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
                  { label: t("Get in touch", "Hubungi saya"), onClick: () => os.open("mail", `compose:${t("Message from your portfolio", "Pesan dari portofolio Anda")}`) },
                  { label: t("Download CV", "Download CV"), onClick: () => window.open(profile.resumePdf, "_blank") },
                ]}
              />
            </Drop>
          </div>

          {/* The input menu: which language the system speaks. */}
          <div className="relative">
            <button {...trigger("lang")} aria-label={t("Language", "Bahasa")} className={`flex h-[22px] items-center rounded-full px-2 ${item("lang")}`}>
              <span className="rounded-[4px] border border-current px-[3px] text-[9.5px] leading-[12px] font-bold">{getLang() === "id" ? "ID" : "EN"}</span>
            </button>
            <Drop show={open === "lang"} swap={!!open} className="absolute top-[28px] right-0">
              <MenuList
                close={close}
                items={[
                  { heading: t("Language", "Bahasa") },
                  { label: "English", checked: settings.language === "en", onClick: () => settings.update({ language: "en" }) },
                  { label: "Bahasa Indonesia", checked: settings.language === "id", onClick: () => settings.update({ language: "id" }) },
                  { label: t("Automatic (browser)", "Otomatis (browser)"), checked: settings.language === "auto", onClick: () => settings.update({ language: "auto" }) },
                  "sep",
                  { label: t("Language & Region Settings…", "Pengaturan Bahasa & Wilayah…"), onClick: () => os.open("settings", "language") },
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
            <button {...trigger("cc")} aria-label={t("Control Center", "Control Center")} className={`flex h-[22px] items-center rounded-full px-2 ${item("cc")}`}>
              <I.toggles size={15} />
            </button>
            <Drop show={open === "cc"} swap={!!open} className="glass panel absolute top-[28px] right-0 rounded-[30px]! p-2.5 text-fg">
              <ControlCenter close={close} />
            </Drop>
          </div>

          <button onClick={() => os.setSpotlight(true)} aria-label={t("Open Spotlight Search", "Buka Spotlight")} className={`flex h-[22px] items-center rounded-full px-2 ${item("spotlight")}`}>
            <I.search size={14} />
          </button>

          <div className="relative max-sm:hidden">
            <button {...trigger("weather")} className={`flex h-[22px] items-center gap-1 rounded-full px-2 ${item("weather")}`}>
              <WeatherIcon code={weather?.code} size={15} />
              <span className="font-medium">{temp}</span>
              <span className="text-[12px] opacity-70 max-md:hidden">{profile.coords.city}</span>
            </button>
            <Drop show={open === "weather"} swap={!!open} className="glass panel absolute top-[28px] right-0 w-72 rounded-[22px]! p-4 text-fg">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] uppercase tracking-widest text-muted">{t("Weather", "Cuaca")} / {profile.coords.city}</span>
                <button onClick={close} aria-label={t("Close weather", "Tutup cuaca")} className="text-muted hover:text-fg">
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
                    <span>{t("Humidity", "Kelembapan")} {weather.humidity}%</span>
                    <span>{t("Wind", "Angin")} {weather.wind} km/h</span>
                  </div>
                  <div className="mt-3 grid grid-cols-5 gap-1 border-t border-line pt-3 text-center text-[11px]">
                    {weather.daily.map((d) => {
                      return (
                        <div key={d.date} className="flex flex-col items-center gap-1">
                          <span className="text-muted">{new Date(d.date + "T00:00:00").toLocaleDateString(locale(), { weekday: "short" })}</span>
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
                  {t("Refresh", "Refresh")}
                </button>
              </div>
            </Drop>
          </div>

          <div className="relative">
            <button {...trigger("clock")} title={t("Notification Center", "Notification Center")} className={`flex h-[22px] items-center rounded-full px-2 tabular-nums ${item("clock")}`}>
              {now ? (
                <>
                  <span className="max-sm:hidden">{now.toLocaleDateString(locale(), { weekday: "short", month: "short", day: "numeric" })}&nbsp;&nbsp;</span>
                  {formatTime(now)}
                </>
              ) : (
                "--:--"
              )}
            </button>
          </div>
        </div>
        <DesktopIsland left={leftRef} right={rightRef} quiet={!!open} />
        <NotificationCenter open={open === "clock"} close={close} now={now} calendar={now && <MiniCalendar now={now} />} />
      </header>
    </>
  );
}
