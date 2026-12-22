"use client";

import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { askFirst } from "../Alert";
import { WidgetContent } from "../Widgets";
import { useViewport } from "../hooks";
import { AppIcon, I } from "../icons";
import { useSettings, wallpapers } from "../store";
import { tidy, widgetList, type WidgetId } from "../widgetLayout";
import { ProfileCard } from "./ProfileCard";
import { liftUp } from "./Lift";
import { IOS_EASE, haptic, useLongPress, usePan } from "./gesture";
import { WIDGET_H, resetHome, useHome, useHomeWidgets, widgetRows, widgetRowsThatFit } from "./home";
import { markLaunch } from "./tasks";
import { t } from "@/lib/i18n";

/* The widgets above the icons on the first home page: which ones is up to the visitor. */

/** The app a widget opens, which comes out of it. The others go to a page of the web or to a project. */
const APP: Partial<Record<WidgetId, string>> = { experience: "resume", calendar: "calendar", clock: "clock", weather: "weather", music: "music", contributions: "browser", opensource: "browser" };

const isMedium = (id: WidgetId) => widgetList.find((w) => w.id === id)!.size === "medium";

const setWidgets = (homeWidgets: WidgetId[]) => useSettings.getState().update({ homeWidgets });
export const removeWidget = (id: WidgetId) => setWidgets(useSettings.getState().homeWidgets.filter((w) => w !== id));

/** The grey minus in the corner of what can be taken off the home screen. */
export function RemoveBadge({ label, onClick, className = "" }: { label: string; onClick: () => void; className?: string }) {
  return (
    <motion.button
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 520, damping: 28 }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        haptic();
        onClick();
      }}
      aria-label={label}
      // Larger to the finger than to the eye.
      className={`absolute z-10 grid size-9 place-items-center ${className}`}
    >
      <span className="grid size-[23px] place-items-center rounded-full bg-[rgba(225,225,230,.95)] text-[#1d1d1f] shadow-[0_1px_4px_rgba(0,0,0,.3)]">
        <I.minus size={14} strokeWidth={3} />
      </span>
    </motion.button>
  );
}

function Slot({ id }: { id: WidgetId }) {
  const editing = useHome((s) => s.editing);
  const { name } = widgetList.find((w) => w.id === id)!;
  const hold = useLongPress((el) =>
    liftUp(el, [
      { label: t("Edit Home Screen", "Edit Layar Home"), icon: <I.grid size={18} />, run: () => useHome.getState().setEditing(true) },
      { label: t("Remove Widget", "Hapus Widget"), icon: <I.trash size={18} />, run: () => removeWidget(id), danger: true },
    ]),
  );
  return (
    <motion.div layout="position" className={`relative ${isMedium(id) ? "col-span-2" : ""}`} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7, transition: { duration: 0.18 } }} transition={{ type: "spring", stiffness: 420, damping: 34 }}>
      {id === "profile" ? (
        <ProfileCard />
      ) : (
        <div {...(editing ? {} : hold)} data-widget={APP[id]} onClickCapture={(e) => (hold.onClickCapture(e), APP[id] && markLaunch(APP[id], e.currentTarget))} inert={editing} className={`no-callout h-full rounded-[22px] ${editing ? "jiggle-wide" : ""}`}>
          <WidgetContent id={id} />
        </div>
      )}
      {editing && <RemoveBadge label={t(`Remove ${name}`, `Hapus ${name}`)} onClick={() => removeWidget(id)} className="-top-3 -left-3" />}
    </motion.div>
  );
}

