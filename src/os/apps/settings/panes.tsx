"use client";

import type { ReactNode } from "react";
import { accents, useOS, useSettings, wallpapers, type ThemePref } from "../../store";
import { WIDGETS_MIN_W, placeWidgets, widgetList, type WidgetId } from "../../widgetLayout";
import { formatTime, useMediaQuery, useNow, useViewport } from "../../hooks";
import { I, AppIcon } from "../../icons";
import { useAssist } from "../../mobile/Assist";
import { profile } from "@/content/profile";
import { Segmented } from "../../ui";
import { browserLang, t } from "@/lib/i18n";

export type Pane = "appearance" | "accessibility" | "wallpaper" | "desktop" | "widgets" | "language" | "time" | "about";

// Labels are getters, so they are read in the language of the moment.
export const panes: { id: Pane; readonly label: string; color: string; icon: ReactNode }[] = [
  { id: "appearance", get label() { return t("Appearance", "Tampilan"); }, color: "#1d1d1f", icon: <I.monitor size={13} /> },
  { id: "accessibility", get label() { return t("Accessibility", "Aksesibilitas"); }, color: "#0a84ff", icon: <I.person size={13} /> },
  { id: "wallpaper", get label() { return "Wallpaper"; }, color: "#32ade6", icon: <I.sparkle size={13} /> },
  { id: "desktop", get label() { return t("Desktop & Dock", "Desktop & Dock"); }, color: "#0a84ff", icon: <I.grid size={13} /> },
  { id: "widgets", get label() { return t("Widgets", "Widget"); }, color: "#ff9f0a", icon: <I.star size={13} /> },
  { id: "language", get label() { return t("Language & Region", "Bahasa & Wilayah"); }, color: "#0a84ff", icon: <I.globe size={13} /> },
  { id: "time", get label() { return t("Date, Time & Units", "Tanggal, Waktu & Satuan"); }, color: "#5e5ce6", icon: <I.clock size={13} /> },
  { id: "about", get label() { return t("About", "Tentang"); }, color: "#8e8e93", icon: <I.sidebar size={13} /> },
];

/**
 * What the search finds. `row` is the label of the row to point out; without one it just opens the pane.
 * `key` names the entry whatever the language. `words` keep the English ones too, so either finds it.
 */
