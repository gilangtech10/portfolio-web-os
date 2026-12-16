"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { projects } from "@/content/projects";
import { articles } from "@/content/journal";
import { profile } from "@/content/profile";
import { appMeta, defaultTitles, launcherApps, type AppId } from "./meta";
import { useOS, useSettings } from "./store";
import { AppIcon, I } from "./icons";
import { openProject } from "./finder/files";
import { openArticle } from "./apps/JournalApp";
import { looksLikeAddress, openUrl, resolveInput } from "./apps/browser/store";
import { t } from "@/lib/i18n";

export type Result = { id: string; group: string; title: string; subtitle: string; icon: ReactNode; run: () => void; keywords: string };

/** A group's heading. `group` itself stays English: other code picks results by it. */
export const groupLabel = (group: string) =>
  ({ Applications: t("Applications", "Aplikasi"), Projects: t("Projects", "Proyek"), Journal: t("Journal", "Jurnal"), Actions: t("Actions", "Tindakan"), Web: "Web" })[group] ?? group;

export function buildIndex(): Result[] {
  const os = useOS.getState();
  const apps: AppId[] = launcherApps;
  return [
    ...apps.map((a) => ({
      id: `app:${a}`,
      group: "Applications",
      title: appMeta[a].title,
      subtitle: appMeta[a].hint,
      icon: <AppIcon app={a} size={26} />,
      run: () => os.open(a),
      keywords: `${a} ${defaultTitles(a).join(" ")} ${appMeta[a].hint}`,
    })),
    ...projects.map((p) => ({
      id: `p:${p.slug}`,
      group: "Projects",
      title: p.name,
      subtitle: p.tagline,
      icon: <span className="block size-[26px] rounded-md" style={{ background: p.theme.bg }} />,
      run: () => openProject(p.slug),
      keywords: `${p.name} ${p.tagline} ${p.category} ${p.stack.join(" ")}`,
    })),
    ...articles.map((a) => ({
      id: `a:${a.slug}`,
      group: "Journal",
      title: a.title,
      subtitle: `${a.category} · ${a.readTime}`,
      icon: <AppIcon app="article" size={26} />,
      run: () => openArticle(a.slug),
      keywords: `${a.title} ${a.excerpt} ${a.tags.join(" ")} ${a.category}`,
    })),
    {
      id: "act:mail",
      group: "Actions",
      title: t(`Email ${profile.firstName}`, `Email ${profile.firstName}`),
      subtitle: profile.email,
      icon: <AppIcon app="mail" size={26} />,
      run: () => os.open("mail", "compose:"),
      keywords: "contact email hire message write compose kontak hubungi pesan tulis",
    },
    {
      id: "act:dark",
      group: "Actions",
      title: t("Toggle Dark Mode", "Nyalakan/Matikan Dark Mode"),
      subtitle: t("Switch appearance", "Ganti tampilan"),
      icon: <span className="grid size-[26px] place-items-center rounded-md bg-[#1c1c1e] text-white"><I.moon size={15} /></span>,
      run: () => {
        const s = useSettings.getState();
        s.update({ theme: document.documentElement.dataset.theme === "dark" ? "light" : "dark" });
      },
      keywords: "dark light theme appearance mode night gelap terang tema tampilan malam",
    },
    {
      id: "act:cv",
      group: "Actions",
      title: "Download CV",
      subtitle: t("Printable résumé (PDF)", "CV siap cetak (PDF)"),
      icon: <span className="grid size-[26px] place-items-center rounded-md bg-[#e6452e] text-white"><I.download size={15} /></span>,
      run: () => window.open(profile.resumePdf, "_blank"),
      keywords: "cv resume pdf download print unduh cetak",
    },
  ];
}

