"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { create } from "zustand";
import { profile } from "@/content/profile";
import { t } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";
import { AppIcon, I } from "./icons";
import type { AppId } from "./meta";
import { useOS, useSettings } from "./store";
import { Avatar } from "./ui";

const useWelcome = create<{ open: boolean }>(() => ({ open: false }));

/** Says who this is and where to start. Also in the Help menu. */
export const showWelcome = () => useWelcome.setState({ open: true });

const GREETED = "gilang-greeted";

/** For who switched the intro off, which the panel otherwise follows: once per visit, not again when the page is reloaded. */
export function greet(delay: number) {
  try {
    if (sessionStorage.getItem(GREETED)) return;
    sessionStorage.setItem(GREETED, "1");
  } catch {
    // Storage is blocked: greet every time.
  }
  setTimeout(showWelcome, delay);
}

/** How to get around, for a visitor who chose to look around alone. */
function hint() {
  const phone = window.matchMedia("(max-width: 767px)").matches;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  useOS.getState().notify({
    app: "mail",
    title: profile.name,
    body: phone
      ? t("Swipe up from the bottom to return to the Home Screen, or tap the round button for the menu. Press and hold an item for more options.", "Swipe ke atas dari bawah layar untuk kembali ke Home, atau ketuk tombol bulat untuk membuka menu. Tekan lama sebuah item untuk pilihan lainnya.")
      : touch
        ? t("Tap a folder to open it, or the magnifier to search. Tap this message to contact me.", "Ketuk folder untuk membukanya, atau ikon kaca pembesar untuk mencari. Ketuk pesan ini untuk menghubungi saya.")
        : t("Double-click a project folder to open it, or press Ctrl K / ⌘K to search. Click this message to contact me.", "Klik dua kali folder proyek untuk membukanya, atau tekan Ctrl K / ⌘K untuk mencari. Klik pesan ini untuk menghubungi saya."),
    action: { app: "mail", payload: `compose:${t("Message from your portfolio", "Pesan dari portofolio Anda")}` },
  });
}

function Choice({ app, title, text, onClick }: { app: AppId; title: string; text: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3.5 rounded-2xl p-3 text-left outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-accent active:bg-hover">
      <AppIcon app={app} size={44} />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-fg max-md:text-[17px]">{title}</span>
        <span className="block text-[13px] leading-snug text-muted max-md:text-[14px]">{text}</span>
      </span>
      <I.chevronRight size={16} className="shrink-0 text-faint" />
    </button>
  );
}

/** In their own words, so everyone finds theirs. */
const LANGUAGES = [
  { id: "en", name: "English" },
  { id: "id", name: "Bahasa Indonesia" },
] as const;

/** A panel in the middle of the desktop, a sheet on the phone. A real <dialog>, so the keyboard stays in it and Esc closes it. */
export function Welcome() {
  const open = useWelcome((s) => s.open);
  const dialog = useRef<HTMLDialogElement>(null);
  const lang = useLang();

  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    // Not on the first choice: the Enter that unlocked the screen, pressed twice, would pick it.
    dialog.current?.focus();
  }, [open]);

  if (!open) return null;

  const close = () => {
    useWelcome.setState({ open: false });
    useSettings.getState().update({ welcomed: true });
  };
  const go = (run: () => void) => () => {
    close();
    run();
  };
  const explore = () => {
    const first = !useSettings.getState().welcomed;
    close();
    if (first) setTimeout(hint, 900);
  };
  const os = useOS.getState();
  const bold = (s: ReactNode) => <strong className="font-semibold text-fg">{s}</strong>;

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby="welcome-title"
      aria-describedby="welcome-body"
      onCancel={(e) => {
        e.preventDefault();
        explore();
      }}
      // The desktop underneath has its own keys.
      onKeyDown={(e) => e.stopPropagation()}
      className="welcome os-alert m-auto max-h-[calc(100dvh-48px)] w-[480px] max-w-none overflow-y-auto rounded-[26px] bg-win p-6 text-fg shadow-[0_0_0_.5px_var(--line-strong),0_30px_80px_rgba(0,0,0,.35)] outline-none max-md:mx-0 max-md:mb-0 max-md:w-full max-md:rounded-t-[34px] max-md:rounded-b-none max-md:px-5 max-md:pt-7 max-md:pb-[calc(20px+env(safe-area-inset-bottom))]"
    >
      <div role="group" aria-label={t("Language", "Bahasa")} className="mx-auto mb-5 grid w-full max-w-[320px] grid-cols-2 rounded-full bg-black/[.06] p-1 dark:bg-white/[.1]">
        {LANGUAGES.map((l) => (
          <button
            key={l.id}
            lang={l.id}
            aria-pressed={lang === l.id}
            onClick={() => useSettings.getState().update({ language: l.id })}
            className={`h-9 rounded-full text-[14px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-accent max-md:h-10 max-md:text-[15px] ${lang === l.id ? "bg-win text-fg shadow-[0_1px_3px_rgba(0,0,0,.2)] dark:bg-white/[.22]" : "text-muted hover:text-fg"}`}
          >
            {l.name}
          </button>
        ))}
      </div>
      <div className="flex flex-col items-center text-center">
        <Avatar size={76} className="rounded-full! shadow-[0_0_0_1px_var(--line),0_4px_14px_rgba(0,0,0,.12)]" />
        <h1 id="welcome-title" className="mt-3.5 text-[24px] leading-tight font-bold tracking-tight max-md:text-[30px]">
          {t("Welcome", "Selamat datang")}
        </h1>
        <p id="welcome-body" className="mt-2 max-w-[380px] text-[14px] leading-relaxed text-muted max-md:text-[16px]">
          {t("I'm", "Saya")} {bold(profile.name)}
          {t(
            ", a full-stack developer based in Jakarta. I develop e-commerce platforms, ERP systems and other business applications. This portfolio contains my work experience, project case studies and contact details.",
            ", full-stack developer di Jakarta. Saya mengembangkan platform e-commerce, sistem ERP, dan aplikasi bisnis lainnya. Portofolio ini memuat pengalaman kerja, studi kasus proyek, dan kontak saya.",
          )}
        </p>
      </div>

      <div className="mt-5 space-y-1">
        <Choice app="resume" title={t("View resume", "Lihat CV")} text={t("For recruiters: experience, skills and education", "Untuk HRD: pengalaman, keahlian, dan pendidikan")} onClick={go(() => os.open("resume"))} />
        <Choice app="projects" title={t("View projects", "Lihat proyek")} text={t("Case studies with scope, role and results", "Studi kasus: ruang lingkup, peran, dan hasil")} onClick={go(() => os.open("projects"))} />
        <Choice
          app="mail"
          title={t("Discuss a project", "Diskusikan proyek")}
          text={t("For clients: share your requirements and timeline", "Untuk klien: sampaikan kebutuhan dan target waktu")}
          onClick={go(() => os.open("mail", `compose:${t("Project inquiry", "Diskusi proyek")}`))}
        />
      </div>

      <button onClick={explore} className="mt-4 w-full rounded-full bg-accent py-2.5 text-[14px] font-semibold text-accent-ink outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 max-md:py-3.5 max-md:text-[17px]">
        {t("Explore the portfolio", "Jelajahi portofolio")}
      </button>
    </dialog>
  );
}
