"use client";

import { profile } from "@/content/profile";
import { useOS, useSettings, type Win } from "./store";
import { appMeta, type AppId } from "./meta";
import { AppIcon, I } from "./icons";
import { StandaloneLink } from "./Window";
import { ProjectsApp, ProjectViewer } from "./apps/ProjectsApp";
import { InfoApp } from "./finder/InfoApp";
import { openProject } from "./finder/files";
import { JournalApp, ArticleViewer, openArticle } from "./apps/JournalApp";
import { Btn } from "./ui";
import { useMediaQuery } from "./hooks";
import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import { SketchTitleActions } from "./apps/sketch/TitleActions";
import { t } from "@/lib/i18n";

/*
 * Apps are separate chunks, so the desktop itself starts quickly. Once it is up and idle,
 * preloadApps() fetches them in the background and opening one is still instant (also offline).
 */
const MailApp = dynamic(() => import("./apps/MailApp").then((m) => m.MailApp), { ssr: false });
const TerminalApp = dynamic(() => import("./apps/TerminalApp").then((m) => m.TerminalApp), { ssr: false });
const SettingsApp = dynamic(() => import("./apps/SettingsApp").then((m) => m.SettingsApp), { ssr: false });
const CryptoApp = dynamic(() => import("./apps/crypto/CryptoApp").then((m) => m.CryptoApp), { ssr: false });
const CipherScreen = dynamic(() => import("./apps/crypto/CryptoApp").then((m) => m.CipherScreen), { ssr: false });
const CalculatorApp = dynamic(() => import("./apps/CalculatorApp").then((m) => m.CalculatorApp), { ssr: false });
const ClockApp = dynamic(() => import("./apps/ClockApp").then((m) => m.ClockApp), { ssr: false });
const WeatherApp = dynamic(() => import("./apps/WeatherApp").then((m) => m.WeatherApp), { ssr: false });
const CalendarApp = dynamic(() => import("./apps/CalendarApp").then((m) => m.CalendarApp), { ssr: false });
const NotesApp = dynamic(() => import("./apps/notes/NotesApp").then((m) => m.NotesApp), { ssr: false });
const NoteWindow = dynamic(() => import("./apps/notes/NotesApp").then((m) => m.NoteWindow), { ssr: false });
const StoreApp = dynamic(() => import("./apps/StoreApp").then((m) => m.StoreApp), { ssr: false });
const StoreProduct = dynamic(() => import("./apps/StoreApp").then((m) => m.StoreProduct), { ssr: false });
const MessagesApp = dynamic(() => import("./apps/MessagesApp").then((m) => m.MessagesApp), { ssr: false });
const MessageScreen = dynamic(() => import("./apps/MailPhone").then((m) => m.MessageScreen), { ssr: false });
const ComposeSheet = dynamic(() => import("./apps/MailPhone").then((m) => m.ComposeSheet), { ssr: false });
const SettingScreen = dynamic(() => import("./apps/settings/Phone").then((m) => m.SettingScreen), { ssr: false });
const PhotosApp = dynamic(() => import("./apps/PhotosApp").then((m) => m.PhotosApp), { ssr: false });
const MusicApp = dynamic(() => import("./apps/MusicApp").then((m) => m.MusicApp), { ssr: false });
const RemindersApp = dynamic(() => import("./apps/RemindersApp").then((m) => m.RemindersApp), { ssr: false });
const MapsApp = dynamic(() => import("./apps/MapsApp").then((m) => m.MapsApp), { ssr: false });
const BrowserApp = dynamic(() => import("./apps/browser/BrowserApp").then((m) => m.BrowserApp), { ssr: false });
const AboutContent = dynamic(() => import("@/components/AboutContent").then((m) => m.AboutContent), { ssr: false });
const ResumeContent = dynamic(() => import("@/components/ResumeContent").then((m) => m.ResumeContent), { ssr: false });
const AboutPhone = dynamic(() => import("./apps/AboutPhone").then((m) => m.AboutPhone), { ssr: false });
const ResumePhone = dynamic(() => import("./apps/ResumePhone").then((m) => m.ResumePhone), { ssr: false });
const ResearchContent = dynamic(() => import("@/components/ResearchContent").then((m) => m.ResearchContent), { ssr: false });
const CertificatesContent = dynamic(() => import("@/components/CertificatesContent").then((m) => m.CertificatesContent), { ssr: false });
// Sketch pulls in rough.js and a handwriting font, so it loads only when opened.
const SketchApp = dynamic(() => import("./apps/sketch/SketchApp").then((m) => m.SketchApp), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-[13px] text-muted">{t("Opening Sketch…", "Membuka Sketsa…")}</div>,
});