/** The last result for anything typed: go there, or look it up on the web. */
export function webResult(q: string): Result {
  const text = q.trim();
  const address = looksLikeAddress(text);
  return {
    id: "web",
    group: "Web",
    title: address ? t(`Go to ${text}`, `Buka ${text}`) : t(`Search the web for “${text}”`, `Cari “${text}” di web`),
    subtitle: t("Opens in Browser", "Dibuka di Browser"),
    icon: <AppIcon app="browser" size={26} />,
    run: () => openUrl(resolveInput(text)),
    keywords: "",
  };
}

export function Spotlight() {
  const open = useOS((s) => s.spotlightOpen);
  return <AnimatePresence>{open && <SpotlightPanel />}</AnimatePresence>;
}

function SpotlightPanel() {
  const setOpen = useOS((s) => s.setSpotlight);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const index = useMemo(() => buildIndex(), []);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    return () => clearTimeout(t);
  }, []);

  const results = useMemo(() => {
    const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const list = terms.length ? index.filter((r) => terms.every((w) => r.keywords.toLowerCase().includes(w) || r.title.toLowerCase().includes(w))) : index.filter((r) => r.group !== "Journal" || r.id.endsWith(articles[0].slug));
    return terms.length ? [...list.slice(0, 12), webResult(q)] : list.slice(0, 12);
  }, [q, index]);

  function choose(r: Result | undefined) {
    if (!r) return;
    setOpen(false);
    r.run();
  }

  return (
    <>
      {(
        <motion.div className="fixed inset-0 z-[950] flex justify-center bg-black/10 pt-[18vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onPointerDown={() => setOpen(false)}>
          <motion.div
            initial={{ scale: 0.96, y: -8 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.97, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 32 }}
            onPointerDown={(e) => e.stopPropagation()}
            className="glass panel h-fit w-[min(640px,92vw)] overflow-hidden rounded-[26px]! text-fg"
            role="dialog"
            aria-label={t("Spotlight search", "Pencarian Spotlight")}
          >
            <div className="flex items-center gap-3 px-5 py-3.5">
              <I.search size={22} className="text-muted" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActive((a) => Math.min(a + 1, results.length - 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActive((a) => Math.max(a - 1, 0));
                  } else if (e.key === "Enter") choose(results[active]);
                  else if (e.key === "Escape") setOpen(false);
                }}
                placeholder={t("Spotlight Search: projects, notes, the web…", "Spotlight: proyek, catatan, web…")}
                className="flex-1 bg-transparent text-[21px] font-light outline-none placeholder:text-faint"
                aria-label={t("Search", "Cari")}
              />
              <kbd className="rounded border border-line-strong px-1.5 font-mono text-[10px] text-muted">ESC</kbd>
            </div>
            {results.length > 0 ? (
              <div className="os-scroll max-h-[50vh] border-t border-line p-2">
                {results.map((r, i) => {
                  const header = i === 0 || results[i - 1].group !== r.group ? r.group : null;
                  return (
                    <div key={r.id}>
                      {header && <div className="px-2.5 pt-2 pb-1 text-[11px] font-semibold text-faint">{groupLabel(header)}</div>}
                      <button
                        onMouseMove={() => setActive(i)}
                        onClick={() => choose(r)}
                        className={`flex w-full items-center gap-3 rounded-[14px] px-3 py-1.5 text-left ${i === active ? "bg-accent text-accent-ink" : ""}`}
                      >
                        {r.icon}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-medium">{r.title}</span>
                          <span className={`block truncate text-[11.5px] ${i === active ? "opacity-80" : "text-muted"}`}>{r.subtitle}</span>
                        </span>
                        {i === active && <span className="text-[11px] opacity-80">↵ {t("Open", "Buka")}</span>}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="border-t border-line p-6 text-center text-sm text-muted">{t(`No results for “${q}”. Try “postgres”, “mobile” or “terminal”.`, `Tidak ada hasil untuk “${q}”. Coba “postgres”, “mobile”, atau “terminal”.`)}</div>
            )}
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