export function searchable(): { key: string; pane: Pane; title: string; row?: string; words?: string }[] {
  return [
    { key: "theme", pane: "appearance", title: t("Appearance", "Tampilan"), row: t("Appearance", "Tampilan"), words: "dark light auto theme mode night gelap terang tema malam" },
    { key: "accent", pane: "appearance", title: t("Accent colour", "Warna aksen"), row: t("Accent colour", "Warna aksen"), words: "color highlight warna sorotan" },
    { key: "motion", pane: "accessibility", title: t("Reduce motion", "Kurangi animasi"), row: t("Reduce motion", "Kurangi animasi"), words: "animation accessibility animasi aksesibilitas" },
    { key: "transparency", pane: "accessibility", title: t("Reduce transparency", "Kurangi transparansi"), row: t("Reduce transparency", "Kurangi transparansi"), words: "blur glass solid accessibility performance slow kaca lambat" },
    { key: "text", pane: "accessibility", title: t("Text size", "Ukuran teks"), row: t("Text size", "Ukuran teks"), words: "font zoom bigger larger reading accessibility huruf besar baca" },
    { key: "assist", pane: "accessibility", title: "AssistiveTouch", row: "AssistiveTouch", words: "home button floating accessibility phone tombol ponsel" },
    { key: "wallpaper", pane: "wallpaper", title: "Wallpaper", words: `background desktop picture latar gambar ${wallpapers.map((w) => w.name).join(" ")}` },
    { key: "dock-size", pane: "desktop", title: t("Dock size", "Ukuran Dock"), row: t("Size", "Ukuran"), words: "icons ikon" },
    { key: "magnify", pane: "desktop", title: t("Dock magnification", "Perbesar ikon Dock"), row: t("Magnification", "Perbesar ikon"), words: "zoom grow hover perbesar" },
    { key: "autohide", pane: "desktop", title: t("Hide the Dock", "Sembunyikan Dock"), row: t("Automatically hide the Dock", "Sembunyikan Dock otomatis"), words: "automatically autohide show otomatis" },
    { key: "minimize", pane: "desktop", title: t("Minimize windows using", "Efek minimize window"), row: t("Minimize windows using", "Efek minimize window"), words: "genie scale effect animation minimise efek" },
    { key: "intro", pane: "desktop", title: t("Play intro on every visit", "Putar intro tiap kunjungan"), row: t("Play intro on every visit", "Putar intro tiap kunjungan"), words: "boot lock screen layar kunci" },
    { key: "cleanup", pane: "desktop", title: t("Clean up desktop icons", "Rapikan ikon desktop"), row: t("Desktop icons", "Ikon desktop"), words: "arrange sort atur" },
    { key: "replay", pane: "desktop", title: t("Replay intro", "Putar lagi intro"), row: t("Replay intro", "Putar lagi intro"), words: "boot screen" },
    { key: "reset", pane: "desktop", title: t("Reset all settings", "Reset semua pengaturan"), row: t("Reset all settings", "Reset semua pengaturan"), words: "default clear erase hapus bawaan reset" },
    { key: "widgets", pane: "widgets", title: t("Widgets", "Widget"), words: `show hide remove style tampilkan sembunyikan ${widgetList.map((w) => w.name).join(" ")}` },
    { key: "language", pane: "language", title: t("Language", "Bahasa"), row: t("Language", "Bahasa"), words: "english indonesian bahasa inggris indonesia language region wilayah" },
    { key: "clock24", pane: "time", title: t("24-hour time", "Format 24 jam"), row: t("24-hour time", "Format 24 jam"), words: "clock am pm hours jam" },
    { key: "temperature", pane: "time", title: t("Temperature", "Suhu"), row: t("Temperature", "Suhu"), words: "celsius fahrenheit weather degrees units cuaca derajat satuan" },
    { key: "about", pane: "about", title: t("About", "Tentang"), words: "version built with stack versi" },
  ];
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div data-setting={label} className="flex items-center justify-between gap-x-6 gap-y-2 px-4 py-3 max-sm:flex-wrap">
      <div className="max-sm:flex-[1_1_55%]">
        <div className="text-[13px] text-fg max-md:text-[17px] max-md:leading-snug">{label}</div>
        {hint && <div className="text-[11.5px] text-muted max-md:text-[13px] max-md:leading-snug">{hint}</div>}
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
      className={`relative h-[22px] w-[38px] shrink-0 rounded-full transition disabled:opacity-50 max-md:h-[31px] max-md:w-[51px] ${on ? "bg-accent max-md:bg-[#34c759]" : "bg-black/15 dark:bg-white/20"}`}
    >
      <span className={`absolute top-[2px] size-[18px] rounded-full bg-white shadow transition-all max-md:size-[27px] ${on ? "left-[18px] max-md:left-[22px]" : "left-[2px]"}`} />
    </button>
  );
}

function Group({ children }: { children: ReactNode }) {
  return <div className="divide-y divide-line rounded-xl border border-line bg-win-2/60 max-md:rounded-[22px] max-md:border-0 max-md:bg-(--cell)">{children}</div>;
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
          <Row label={t("Show widgets", "Tampilkan widget")} hint={tooNarrow ? t("Make the browser wider to see them", "Lebarkan browser untuk melihatnya") : t("On the left side of the desktop", "Di sisi kiri desktop")}>
            <Toggle label={t("Show widgets", "Tampilkan widget")} on={s.showWidgets} onChange={(v) => s.update({ showWidgets: v })} />
          </Row>
          <Row label={t("Widget style", "Gaya widget")} hint={t("Automatic fades their colours while a window is active", "Otomatis: warnanya memudar saat ada window aktif")}>
            <Segmented
              size="sm"
              value={s.dimWidgets ? "auto" : "colour"}
              options={[
                { value: "auto", label: t("Automatic", "Otomatis") },
                { value: "colour", label: t("Full Colour", "Warna Penuh") },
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
            <Row key={w.id} label={w.name} hint={desktop && s.showWidgets && !tooNarrow && noRoom.includes(w.id) ? t("No room on this screen. Turn another one off to see it", "Tidak muat di layar ini. Matikan widget lain untuk melihatnya") : w.hint}>
              <Toggle label={w.name} on={!s.hiddenWidgets.includes(w.id)} onChange={(v) => set(w.id, v)} />
            </Row>
          ))}
      </Group>
      <p className="text-[12px] text-muted">{desktop ? t("You can also right-click a widget to remove it.", "Anda juga bisa klik kanan widget untuk menghapusnya.") : t("Shown on the Today page, left of the home screen.", "Tampil di halaman Hari Ini, di sebelah kiri layar Home.")}</p>
    </div>
  );
}