const onPhone = () => window.matchMedia("(max-width: 767px)").matches;

export function preloadApps() {
  return Promise.allSettled([
    import("./apps/MailApp"),
    import("./apps/TerminalApp"),
    import("./apps/SettingsApp"),
    import("./apps/crypto/CryptoApp"),
    import("./apps/CalculatorApp"),
    import("./apps/ClockApp"),
    import("./apps/WeatherApp"),
    import("./apps/CalendarApp"),
    import("./apps/notes/NotesApp"),
    import("./apps/StoreApp"),
    import("./apps/MessagesApp"),
    import("./apps/PhotosApp"),
    import("./apps/MusicApp"),
    import("./apps/RemindersApp"),
    import("./apps/MapsApp"),
    import("./apps/browser/BrowserApp"),
    // The phone has pages of its own for these two.
    ...(onPhone() ? [import("./apps/AboutPhone"), import("./apps/ResumePhone")] : [import("@/components/AboutContent"), import("@/components/ResumeContent")]),
    import("@/components/ResearchContent"),
    import("@/components/CertificatesContent"),
  ]);
}

const compose = (subject = "") => useOS.getState().open("mail", `compose:${subject}`);

function SystemAbout() {
  return (
    <div className="flex h-full flex-col items-center px-6 pt-6 pb-5 text-center">
      <AppIcon app="system" size={96} />
      <h2 className="mt-4 text-2xl font-bold tracking-tight text-fg">{profile.osName}</h2>
      <p className="text-[12px] text-muted">{t("Version", "Versi")} 26.1 (Jakarta)</p>
      <dl className="mt-5 w-full space-y-1.5 text-[12px]">
        {[
          ["Chip", "Full-Stack · TypeScript"],
          ["Memory", t("6+ years in IT", "6+ tahun di bidang IT")],
          ["Startup disk", "Next.js 16"],
          [t("Location", "Lokasi"), profile.location],
          ["Serial", `${profile.initials}-2026-JKT`],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="font-semibold text-fg">{k}</dt>
            <dd className="text-right text-muted">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto flex gap-2">
        <Btn onClick={() => useOS.getState().open("resume")}>{t("More Info…", "Info Lengkap…")}</Btn>
      </div>
      <p className="mt-3 text-[10px] text-faint">™ and © 2026 {profile.name}. All rights reserved.</p>
    </div>
  );
}

/** The page on the site with the same content, if there is one. */
export function pageOf(win: Win) {
  if ((win.app === "project" || win.app === "product") && win.payload) return `/work/${win.payload}`;
  if (win.app === "article" && win.payload) return `/journal/${win.payload}`;
  return appMeta[win.app].href;
}

export function windowToolbar(win: Win) {
  if (win.app === "sketch") return <SketchTitleActions />;
  const href = pageOf(win);
  return href ? <StandaloneLink href={href} /> : null;
}

/** Keeps trouble in one app (say, its files can't be fetched) from taking the whole desktop down. */
class AppBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="grid h-full place-items-center bg-win p-6 text-center">
        <div>
          <h2 className="text-[17px] font-bold text-fg">{t("This app couldn't open", "App ini gagal dibuka")}</h2>
          <p className="mt-1 mb-4 text-[13px] text-muted">{t("Check your connection, then reload the page.", "Periksa koneksi Anda, lalu muat ulang halaman.")}</p>
          <Btn onClick={() => window.location.reload()}>{t("Reload", "Muat Ulang")}</Btn>
        </div>
      </div>
    );
  }
}

