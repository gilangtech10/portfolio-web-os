"use client";

import type { MouseEvent } from "react";
import { profile } from "@/content/profile";
import { I } from "../icons";
import { appMeta } from "../meta";
import { useOS, useSettings } from "../store";
import { useLift } from "./Lift";
import { useHome } from "./home";
import { launch } from "./tasks";
import { t } from "@/lib/i18n";

const about = (el: Element) => launch("about", el, () => useOS.getState().open("about"));
const resume = () => useOS.getState().open("resume");
const write = () => useOS.getState().open("mail", "compose:");

/**
 * Who this is, across the top of the first home page: like the poster of a contact on an iPhone, with the two
 * things a visitor comes for. `data-widget`: About Me opens out of it, and closes back into it.
 */
export function ProfileCard() {
  const editing = useHome((s) => s.editing);
  const hold = useLift(() => [
    { label: t("See Resume", "Lihat CV"), icon: <I.file size={18} />, run: resume },
    { label: t("Contact Me", "Hubungi Saya"), icon: <I.mail size={18} />, run: write },
    { label: appMeta.about.title, icon: <I.person size={18} />, run: () => about(document.querySelector('[data-widget="about"]')!) },
    { label: t("Edit Home Screen", "Edit Layar Home"), icon: <I.grid size={18} />, run: () => useHome.getState().setEditing(true) },
    { label: t("Remove Widget", "Hapus Widget"), icon: <I.trash size={18} />, danger: true, run: () => useSettings.getState().update({ homeWidgets: useSettings.getState().homeWidgets.filter((w) => w !== "profile") }) },
  ]);
  // While icons jiggle a tap opens nothing; it gets through to the page, which ends the editing.
  const tap = (run: (el: HTMLElement) => void) => (e: MouseEvent<HTMLElement>) => {
    if (useHome.getState().editing) return;
    e.stopPropagation();
    run(e.currentTarget);
  };
  const button = "flex h-9 items-center justify-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-semibold whitespace-nowrap transition active:scale-95 active:opacity-80";

  return (
      <div
        {...hold}
        data-widget="about"
        role="button"
        tabIndex={0}
        aria-label={`${profile.name}, ${profile.role}. ${profile.availability}`}
        onClick={tap(about)}
        onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && about(e.currentTarget)}
        className={`profile-card no-callout relative h-full w-full overflow-hidden rounded-[26px] text-left text-[#10213c] outline-none focus-visible:ring-2 focus-visible:ring-white ${editing ? "jiggle-wide" : ""}`}
      >
        {profile.photo && (
          // The studio's white behind the portrait takes on the card's colour; a touch brighter, so its edge doesn't show.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.photo} alt="" width={640} height={640} draggable={false} className="pointer-events-none absolute -right-[34px] bottom-0 h-[160px] w-auto brightness-[1.02] mix-blend-multiply select-none" />
        )}
        <div className="relative flex h-full flex-col p-4">
          <span className="flex items-center gap-1.5 text-[11.5px] leading-[14px] font-semibold text-[#12702b]">
            <span className="size-[7px] shrink-0 rounded-full bg-[#28b24a]" />
            {profile.availability}
          </span>
          <span className="mt-2 w-[56%] text-[25px] leading-[27px] font-bold tracking-[-0.025em] text-balance">{profile.name}</span>
          <span className="mt-1 text-[13px] leading-[17px] font-medium text-[#10213c]/70">{profile.role}</span>
          <div className="mt-auto flex gap-2">
            <button onClick={tap(resume)} onPointerDown={(e) => e.stopPropagation()} className={`${button} bg-[#0a6cff] text-white shadow-[0_4px_12px_rgba(10,90,220,.35)]`}>
              <I.file size={14} /> {t("Resume", "CV")}
            </button>
            <button onClick={tap(write)} onPointerDown={(e) => e.stopPropagation()} className={`${button} bg-white/85 text-[#10213c] shadow-[0_2px_8px_rgba(20,50,100,.16)]`}>
              <I.mail size={14} /> {t("Contact", "Kontak")}
            </button>
          </div>
        </div>
      </div>
  );
}
