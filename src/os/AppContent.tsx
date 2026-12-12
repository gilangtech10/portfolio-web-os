"use client";

import { AboutContent } from "@/components/AboutContent";
import { ResumeContent } from "@/components/ResumeContent";
import { ResearchContent } from "@/components/ResearchContent";
import { CertificatesContent } from "@/components/CertificatesContent";
import { profile } from "@/content/profile";
import { useOS, type Win } from "./store";
import { appMeta } from "./meta";
import { AppIcon, I } from "./icons";
import { StandaloneLink } from "./Window";
import { ProjectsApp, ProjectViewer, openProject } from "./apps/ProjectsApp";
import { JournalApp, ArticleViewer, openArticle } from "./apps/JournalApp";
import { MailApp } from "./apps/MailApp";
import { TerminalApp } from "./apps/TerminalApp";
import { SettingsApp } from "./apps/SettingsApp";
import { CalculatorApp } from "./apps/CalculatorApp";
import { ClockApp } from "./apps/ClockApp";
import { WeatherApp } from "./apps/WeatherApp";
import { CalendarApp } from "./apps/CalendarApp";
import { PhotosApp } from "./apps/PhotosApp";
import { MusicApp } from "./apps/MusicApp";
import { RemindersApp } from "./apps/RemindersApp";
import { MapsApp } from "./apps/MapsApp";
import { BrowserApp } from "./apps/browser/BrowserApp";
import { Btn } from "./ui";
import dynamic from "next/dynamic";
import { SketchTitleActions } from "./apps/sketch/TitleActions";

// Sketch pulls in rough.js and a handwriting font, so it loads only when opened.
const SketchApp = dynamic(() => import("./apps/sketch/SketchApp").then((m) => m.SketchApp), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center text-[13px] text-muted">Opening Sketch…</div>,
});

const compose = (subject = "") => useOS.getState().open("mail", `compose:${subject}`);

function SystemAbout() {
  return (
    <div className="flex h-full flex-col items-center px-6 pt-6 pb-5 text-center">
      <AppIcon app="system" size={96} />
      <h2 className="mt-4 text-2xl font-bold tracking-tight text-fg">{profile.osName}</h2>
      <p className="text-[12px] text-muted">Version 26.1 (Jakarta)</p>
      <dl className="mt-5 w-full space-y-1.5 text-[12px]">
        {[
          ["Chip", "Full-Stack · TypeScript"],
          ["Memory", "6+ years in IT"],
          ["Startup disk", "Next.js 16"],
          ["Location", profile.location],
          ["Serial", `${profile.initials}-2026-JKT`],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="font-semibold text-fg">{k}</dt>
            <dd className="text-right text-muted">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto flex gap-2">
        <Btn onClick={() => useOS.getState().open("resume")}>More Info…</Btn>
      </div>
      <p className="mt-3 text-[10px] text-faint">™ and © 2026 {profile.name}. All rights reserved.</p>
    </div>
  );
}

export function windowToolbar(win: Win) {
  if (win.app === "project" && win.payload) return <StandaloneLink href={`/work/${win.payload}`} />;
  if (win.app === "article" && win.payload) return <StandaloneLink href={`/journal/${win.payload}`} />;
  if (win.app === "sketch") return <SketchTitleActions />;
  const href = appMeta[win.app].href;
  return href ? <StandaloneLink href={href} /> : null;
}

/** `still`: drawn as a picture, in the phone's app switcher. */
export function AppContent({ win, still }: { win: Win; still?: boolean }) {
  switch (win.app) {
    case "projects":
      return <ProjectsApp />;
    case "project":
      return <ProjectViewer slug={win.payload ?? ""} />;
    case "journal":
      return <JournalApp win={win} />;
    case "article":
      return <ArticleViewer slug={win.payload ?? ""} />;
    case "mail":
      return <MailApp win={win} />;
    case "browser":
      return <BrowserApp win={win} still={still} />;
    case "terminal":
      return <TerminalApp win={win} />;
    case "sketch":
      return <SketchApp win={win} />;
    case "settings":
      return <SettingsApp />;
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
      return (
        <div className="os-scroll h-full">
          <AboutContent
            actions={
              <>
                <Btn variant="primary" onClick={() => compose()}>
                  <I.mail size={15} /> Get in touch
                </Btn>
                <Btn onClick={() => useOS.getState().open("projects")}>See my work</Btn>
                <Btn onClick={() => useOS.getState().open("resume")}>Résumé</Btn>
              </>
            }
          />
        </div>
      );
    case "resume":
      return (
        <div className="os-scroll h-full">
          <ResumeContent
            actions={
              <>
                <Btn variant="primary" onClick={() => compose("Let's work together")}>
                  <I.mail size={15} /> Get in touch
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