/** Apps that follow the text size. The others are laid out to the pixel (Calculator, Sketch, Maps) or show someone else's page. */
const READING: AppId[] = ["projects", "project", "info", "about", "resume", "journal", "article", "notes", "note", "store", "product", "message", "compose", "setting", "research", "certificates", "mail", "messages", "terminal", "crypto", "cipher", "reminders", "settings"];

/** `still`: drawn as a picture, in the phone's app switcher. */
export function AppContent(props: { win: Win; still?: boolean }) {
  const textSize = useSettings((s) => s.textSize);
  return (
    <AppBoundary>
      {/* Always there, so changing the size doesn't start the app afresh. */}
      <div className="h-full" style={{ zoom: READING.includes(props.win.app) ? textSize : 1 }}>
        <AppView {...props} />
      </div>
    </AppBoundary>
  );
}

function AppView({ win, still }: { win: Win; still?: boolean }) {
  const phone = useMediaQuery("(max-width: 767px)");
  switch (win.app) {
    case "projects":
      return <ProjectsApp win={win} />;
    case "project":
      return <ProjectViewer slug={win.payload ?? ""} />;
    case "info":
      return <InfoApp id={win.payload ?? ""} />;
    case "journal":
      return <JournalApp win={win} />;
    case "article":
      return <ArticleViewer slug={win.payload ?? ""} />;
    case "store":
      return <StoreApp win={win} />;
    case "product":
      return <StoreProduct slug={win.payload ?? ""} />;
    case "messages":
      return <MessagesApp />;
    // Screens of the phone.
    case "message":
      return <MessageScreen id={win.payload ?? ""} />;
    case "compose":
      return <ComposeSheet subject={win.payload ?? ""} nonce={win.nonce} />;
    case "setting":
      return <SettingScreen payload={win.payload ?? "about"} />;
    case "notes":
      return <NotesApp />;
    case "note":
      return <NoteWindow id={win.payload ?? ""} />;
    case "mail":
      return <MailApp win={win} />;
    case "browser":
      return <BrowserApp win={win} still={still} />;
    case "terminal":
      return <TerminalApp win={win} />;
    case "sketch":
      return <SketchApp win={win} />;
    case "settings":
      return <SettingsApp win={win} />;
    case "crypto":
      return <CryptoApp win={win} />;
    case "cipher":
      return <CipherScreen id={win.payload ?? ""} />;
    case "calculator":
      return <CalculatorApp win={win} />;
    case "clock":
      return <ClockApp />;
    case "weather":
      return <WeatherApp />;
    case "calendar":
      return <CalendarApp />;
    case "photos":
      return <PhotosApp />;
    case "music":
      return <MusicApp />;
    case "reminders":
      return <RemindersApp />;
    case "maps":
      return <MapsApp />;
    case "system":
      return <SystemAbout />;
    case "research":
      return (
        <div className="os-scroll h-full">
          <ResearchContent onProject={openProject} onArticle={openArticle} />
        </div>
      );
    case "certificates":
      return <CertificatesContent contained />;
    case "about":
      if (phone) return <AboutPhone />;
      return (
        <div className="os-scroll h-full">
          <AboutContent
            actions={
              <>
                <Btn variant="primary" onClick={() => compose()}>
                  <I.mail size={15} /> {t("Get in touch", "Hubungi saya")}
                </Btn>
                <Btn onClick={() => useOS.getState().open("projects")}>{t("See my work", "Lihat proyek saya")}</Btn>
                <Btn onClick={() => useOS.getState().open("resume")}>{t("Resume", "CV")}</Btn>
              </>
            }
          />
        </div>
      );
    case "resume":
      if (phone) return <ResumePhone />;
      return (
        <div className="os-scroll h-full">
          <ResumeContent
            actions={
              <>
                <Btn variant="primary" onClick={() => compose(t("Let's work together", "Ajakan kerja sama"))}>
                  <I.mail size={15} /> {t("Get in touch", "Hubungi saya")}
                </Btn>
                <a href={profile.resumePdf} download className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-win px-3 py-1.5 text-[13px] font-medium text-fg hover:bg-hover">
                  <I.download size={15} /> Download CV
                </a>
              </>
            }
          />
        </div>
      );
  }
}
