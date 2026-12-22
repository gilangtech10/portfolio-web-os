"use client";

import type { ReactNode } from "react";
import { playlist } from "@/content/activity";
import { Artwork, Glyph, NEXT, PAUSE, PLAY, skip, toggle, usePlayer } from "./apps/player";
import { setBrightness, setWarmth, useDisplay } from "./Display";
import { useMediaQuery } from "./hooks";
import { I } from "./icons";
import { useNotices } from "./mobile/notices";
import { useOS, useSettings, wallpapers } from "./store";
import { t } from "@/lib/i18n";

/*
 * The desktop's Control Centre. The panel around it is the only glass here: a blur for each
 * module would be a lot of work for a small screen card.
 */

const MODULE = "rounded-[20px] bg-win/60 shadow-[0_0_0_.5px_var(--line),0_1px_4px_rgba(0,0,0,.06)] dark:bg-white/[.08]";

function Pill({ on, label, state, color = "bg-accent text-accent-ink", onClick, children }: { on: boolean; label: string; state: string; color?: string; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={on} className={`col-span-2 flex items-center gap-2.5 rounded-full p-2 pr-3 text-left transition active:scale-[.97] ${MODULE}`}>
      <span className={`grid size-9 shrink-0 place-items-center rounded-full transition-colors ${on ? color : "bg-black/[.08] dark:bg-white/15"}`}>{children}</span>
      <span className="min-w-0 text-[12.5px] leading-tight">
        <b className="block truncate font-semibold">{label}</b>
        <span className="block truncate text-[11.5px] text-muted">{state}</span>
      </span>
    </button>
  );
}

function Round({ on, label, color = "bg-accent text-accent-ink", onClick, children }: { on?: boolean; label: string; color?: string; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={on} aria-label={label} title={label} className={`grid aspect-square place-items-center rounded-full transition active:scale-90 ${on ? `${color} shadow-sm` : `${MODULE} rounded-full hover:bg-win`}`}>
      {children}
    </button>
  );
}

/** Filled up to its value, with the icon lying in the fill. */
function Slider({ label, value, onChange, icon }: { label: string; value: number; onChange: (v: number) => void; icon: ReactNode }) {
  return (
    <div className={`col-span-4 px-3.5 pt-2.5 pb-3 ${MODULE}`}>
      <div className="mb-1.5 text-[12.5px] font-semibold">{label}</div>
      <div className="relative h-[22px] overflow-hidden rounded-full bg-black/[.09] focus-within:outline-2 focus-within:outline-accent dark:bg-white/15">
        <span className="absolute inset-y-0 left-0 rounded-full bg-white shadow-[0_0_3px_rgba(0,0,0,.3)]" style={{ width: `calc(22px + (100% - 22px) * ${value})` }} />
        <span className="pointer-events-none absolute inset-y-0 left-1 grid w-[15px] place-items-center text-[#6e6e73]">{icon}</span>
        <input type="range" min={0} max={100} value={Math.round(value * 100)} onChange={(e) => onChange(Number(e.target.value) / 100)} aria-label={label} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      </div>
    </div>
  );
}

function NowPlaying() {
  const p = usePlayer();
  const track = playlist[p.index];
  const button = "grid size-8 place-items-center rounded-full hover:bg-hover active:scale-90";
  return (
    <div className={`col-span-2 row-span-2 flex flex-col p-3 ${MODULE}`}>
      <button onClick={() => useOS.getState().open("music")} aria-label={t("Open Music", "Buka Musik")} className="flex items-center gap-2.5 text-left">
        <Artwork t={track} className="size-10 shrink-0 rounded-[9px] shadow-sm" />
        <span className="min-w-0 text-[12.5px] leading-tight">
          <b className="block truncate font-semibold">{track.title}</b>
          <span className="block truncate text-[11.5px] text-muted">{p.playing ? track.artist : t("Not Playing", "Tidak ada lagu")}</span>
        </span>
      </button>
      <div className="mt-auto flex items-center justify-around">
        <button onClick={() => skip(-1)} aria-label={t("Previous", "Sebelumnya")} className={button}>
          <Glyph d={NEXT} size={17} flip />
        </button>
        <button onClick={toggle} aria-label={p.playing ? t("Pause", "Jeda") : t("Play", "Putar")} className={button}>
          <Glyph d={p.playing ? PAUSE : PLAY} size={22} />
        </button>
        <button onClick={() => skip(1)} aria-label={t("Next", "Berikutnya")} className={button}>
          <Glyph d={NEXT} size={17} />
        </button>
      </div>
    </div>
  );
}