function AccessibilityPane() {
  const s = useSettings();
  const assist = useAssist();
  const systemMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const desktop = useMediaQuery("(min-width: 768px)");
  return (
    <div className="space-y-5">
      <Group>
        <Row
          label={t("Reduce motion", "Kurangi animasi")}
          hint={
            systemMotion
              ? t("Your device already asks for this, so it is on", "Perangkat Anda sudah memintanya, jadi otomatis aktif")
              : desktop
                ? t("Windows, menus and the Dock change without moving", "Window, menu, dan Dock berganti tanpa animasi")
                : t("Less movement in the system", "Animasi sistem lebih sedikit")
          }
        >
          <Toggle label={t("Reduce motion", "Kurangi animasi")} on={s.reduceMotion || systemMotion} disabled={systemMotion} onChange={(v) => s.update({ reduceMotion: v })} />
        </Row>
        <Row label={t("Reduce transparency", "Kurangi transparansi")} hint={t("Solid surfaces instead of frosted glass. Also easier on a slow device", "Tampilan solid tanpa efek kaca buram. Juga lebih ringan di perangkat yang lambat")}>
          <Toggle label={t("Reduce transparency", "Kurangi transparansi")} on={s.reduceTransparency} onChange={(v) => s.update({ reduceTransparency: v })} />
        </Row>
      </Group>
      <Group>
        <Row label={t("Text size", "Ukuran teks")} hint={t("For apps you read in, such as Projects, Resume and Mail", "Untuk app yang dibaca, seperti Proyek, CV, dan Mail")}>
          <Segmented
            size="sm"
            value={String(s.textSize)}
            options={[
              { value: "1", label: t("Default", "Bawaan") },
              { value: "1.12", label: t("Large", "Besar") },
              { value: "1.25", label: t("Larger", "Lebih besar") },
            ]}
            onChange={(v) => s.update({ textSize: Number(v) })}
          />
        </Row>
      </Group>
      {!desktop && (
        <Group>
          <Row label="AssistiveTouch" hint={t("A floating button. Tap it to go home, hold it for the open apps", "Tombol melayang. Ketuk untuk ke Home, tahan untuk melihat app yang terbuka")}>
            <Toggle label="AssistiveTouch" on={assist} onChange={(v) => s.update({ assistiveTouch: v })} />
          </Row>
        </Group>
      )}
    </div>
  );
}

