"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { getProject } from "@/content/projects";
import { openProject } from "../../finder/files";
import { useMediaQuery } from "../../hooks";
import { I } from "../../icons";
import { LargeTitle } from "../../mobile/List";
import { Tabbed } from "../../mobile/TabBar";
import type { Win } from "../../store";
import { Sidebar, SidebarItem, SidebarSection } from "../../ui";
import { openUrl } from "../browser/store";
import { Aes } from "./Aes";
import { Breaker } from "./Breaker";
import { Challenges, useSolved } from "./Challenges";
import { Classic } from "./Classic";
import { Enigma } from "./Enigma";
import { Codes, HashTool, Passwords, Rsa } from "./Helpers";
import { Glyph, ToolHead } from "./parts";
import { CIPHERS, HELPERS, TOOLS, openTool, useLab, type ToolId } from "./tools";
import { t } from "@/lib/i18n";

/*
 * Rebuilt for this portfolio from the student project of 2025, which had Caesar, Vigenère and AES, and an AI tutor.
 * What it says about that project comes from content/projects.ts.
 */
const project = getProject("cryptography-app")!;

function Page({ id }: { id: ToolId }) {
  switch (id) {
    case "enigma":
      return <Enigma />;
    case "aes":
      return <Aes />;
    case "rsa":
      return <Rsa />;
    case "breaker":
      return <Breaker />;
    case "hash":
      return <HashTool />;
    case "passwords":
      return <Passwords />;
    case "codes":
      return <Codes />;
    case "challenges":
      return <Challenges />;
    default:
      return <Classic key={id} id={id} />;
  }
}

const About = () => (
  <p className="px-1 text-[13.5px] leading-relaxed text-muted">
    {t(
      "All processing takes place in your browser, and your input is not sent or saved. This app is a new version of the student project I led in 2025. It is intended for learning and should not be used to protect confidential data.",
      "Seluruh proses berjalan di browser Anda, dan teks yang Anda masukkan tidak dikirim atau disimpan. Aplikasi ini adalah versi baru dari proyek mahasiswa yang saya pimpin pada 2025. Aplikasi ini ditujukan untuk pembelajaran dan sebaiknya tidak digunakan untuk melindungi data rahasia.",
    )}
  </p>
);

/** A secret from a link goes to AES, which asks for the password. */
function useReceived(win: Win) {
  const done = useRef(-1);
  const { payload, nonce } = win;
  useEffect(() => {
    if (!payload?.startsWith("secret:") || done.current === nonce) return;
    done.current = nonce;
    useLab.setState({ received: payload.slice("secret:".length) });
    openTool("aes");
  }, [payload, nonce]);
}

export function CryptoApp({ win }: { win: Win }) {
  useReceived(win);
  const phone = useMediaQuery("(max-width: 767px)");
  return phone ? <Phone /> : <Desk />;
}

/* ───────────────────────── Phone ───────────────────────── */

/** One tool on a screen of its own. */
export function CipherScreen({ id }: { id: string }) {
  const tool = TOOLS[id as ToolId];
  if (!tool) return null;
  return (
    <div className="crypto-app os-scroll @container h-full space-y-4 px-4 pt-1 pb-16">
      <ToolHead tool={tool} />
      <Page id={tool.id} />
    </div>
  );
}

function Card({ id, wide }: { id: ToolId; wide?: boolean }) {
  const tool = TOOLS[id];
  return (
    <button onClick={() => openTool(id)} className={`relative flex h-[148px] flex-col overflow-hidden rounded-[24px] p-4 text-left text-white shadow-[0_6px_18px_rgba(0,0,0,.14)] transition-transform duration-200 active:scale-[.96] ${wide ? "col-span-2" : ""}`} style={{ background: `linear-gradient(145deg, ${tool.colors[0]}, ${tool.colors[1]})` }}>
      <span aria-hidden className={`absolute -right-2 -bottom-5 font-mono leading-none font-extrabold tracking-tighter opacity-18 ${wide ? "text-[92px]" : "text-[60px]"}`}>
        {tool.glyph}
      </span>
      <span aria-hidden className="grid h-9 w-fit min-w-9 place-items-center rounded-xl bg-white/22 px-2 font-mono text-[14px] font-extrabold tracking-tight">
        {tool.glyph}
      </span>
      <span className="mt-auto text-[19px] leading-tight font-bold tracking-tight">{tool.name}</span>
      <span className="mt-0.5 text-[13.5px] font-medium opacity-80">{tool.tag}</span>
    </button>
  );
}

type Tab = "ciphers" | "breaker" | "tools" | "challenges";