export function HomeWidgets() {
  const ids = useHomeWidgets();
  const tone = useTone();
  if (!ids.length) return null;
  return (
    <div className="widgets widgets-home mb-5 grid grid-cols-2 gap-x-3 gap-y-5 px-[9px]" data-tone={tone} style={{ gridAutoRows: WIDGET_H }}>
      <AnimatePresence mode="popLayout" initial={false}>
        {ids.map((id) => (
          <Slot key={id} id={id} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function useTone() {
  const wallpaper = useSettings((s) => s.wallpaper);
  return wallpapers.find((w) => w.id === wallpaper)?.tone ?? "dark";
}

/* ───────────────────────── Choosing them ───────────────────────── */

/** Every widget as it looks, in a sheet from below: a tap puts it on the home screen or takes it off. */
export function WidgetGallery() {
  const open = useHome((s) => s.gallery);
  return <AnimatePresence>{open && <Gallery key="gallery" />}</AnimatePresence>;
}

function Gallery() {
  const chosen = useHomeWidgets();
  const { vh } = useViewport();
  const tone = useTone();
  const y = useMotionValue(0);
  const close = () => useHome.setState({ gallery: false });

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && useHome.setState({ gallery: false });
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const pan = usePan({
    onStart: () => y.stop(),
    onMove: ({ dy }) => y.set(Math.max(0, dy)),
    onEnd: ({ dy, vy }) => (dy > 120 || vy > 0.6 ? close() : animate(y, 0, { type: "spring", stiffness: 480, damping: 40 })),
  });

  const fits = (id: WidgetId) => widgetRows([...chosen, id]) <= widgetRowsThatFit(vh);
  const full = widgetList.some((w) => !chosen.includes(w.id) && !fits(w.id));
  const reset = () =>
    askFirst({
      title: t("Reset the Home Screen?", "Reset Layar Home?"),
      body: t("Icons, folders and widgets go back to how they were on your first visit.", "Ikon, folder, dan widget kembali seperti saat pertama kali Anda berkunjung."),
      confirm: "Reset",
      icon: <AppIcon app="settings" size={56} />,
      run: resetHome,
    });

  const tile = (id: WidgetId): ReactNode => {
    const w = widgetList.find((x) => x.id === id)!;
    const on = chosen.includes(id);
    const can = on || fits(id);
    return (
      <button key={id} aria-pressed={on} disabled={!can} onClick={() => (haptic(), on ? removeWidget(id) : setWidgets([...chosen, id]))} className={`relative min-w-0 text-center transition active:scale-[.97] disabled:opacity-40 ${isMedium(id) ? "col-span-2" : ""}`}>
        <span className="pointer-events-none block text-left" style={{ height: WIDGET_H }} inert>
          {id === "profile" ? <ProfileCard /> : <WidgetContent id={id} />}
        </span>
        <span className="mt-2 block truncate text-[15px] font-semibold text-fg">{w.name}</span>
        <span className="line-clamp-2 text-[13px] leading-snug text-muted">{w.hint}</span>
        <span className={`absolute -top-2 -right-1.5 grid size-7 place-items-center rounded-full text-white shadow-[0_2px_8px_rgba(0,0,0,.3)] ${on ? "bg-[#34c759]" : "bg-[#0a84ff]"}`}>{on ? <I.check size={16} strokeWidth={3} /> : <I.plus size={17} strokeWidth={2.8} />}</span>
      </button>
    );
  };

  return (
    <motion.div className="absolute inset-0 z-[60]" role="dialog" aria-label={t("Widgets", "Widget")}>
      <motion.div className="absolute inset-0 bg-black/35" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
      <motion.div className="phone-lift absolute inset-x-0 bottom-0 top-[calc(var(--status)+18px)]" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%", transition: { duration: 0.28, ease: IOS_EASE } }} transition={{ duration: 0.44, ease: IOS_EASE }}>
        <motion.div className="flex h-full flex-col overflow-hidden rounded-t-[34px] bg-(--group) text-fg shadow-[0_-10px_40px_rgba(0,0,0,.3)]" style={{ y }}>
          <div {...pan} className="relative shrink-0 touch-none px-5 pt-5 pb-3">
            <span aria-hidden className="absolute inset-x-0 top-2 mx-auto h-[5px] w-9 rounded-full bg-fg/20" />
            <div className="flex items-center justify-between">
              <h2 className="text-[26px] font-bold tracking-tight">{t("Widgets", "Widget")}</h2>
              <button onPointerDown={(e) => e.stopPropagation()} onClick={close} aria-label={t("Close", "Tutup")} className="grid size-9 place-items-center rounded-full bg-black/[.07] active:opacity-50 dark:bg-white/15">
                <I.x size={15} strokeWidth={2.6} />
              </button>
            </div>
            <p className="mt-0.5 text-[14px] text-muted">{full ? t("The space for widgets is used up. Take one off to choose another.", "Tempat widget sudah penuh. Hapus satu untuk memilih yang lain.") : t("Tap to add one to your Home Screen, or to take it off.", "Ketuk untuk menambahkan ke layar Home, atau menghapusnya.")}</p>
          </div>
          <div className="os-scroll widgets widgets-home min-h-0 flex-1 overscroll-contain px-5 pt-3 pb-12" data-tone={tone}>
            <div className="grid grid-flow-dense grid-cols-2 gap-x-4 gap-y-7">{tidy(widgetList.map((w) => w.id)).map(tile)}</div>
            <button onClick={reset} className="mt-8 h-[50px] w-full rounded-full bg-(--cell) text-[16px] font-semibold text-[#ff3b30] active:opacity-60">
              {t("Reset Home Screen", "Reset Layar Home")}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