function TimePane() {
  const s = useSettings();
  const now = useNow(1000);
  return (
    <div className="space-y-5">
      <Group>
        <Row label={t("24-hour time", "Format 24 jam")} hint={now ? t(`It is ${formatTime(now)} where you are`, `Sekarang pukul ${formatTime(now)} di tempat Anda`) : undefined}>
          <Toggle label={t("24-hour time", "Format 24 jam")} on={s.clock24} onChange={(v) => s.update({ clock24: v })} />
        </Row>
        <Row label={t("Temperature", "Suhu")} hint={t("In the Weather app, the widget and the menu bar", "Di app Cuaca, widget, dan menu bar")}>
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

function LanguagePane() {
  const s = useSettings();
  const detected = browserLang() === "id" ? "Bahasa Indonesia" : "English";
  return (
    <div className="space-y-5">
      <Group>
        <Row label={t("Language", "Bahasa")} hint={t(`Automatic follows your browser, now ${detected}`, `Otomatis mengikuti bahasa browser Anda, sekarang ${detected}`)}>
          <Segmented
            size="sm"
            value={s.language}
            options={[
              { value: "auto", label: t("Automatic", "Otomatis") },
              { value: "en", label: "English" },
              { value: "id", label: "Indonesia" },
            ]}
            onChange={(v) => s.update({ language: v })}
          />
        </Row>
      </Group>
      <p className="text-[12px] leading-relaxed text-muted max-md:px-4 max-md:text-[13px]">
        {t(
          "The whole system changes language at once. Journal articles and code stay in English.",
          "Seluruh sistem langsung berganti bahasa. Artikel Jurnal dan kode tetap dalam bahasa Inggris.",
        )}
      </p>
    </div>
  );
}

/** What is in one pane, in the window's right side or on a screen of its own on the phone. */
export function PaneContent({ pane }: { pane: Pane }) {
  const s = useSettings();
  const desktop = useMediaQuery("(min-width: 768px)");
  return (
    <>
          {pane === "appearance" && (
            <div className="space-y-6">
              <Group>
                <div data-setting={t("Appearance", "Tampilan")} className="px-4 py-4">
                  <div className="mb-3 text-[13px] text-fg max-md:text-[17px]">{t("Appearance", "Tampilan")}</div>
                  <div className="flex gap-4 max-md:justify-around">
                    {(["light", "dark", "auto"] as ThemePref[]).map((th) => (
                      <button key={th} onClick={() => s.update({ theme: th })} className="group flex flex-col items-center gap-1.5">
                        <span
                          className={`relative block h-[60px] w-[88px] overflow-hidden rounded-lg border-[3px] transition max-md:h-[132px] max-md:w-[70px] max-md:rounded-[16px] ${s.theme === th ? "border-accent" : "border-transparent group-hover:border-line-strong"}`}
                          style={{
                            background:
                              th === "light" ? "linear-gradient(135deg,#dbeafe,#f5f5f7)" : th === "dark" ? "linear-gradient(135deg,#1e293b,#0b0b0d)" : "linear-gradient(90deg,#dbeafe 0 50%,#0f172a 50% 100%)",
                          }}
                        >
                          <span className={`absolute top-2 left-2 h-[34px] w-[54px] rounded-[5px] shadow max-md:top-auto max-md:bottom-2 max-md:left-1.5 max-md:h-[92px] max-md:w-[52px] max-md:rounded-[10px] ${th === "dark" ? "bg-[#2c2c2e]" : "bg-white"}`}>
                            <span className="absolute top-1.5 left-1.5 flex gap-0.5 max-md:hidden">
                              <i className="size-1.5 rounded-full bg-[#ff5f57]" />
                              <i className="size-1.5 rounded-full bg-[#febc2e]" />
                              <i className="size-1.5 rounded-full bg-[#28c840]" />
                            </span>
                            <span className="absolute bottom-1.5 left-1.5 h-1.5 w-6 rounded-full" style={{ background: s.accent }} />
                          </span>
                        </span>
                        <span className={`text-[12px] capitalize max-md:text-[15px] ${s.theme === th ? "font-semibold text-fg" : "text-muted"}`}>{th === "light" ? t("Light", "Terang") : th === "dark" ? t("Dark", "Gelap") : t("Auto", "Otomatis")}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div data-setting={t("Accent colour", "Warna aksen")} className="px-4 py-4">
                  <div className="mb-3 text-[13px] text-fg max-md:text-[17px]">{t("Accent colour", "Warna aksen")}</div>
                  <div className="flex flex-wrap gap-2.5">
                    {accents.map((a) => (
                      <button
                        key={a.value}
                        title={a.name}
                        aria-label={`${t("Accent", "Aksen")} ${a.name}`}
                        onClick={() => s.update({ accent: a.value })}
                        className="grid size-6 place-items-center rounded-full max-md:size-[30px] shadow-[inset_0_0_0_1px_rgba(0,0,0,.15)]"
                        style={{ background: a.value }}
                      >
                        {s.accent === a.value && <span className="size-2 rounded-full bg-white" />}
                      </button>
                    ))}
                  </div>
                </div>
              </Group>
              <p className="text-[12px] leading-relaxed text-muted max-md:hidden">
                {t(
                  "Design rule: the shell stays restrained: app icons, case-study colours and primary actions keep their contrast. Every choice is saved on this device.",
                  "Aturan desain: tampilan sistem dibuat kalem, sementara ikon app, warna studi kasus, dan tombol utama tetap kontras. Semua pilihan disimpan di perangkat ini.",
                )}
              </p>
            </div>
          )}

          {pane === "wallpaper" && (
            <div className="space-y-5">
              <div className="grid grid-cols-3 gap-4 max-md:gap-3">
                {wallpapers.map((w) => (
                  <button key={w.id} onClick={() => s.update({ wallpaper: w.id })} className="group text-left">
                    <span className={`relative block aspect-[16/10] overflow-hidden rounded-xl border-[3px] transition max-md:aspect-[9/17] max-md:rounded-[18px] ${s.wallpaper === w.id ? "border-accent" : "border-transparent group-hover:border-line-strong"}`}>
                      <span className={`wp wp-thumb wp-${w.id}`} />
                    </span>
                    <span className="mt-1.5 block text-[12.5px] font-medium text-fg max-md:text-center max-md:text-[13px]">{w.name}</span>
                    <span className="block text-[11px] text-muted max-md:hidden">{w.note}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {pane === "desktop" && (
            <div className="space-y-5">
              {desktop && (
              <Group>
                <Row label={t("Size", "Ukuran")} hint={t("Dock icon size", "Ukuran ikon Dock")}>
                  <input type="range" min={40} max={68} value={s.dockSize} onChange={(e) => s.update({ dockSize: Number(e.target.value) })} className="w-40 accent-[var(--accent)]" />
                </Row>
                <Row label={t("Magnification", "Perbesar ikon")} hint={t("Icons grow as the pointer passes over them", "Ikon membesar saat kursor lewat di atasnya")}>
                  <Toggle label={t("Magnification", "Perbesar ikon")} on={s.magnify} onChange={(v) => s.update({ magnify: v })} />
                </Row>
                <Row label={t("Automatically hide the Dock", "Sembunyikan Dock otomatis")} hint={t("Move the pointer to the bottom of the screen to see it", "Arahkan kursor ke bawah layar untuk memunculkannya")}>
                  <Toggle label={t("Automatically hide the Dock", "Sembunyikan Dock otomatis")} on={s.dockAutoHide} onChange={(v) => s.update({ dockAutoHide: v })} />
                </Row>
                <Row label={t("Minimize windows using", "Efek minimize window")} hint={t("Hold Shift while minimizing for slow motion", "Tahan Shift saat minimize untuk slow motion")}>
                  <Segmented
                    size="sm"
                    value={s.minimizeEffect}
                    options={[
                      { value: "genie", label: t("Genie Effect", "Genie Effect") },
                      { value: "scale", label: t("Scale Effect", "Scale Effect") },
                    ]}
                    onChange={(v) => s.update({ minimizeEffect: v })}
                  />
                </Row>
              </Group>
              )}
              <Group>
                <Row label={t("Play intro on every visit", "Putar intro tiap kunjungan")} hint={t("The hello and your language, then the lock screen", "Sapaan hello dan pilihan bahasa, lalu layar kunci")}>
                  <Toggle label={t("Play intro", "Putar intro")} on={s.introEveryVisit} onChange={(v) => s.update({ introEveryVisit: v })} />
                </Row>
                {desktop && (
                <Row label={t("Desktop icons", "Ikon desktop")} hint={t("Put the icons back in their columns", "Kembalikan ikon ke kolomnya")}>
                  <button onClick={() => s.update({ iconPositions: {} })} className="rounded-md border border-line-strong px-2.5 py-1 text-[12px] text-fg hover:bg-hover max-md:border-0 max-md:text-[17px] max-md:text-accent">
                    {t("Clean Up", "Rapikan")}
                  </button>
                </Row>
                )}
              </Group>
              <Group>
                <Row label={t("Replay intro", "Putar lagi intro")} hint={t("Watch the boot sequence again", "Tampilkan lagi animasi boot")}>
                  <button onClick={() => useOS.getState().replayIntro()} className="rounded-md border border-line-strong px-2.5 py-1 text-[12px] text-fg hover:bg-hover max-md:border-0 max-md:text-[17px] max-md:text-accent">
                    {t("Replay", "Putar Lagi")}
                  </button>
                </Row>
                <Row label={t("Reset all settings", "Reset semua pengaturan")} hint={t("Theme, wallpaper, dock, drafts and sent items", "Tema, wallpaper, Dock, draft, dan pesan terkirim")}>
                  <button onClick={() => s.reset()} className="rounded-md border border-[#ff453a]/40 px-2.5 py-1 text-[12px] text-[#ff453a] hover:bg-[#ff453a]/10 max-md:border-0 max-md:text-[17px]">
                    {t("Reset", "Reset")}
                  </button>
                </Row>
              </Group>
            </div>
          )}

          {pane === "widgets" && <WidgetsPane />}
          {pane === "accessibility" && <AccessibilityPane />}
          {pane === "time" && <TimePane />}
          {pane === "language" && <LanguagePane />}

          {pane === "about" && (
            <div className="space-y-5">
              <div className="flex flex-col items-center gap-2 rounded-xl border border-line bg-win-2/60 py-8 text-center max-md:rounded-[22px] max-md:border-0 max-md:bg-(--cell)">
                <AppIcon app="system" size={72} />
                <div className="mt-2 text-lg font-bold text-fg">{profile.osName}</div>
                <div className="text-[12px] text-muted">{t("Version", "Versi")} 26.1 (Jakarta)</div>
              </div>
              <Group>
                {[
                  [t("Built with", "Dibuat dengan"), "Next.js 16 · React 19 · TypeScript"],
                  [t("Styling", "Styling"), "Tailwind CSS 4 · Motion"],
                  [t("State", "State"), t("Zustand (persisted to localStorage)", "Zustand (disimpan di localStorage)")],
                  ["Backend", t("Route Handlers · Zod validation", "Route Handlers · validasi Zod")],
                  [t("Weather", "Cuaca"), "Open-Meteo API"],
                ].map(([k, v]) => (
                  <Row key={k} label={k}>
                    <span className="text-right text-[12.5px] text-muted">{v}</span>
                  </Row>
                ))}
              </Group>
            </div>
          )}
    </>
  );
}