function Phone() {
  const [tab, setTab] = useState<Tab>("ciphers");
  const left = 6 - useSolved((s) => s.solved.length);
  const tabs = [
    { id: "ciphers" as const, label: t("Ciphers", "Sandi"), icon: <I.lock size={21} /> },
    { id: "breaker" as const, label: t("Break", "Pecahkan"), icon: <I.sparkle size={22} /> },
    { id: "tools" as const, label: t("Tools", "Alat"), icon: <I.grid size={20} /> },
    { id: "challenges" as const, label: t("Challenges", "Tantangan"), icon: <I.star size={21} /> },
  ];
  const link = (icon: ReactNode, label: string, run: () => void) => (
    <button onClick={run} className="flex h-14 w-full items-center gap-3 border-b border-line px-4 text-left text-[16.5px] text-fg last:border-0 active:bg-hover">
      <span className="text-accent">{icon}</span>
      <span className="flex-1">{label}</span>
      <I.chevronRight size={15} strokeWidth={2.4} className="text-faint" />
    </button>
  );
  return (
    <div className="crypto-app h-full">
      <Tabbed tabs={tabs} active={tab} onChange={setTab} label={t("Cryptography", "Kriptografi")}>
        <div key={tab} className="os-scroll @container h-full space-y-4 px-4 pb-32">
          {tab === "ciphers" && (
            <>
              <LargeTitle sub={t("2,600 years of keeping secrets", "2.600 tahun menyimpan rahasia")}>{t("Cryptography", "Kriptografi")}</LargeTitle>
              <div className="grid grid-cols-2 gap-3">
                <Card id="aes" wide />
                {CIPHERS.filter((c) => c !== "aes").map((c) => (
                  <Card key={c} id={c} />
                ))}
              </div>
              {left > 0 && (
                <button onClick={() => setTab("challenges")} className="flex w-full items-center gap-3.5 rounded-[22px] bg-(--cell) p-4 text-left active:opacity-60">
                  <Glyph tool={TOOLS.challenges} className="size-12 shrink-0 rounded-[14px] text-[20px]" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] font-semibold text-fg">{t("Can you read these?", "Bisakah Anda membacanya?")}</span>
                    <span className="block text-[14px] text-muted">{t(`${left} secrets left to break`, `${left} rahasia belum terpecahkan`)}</span>
                  </span>
                  <I.chevronRight size={16} strokeWidth={2.4} className="text-faint" />
                </button>
              )}
              <About />
            </>
          )}
          {tab === "breaker" && (
            <>
              <LargeTitle sub={TOOLS.breaker.about}>{TOOLS.breaker.name}</LargeTitle>
              <Breaker />
            </>
          )}
          {tab === "tools" && (
            <>
              <LargeTitle>{t("Tools", "Alat")}</LargeTitle>
              <div className="grid grid-cols-2 gap-3">
                {HELPERS.map((c, i) => (
                  <Card key={c} id={c} wide={i === 0} />
                ))}
              </div>
              <div className="overflow-hidden rounded-[22px] bg-(--cell)">
                {link(<I.folder size={20} />, t("The project behind it", "Proyek di baliknya"), () => openProject(project.slug))}
                {link(<I.file size={20} />, t("The published paper", "Paper yang terbit"), () => openUrl(project.links.paper!, t("Published Paper", "Paper Terbit")))}
              </div>
              <About />
            </>
          )}
          {tab === "challenges" && (
            <>
              <LargeTitle>{t("Challenges", "Tantangan")}</LargeTitle>
              <Challenges />
            </>
          )}
        </div>
      </Tabbed>
    </div>
  );
}

/* ───────────────────────── Desktop ───────────────────────── */

function Desk() {
  const id = useLab((s) => s.tool);
  const solved = useSolved((s) => s.solved.length);
  const tool = TOOLS[id];
  const item = (x: ToolId, count?: string) => <SidebarItem key={x} active={x === id} onClick={() => useLab.setState({ tool: x })} icon={<Glyph tool={TOOLS[x]} className="size-[22px] rounded-[6px] text-[8px]" />} label={TOOLS[x].name} count={count} />;
  return (
    <div className="crypto-app flex h-full">
      <Sidebar className="max-w-[196px] pt-0!">
        <div data-titlebar className="-mx-2 -mb-4 h-11 shrink-0" />
        <SidebarSection title={t("Ciphers", "Sandi")}>{CIPHERS.map((x) => item(x))}</SidebarSection>
        <SidebarSection title={t("Tools", "Alat")}>
          {item("breaker")}
          {HELPERS.map((x) => item(x))}
          {item("challenges", `${solved}/6`)}
        </SidebarSection>
        <SidebarSection title={t("The project", "Proyeknya")}>
          <SidebarItem icon={<I.folder size={15} />} label={t("Case study", "Studi kasus")} onClick={() => openProject(project.slug)} />
          <SidebarItem icon={<I.file size={15} />} label={t("Published paper", "Paper terbit")} onClick={() => openUrl(project.links.paper!, t("Published Paper", "Paper Terbit"))} />
        </SidebarSection>
      </Sidebar>
      <div className="flex min-w-0 flex-1 flex-col">
        <div data-titlebar className="h-11 shrink-0" />
        <div key={id} className="os-scroll @container min-h-0 flex-1">
          <div className="mx-auto max-w-4xl space-y-4 px-5 pb-8">
            <ToolHead tool={tool} />
            <Page id={id} />
            <About />
          </div>
        </div>
      </div>
    </div>
  );
}