const HalfCircle = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
    <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
  </svg>
);

/** `close`: for what makes the menu pointless, such as showing all windows. */
export function ControlCenter({ close }: { close: () => void }) {
  const s = useSettings();
  const { brightness, warmth } = useDisplay();
  const dnd = useNotices((n) => n.dnd);
  const windows = useOS((o) => o.windows);
  const systemDark = useMediaQuery("(prefers-color-scheme: dark)");
  const dark = s.theme === "dark" || (s.theme === "auto" && systemDark);
  const os = useOS.getState();

  return (
    <div className="grid w-[308px] grid-cols-4 gap-2.5" role="group" aria-label={t("Control Center", "Control Center")}>
      <Pill label={t("Dark Mode", "Dark Mode")} state={s.theme === "auto" ? t("Automatic", "Otomatis") : dark ? t("On", "Aktif") : t("Off", "Nonaktif")} on={dark} onClick={() => s.update({ theme: dark ? "light" : "dark" })}>
        <HalfCircle />
      </Pill>
      <NowPlaying />
      <Pill label={t("Focus", "Focus")} state={dnd ? t("No banners", "Tanpa banner") : t("Off", "Nonaktif")} on={dnd} color="bg-[#5e5ce6] text-white" onClick={() => useNotices.getState().setDnd(!dnd)}>
        <I.moon size={17} fill="currentColor" />
      </Pill>

      <Slider label={t("Display", "Layar")} value={brightness} onChange={setBrightness} icon={<I.sun size={14} />} />
      <Slider label="Night Shift" value={warmth} onChange={setWarmth} icon={<I.moon size={13} />} />

      <Round label={s.showWidgets ? t("Hide widgets", "Sembunyikan widget") : t("Show widgets", "Tampilkan widget")} on={s.showWidgets} onClick={() => s.update({ showWidgets: !s.showWidgets })}>
        <I.grid size={20} />
      </Round>
      <Round label={s.reduceTransparency ? t("Use glass again", "Pakai efek kaca lagi") : t("Reduce transparency", "Kurangi transparansi")} on={s.reduceTransparency} color="bg-[#34c759] text-white" onClick={() => s.update({ reduceTransparency: !s.reduceTransparency })}>
        <I.sidebar size={20} />
      </Round>
      <Round
        label="Mission Control"
        onClick={() => {
          close();
          if (windows.some((w) => !w.minimized)) os.setSpread("mission");
        }}
      >
        <I.tabs size={20} />
      </Round>
      <Round
        label={t("Lock screen", "Kunci layar")}
        onClick={() => {
          close();
          os.replayIntro("lock");
        }}
      >
        <I.lock size={19} />
      </Round>

      <div className={`col-span-4 p-3 ${MODULE}`}>
        <div className="mb-2 flex justify-between text-[12.5px]">
          <b className="font-semibold">Wallpaper</b>
          <span className="text-muted">{wallpapers.find((w) => w.id === s.wallpaper)?.name}</span>
        </div>
        <div className="grid grid-cols-6 gap-2">
          {wallpapers.map((w) => (
            <button key={w.id} title={w.name} aria-label={w.name} aria-pressed={s.wallpaper === w.id} onClick={() => s.update({ wallpaper: w.id })} className={`relative aspect-[4/3] overflow-hidden rounded-[8px] ring-2 ${s.wallpaper === w.id ? "ring-accent" : "ring-transparent"}`}>
              <span className={`wp wp-thumb wp-${w.id}`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
