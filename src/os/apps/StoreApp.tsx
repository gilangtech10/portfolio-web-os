"use client";

import { motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { profile } from "@/content/profile";
import { STATUS_COLOR, getProject, projects, statusLabel } from "@/content/projects";
import type { Project } from "@/content/types";
import { ProjectCover } from "@/components/ProjectCover";
import { ProjectIcon } from "../finder/FileIcon";
import { demoOf, openProject } from "../finder/files";
import { useMediaQuery } from "../hooks";
import { AppIcon, I } from "../icons";
import { appMeta, type AppId } from "../meta";
import { useOS, type Win } from "../store";
import { Avatar, Sidebar, SidebarItem, SidebarSection } from "../ui";
import { SearchField } from "../mobile/List";
import { Tabbed } from "../mobile/TabBar";
import { openUrl } from "./browser/store";
import { t } from "@/lib/i18n";

/*
 * The projects as a store would show them, and the apps that were built for this desktop.
 * Only what is in content/projects.ts: no ratings, downloads or screenshots that don't exist.
 */

type Page = "discover" | "projects" | "apps";

/** `tab`: for the tab bar on the phone. */
const PAGES: Record<Page, { readonly name: string; icon: ReactNode; tab: ReactNode }> = {
  discover: { get name() { return t("Discover", "Jelajahi"); }, icon: <I.sparkle size={16} />, tab: <I.sparkle size={22} /> },
  projects: { get name() { return t("Projects", "Proyek"); }, icon: <I.folder size={15} />, tab: <I.folder size={21} /> },
  apps: { get name() { return t("Built In", "Bawaan"); }, icon: <I.grid size={15} />, tab: <I.grid size={20} /> },
};

const BUILT_IN: AppId[] = ["sketch", "notes", "browser", "terminal", "calculator", "clock", "weather", "calendar", "photos", "music", "reminders", "maps"];

type Show = (slug: string) => void;
const open = (app: AppId) => useOS.getState().open(app);

/** What can be done with a project right away: try it, or see it running. */
function actionOf(p: Project) {
  const demo = demoOf(p);
  if (demo) return { label: t("Open", "Buka"), note: t("Runs on this site", "Berjalan di situs ini"), run: () => open(demo.app) };
  if (p.links.live) return { label: t("Visit", "Kunjungi"), note: p.links.liveLabel ?? t("Live site", "Live site"), run: () => openUrl(p.links.live!, p.links.liveLabel ?? p.name) };
  return null;
}

/** `strong`: filled, for the one thing to do on a page. */
function Pill({ label, onClick, strong, name }: { label: string; onClick: () => void; strong?: boolean; name?: string }) {
  return (
    <button
      onClick={onClick}
      aria-label={name ? `${label} ${name}` : undefined}
      className={`shrink-0 rounded-full px-4 py-1 text-[12.5px] font-bold transition active:opacity-60 pointer-coarse:py-1.5 ${strong ? "bg-accent text-accent-ink hover:opacity-90" : "bg-black/[.06] text-accent hover:bg-black/[.1] dark:bg-white/[.12] dark:text-white dark:hover:bg-white/[.18]"}`}
    >
      {label}
    </button>
  );
}

function Row({ icon, title, text, children, onClick }: { icon: ReactNode; title: string; text: string; children: ReactNode; onClick: () => void }) {
  return (
    <div className="flex items-center gap-3 border-b border-line py-3">
      <button onClick={onClick} className="flex min-w-0 flex-1 items-center gap-3 text-left active:opacity-60">
        {icon}
        <span className="min-w-0">
          <span className="block truncate text-[13.5px] font-semibold text-fg">{title}</span>
          <span className="line-clamp-2 text-[12px] leading-snug text-muted">{text}</span>
        </span>
      </button>
      {children}
    </div>
  );
}

const Grid = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-1 gap-x-7 @xl:grid-cols-2 @5xl:grid-cols-3">{children}</div>;

function ProjectRows({ list, show }: { list: Project[]; show: Show }) {
  return (
    <Grid>
      {list.map((p) => {
        const act = actionOf(p);
        return (
          <Row key={p.slug} icon={<ProjectIcon project={p} size={56} />} title={p.name} text={p.tagline} onClick={() => show(p.slug)}>
            <Pill label={act?.label ?? t("View", "Lihat")} name={p.name} onClick={act?.run ?? (() => show(p.slug))} />
          </Row>
        );
      })}
    </Grid>
  );
}

const AppRows = ({ list }: { list: AppId[] }) => (
  <Grid>
    {list.map((app) => (
      <Row key={app} icon={<AppIcon app={app} size={56} />} title={appMeta[app].title} text={appMeta[app].hint} onClick={() => open(app)}>
        <Pill label={t("Open", "Buka")} name={appMeta[app].title} onClick={() => open(app)} />
      </Row>
    ))}
  </Grid>
);

function Heading({ children, more }: { children: ReactNode; more?: () => void }) {
  return (
    <div className="mt-7 mb-1 flex items-baseline justify-between border-t border-line pt-4">
      <h3 className="text-[19px] font-bold tracking-tight text-fg">{children}</h3>
      {more && (
        <button onClick={more} className="text-[13px] text-accent hover:underline">
          {t("See All", "Lihat Semua")}
        </button>
      )}
    </div>
  );
}

/** A large card: what the project is, on its own colours. */
function Feature({ project: p, kicker, show, big }: { project: Project; kicker: string; show: Show; big?: boolean }) {
  return (
    <button onClick={() => show(p.slug)} className="group relative block w-full overflow-hidden rounded-2xl text-left shadow-[0_2px_14px_rgba(0,0,0,.14)] active:scale-[.99]" style={{ background: p.theme.bg, color: p.theme.ink }}>
      <div className={`flex ${big ? "flex-col @2xl:flex-row" : "flex-col"}`}>
        <div className={`min-w-0 flex-1 p-5 ${big ? "@2xl:self-center @2xl:p-8" : ""}`}>
          <div className="text-[11px] font-bold tracking-wide uppercase" style={{ color: p.theme.accent }}>
            {kicker}
          </div>
          <div className={`mt-1 leading-tight font-bold tracking-tight ${big ? "text-[26px] @2xl:text-[32px]" : "text-[21px]"}`}>{p.name}</div>
          <p className={`mt-1.5 opacity-80 ${big ? "text-[14px] @2xl:text-[15px]" : "line-clamp-2 text-[13px]"}`}>{p.tagline}</p>
        </div>
        <div className={`overflow-hidden ${big ? "@2xl:w-[52%]" : ""}`}>
          <ProjectCover project={p} index={projects.indexOf(p) + 1} fit="slice" className="transition duration-500 group-hover:scale-[1.025]" />
        </div>
      </div>
    </button>
  );
}

function Listing({ page, go, show }: { page: Page; go: (page: Page) => void; show: Show }) {
  if (page === "projects") return <ProjectRows list={projects} show={show} />;
  if (page === "apps")
    return (
      <>
        <p className="max-w-xl pb-1 text-[13px] leading-relaxed text-muted">{t("Functional apps developed for this portfolio. They also work offline, except for weather and web pages.", "Aplikasi fungsional yang dikembangkan untuk portofolio ini. Semuanya juga berjalan offline, kecuali cuaca dan halaman web.")}</p>
        <AppRows list={BUILT_IN} />
      </>
    );
  const [first, ...rest] = projects;
  const demo = rest.find((p) => demoOf(p));
  const second = rest.find((p) => p !== demo)!;
  return (
    <>
      <Feature project={first} kicker={t(`Now in ${first.status.toLowerCase()}`, `Sekarang di ${statusLabel(first.status).toLowerCase()}`)} show={show} big />
      <div className="mt-4 grid gap-4 @xl:grid-cols-2">
        {demo && <Feature project={demo} kicker={t("Interactive demo", "Demo interaktif")} show={show} />}
        <Feature project={second} kicker={second.category} show={show} />
      </div>
      <Heading more={() => go("projects")}>{t("All projects", "Semua proyek")}</Heading>
      <ProjectRows list={projects} show={show} />
      <Heading more={() => go("apps")}>{t("Built-in apps", "Aplikasi bawaan")}</Heading>
      <AppRows list={BUILT_IN.slice(0, 6)} />
    </>
  );
}

/* ───────────────────────── One project ───────────────────────── */

function Fact({ label, children, sub }: { label: string; children: ReactNode; sub?: string }) {
  return (
    <div className="min-w-28 flex-1 border-l border-line px-3 text-center first:border-0">
      <div className="text-[10.5px] font-semibold text-faint uppercase">{label}</div>
      <div className="mt-1 text-[15px] leading-tight font-bold whitespace-nowrap text-fg/75">{children}</div>
      {sub && <div className="mt-0.5 text-[11px] text-muted">{sub}</div>}
    </div>
  );
}

const CARD = "h-[250px] shrink-0 snap-start overflow-hidden rounded-2xl";

/** Where a store shows screenshots: the cover, and what is documented about the project. */
function Gallery({ project: p }: { project: Project }) {
  const { bg, ink, accent, soft } = p.theme;
  return (
    <div className="[scrollbar-width:none] -mx-6 flex snap-x scroll-px-6 gap-3 overflow-x-auto px-6 max-md:-mx-5 max-md:scroll-px-5 max-md:px-5" tabIndex={0} role="group" aria-label={t(`${p.name} at a glance`, `Sekilas ${p.name}`)}>
      <div className={`${CARD} grid w-[400px] max-w-[84%] items-center`} style={{ background: bg }}>
        <ProjectCover project={p} index={projects.indexOf(p) + 1} />
      </div>
      <div className={`${CARD} grid w-[300px] grid-cols-2 gap-x-4 gap-y-3 p-5`} style={{ background: bg, color: ink }}>
        {p.metrics.map((m) => (
          <div key={m.label}>
            <div className={`leading-tight font-bold ${m.value.length > 8 ? "text-[16px]" : "text-[28px]"}`} style={{ color: accent }}>
              {m.value}
            </div>
            <div className="mt-1 text-[12px] leading-snug opacity-80">{m.label}</div>
          </div>
        ))}
      </div>
      <div className={`${CARD} w-[330px] p-5 text-[#1d1d1f]`} style={{ background: soft }}>
        <div className="mb-3 text-[17px] font-bold">{t("System architecture", "Arsitektur sistem")}</div>
        <dl className="space-y-2.5 text-[12px] leading-snug">
          {p.architecture.map((a) => (
            <div key={a.layer} className="flex gap-3">
              <dt className="w-20 shrink-0 font-bold" style={{ color: bg }}>
                {a.layer}
              </dt>
              <dd className="opacity-75">{a.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={`${CARD} flex w-[290px] flex-col p-5`} style={{ background: bg, color: ink }}>
        <div className="mb-3 text-[17px] font-bold">{t("Technical challenges", "Tantangan teknis")}</div>
        <ol className="space-y-3 text-[14px] leading-snug">
          {p.challenges.map((c, i) => (
            <li key={c.title} className="flex gap-2.5">
              <span className="font-bold" style={{ color: accent }}>
                {i + 1}
              </span>
              {c.title}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Product({ project: p, show }: { project: Project; show: Show }) {
  const [more, setMore] = useState(false);
  const act = actionOf(p);
  // The last section says where the project stands (or what a demo covers): shown under its own heading.
  const state = p.sections.find((s) => /^(current status|project scope|status saat ini|ruang lingkup)$/i.test(s.heading));
  const about = p.sections.filter((s) => s !== state);
  const readCase = () => openProject(p.slug);
  const info: [string, ReactNode][] = [
    ["Developer", profile.name],
    ["Role", p.role],
    [t("Client", "Klien"), p.client],
    ["Timeline", `${p.year} · ${p.duration}`],
    ["Source code", p.links.repo ? t("Public", "Publik") : p.confidential ? t("Private", "Privat") : t("Not published", "Tidak dipublikasikan")],
    [t("Technology", "Teknologi"), p.stack.join(", ")],
  ];
  return (
    <div className="mx-auto max-w-4xl px-6 pt-2 pb-10 max-md:px-5 max-md:pt-5">
      <header className="flex items-center gap-5 max-md:gap-4">
        <ProjectIcon project={p} size={112} className="max-md:scale-[.86]" />
        <div className="min-w-0 flex-1">
          <h2 className="text-[25px] leading-tight font-bold tracking-tight text-fg max-md:text-[21px]">{p.name}</h2>
          <p className="mt-1 line-clamp-3 text-[13.5px] leading-snug text-muted">{p.tagline}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            {act ? <Pill strong label={act.label} name={p.name} onClick={act.run} /> : <Pill strong label={t("Case Study", "Studi Kasus")} onClick={readCase} />}
            {act && <span className="text-[11.5px] text-muted">{act.note}</span>}
          </div>
        </div>
      </header>

      <div className="[scrollbar-width:none] my-6 flex overflow-x-auto border-y border-line py-3.5">
        <Fact label="Status">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ background: STATUS_COLOR[p.status] }} /> {statusLabel(p.status)}
          </span>
        </Fact>
        <Fact label={t("Category", "Kategori")}>{p.category}</Fact>
        <Fact label={t("Year", "Tahun")} sub={p.duration}>
          {p.year}
        </Fact>
        <Fact label={t("Team", "Tim")}>{p.team}</Fact>
      </div>

      <Gallery project={p} />

      <div className="selectable mt-6 max-w-2xl text-[14px] leading-relaxed text-fg/85">
        <p>{p.summary}</p>
        {more &&
          about.map((s) => (
            <section key={s.heading}>
              <h3 className="mt-4 font-bold text-fg">{s.heading}</h3>
              <p>{s.body}</p>
            </section>
          ))}
        {!more && about.length > 0 && (
          <button onClick={() => setMore(true)} className="mt-1 font-medium text-accent hover:underline">
            {t("more", "selengkapnya")}
          </button>
        )}
      </div>

      {state && (
        <>
          <Heading>{state.heading}</Heading>
          <p className="selectable max-w-2xl text-[14px] leading-relaxed text-fg/85">{state.body}</p>
        </>
      )}

      <Heading>{t("Information", "Informasi")}</Heading>
      <dl className="text-[13px]">
        {info.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-6 border-b border-line py-2.5">
            <dt className="shrink-0 text-muted">{k}</dt>
            <dd className="selectable text-right text-fg">{v}</dd>
          </div>
        ))}
      </dl>
      {p.confidential && <p className="mt-2.5 text-[12px] text-muted">{p.confidential}</p>}

      <div className="mt-5 flex flex-wrap gap-2">
        <Pill label={t("Read the Case Study", "Baca Studi Kasus")} onClick={readCase} />
        {p.links.paper && <Pill label={t("Published Paper", "Artikel Ilmiah")} onClick={() => openUrl(p.links.paper!, t("Published Paper", "Artikel Ilmiah"))} />}
        {p.links.repo && <Pill label="Source Code" onClick={() => openUrl(p.links.repo!, "Source Code")} />}
      </div>

      <Heading>{t(`More by ${profile.firstName}`, `Proyek lain dari ${profile.firstName}`)}</Heading>
      <div className="@container">
        <ProjectRows list={projects.filter((x) => x !== p).slice(0, 4)} show={show} />
      </div>
    </div>
  );
}

/* ───────────────────────── The window ───────────────────────── */

const pushProduct: Show = (slug) => useOS.getState().open("product", slug, getProject(slug)!.name);

export function StoreApp({ win }: { win: Win }) {
  const phone = useMediaQuery("(max-width: 767px)");
  return phone ? <PhoneStore /> : <DesktopStore win={win} />;
}

const find = (q: string) => {
  const words = q.trim().toLowerCase();
  const has = (...text: string[]) => text.join(" ").toLowerCase().includes(words);
  return { foundProjects: projects.filter((p) => has(p.name, p.tagline, p.category, ...p.stack)), foundApps: BUILT_IN.filter((a) => has(appMeta[a].title, appMeta[a].hint)) };
};

/** The store on the phone: the same pages as on the desktop, on tabs, and a search of its own. */
function PhoneStore() {
  const [tab, setTab] = useState<Page | "search">("discover");
  const [q, setQ] = useState("");
  const { foundProjects, foundApps } = find(q);
  const tabs = [...(Object.keys(PAGES) as Page[]).map((id) => ({ id, label: PAGES[id].name, icon: PAGES[id].tab })), { id: "search" as const, label: t("Search", "Cari"), icon: <I.search size={21} strokeWidth={2.2} /> }];
  return (
    <Tabbed tabs={tabs} active={tab} onChange={setTab} label="App Store">
      <div key={tab} className="os-scroll @container h-full px-5 pb-32">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[34px] leading-tight font-bold tracking-tight text-fg">{tab === "search" ? t("Search", "Cari") : PAGES[tab].name}</h2>
          <button onClick={() => open("about")} aria-label={t(`About ${profile.name}`, `Tentang ${profile.name}`)} className="active:opacity-60">
            <Avatar size={34} className="rounded-full!" />
          </button>
        </div>
        {tab !== "search" ? (
          <Listing page={tab} go={setTab} show={pushProduct} />
        ) : (
          <>
            <SearchField value={q} onChange={setQ} label={t("Search the store", "Cari di App Store")} />
            {foundProjects.length + foundApps.length ? (
              <>
                <ProjectRows list={foundProjects} show={pushProduct} />
                {q.trim() && <AppRows list={foundApps} />}
              </>
            ) : (
              <p className="pt-20 text-center text-[16px] text-muted">{t(`No results for “${q}”`, `Tidak ada hasil untuk “${q}”`)}</p>
            )}
          </>
        )}
      </div>
    </Tabbed>
  );
}

function DesktopStore({ win }: { win: Win }) {
  const [page, setPage] = useState<Page>("discover");
  const [slug, setSlug] = useState(win.payload);
  const [q, setQ] = useState("");
  const [seenNonce, setSeenNonce] = useState(win.nonce);
  if (seenNonce !== win.nonce) {
    setSeenNonce(win.nonce);
    if (win.payload) setSlug(win.payload);
  }

  const project = getProject(slug ?? "");
  const go = (next: Page) => {
    setPage(next);
    setSlug(undefined);
    setQ("");
  };
  const finding = !!q.trim();
  const { foundProjects, foundApps } = find(q);

  return (
    <div className="flex h-full">
      <Sidebar className="max-w-[176px] pt-0!">
        <div data-titlebar className="-mx-2 -mb-4 h-11 shrink-0" />
        <label className="capsule mx-0.5 flex h-7 shrink-0 items-center gap-1.5 px-2.5 text-muted focus-within:outline-2 focus-within:outline-accent">
          <I.search size={13} className="shrink-0" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSlug(undefined);
            }}
            placeholder={t("Search", "Cari")}
            aria-label={t("Search the store", "Cari di App Store")}
            className="w-full min-w-0 bg-transparent text-[12.5px] text-fg outline-none placeholder:text-faint"
          />
        </label>
        <SidebarSection>
          {(Object.keys(PAGES) as Page[]).map((id) => (
            <SidebarItem key={id} active={!finding && page === id} onClick={() => go(id)} icon={PAGES[id].icon} label={PAGES[id].name} />
          ))}
        </SidebarSection>
        <button onClick={() => open("about")} className="mt-auto flex items-center gap-2.5 rounded-lg p-2 text-left hover:bg-hover">
          <Avatar size={30} className="rounded-full!" />
          <span className="min-w-0 text-[12px] leading-tight">
            <b className="block truncate font-semibold text-fg">{profile.name}</b>
            <span className="text-muted">Developer</span>
          </span>
        </button>
      </Sidebar>

      <div className="relative min-w-0 flex-1">
        {/* Stays where it was scrolled to while a project is open over it. */}
        <div className={`absolute inset-0 flex flex-col ${project ? "invisible" : ""}`} inert={!!project}>
          <h2 data-titlebar className="flex h-13 shrink-0 items-center px-6 text-[17px] font-bold text-fg">
            {finding ? t(`Results for “${q.trim()}”`, `Hasil untuk “${q.trim()}”`) : PAGES[page].name}
          </h2>
          <div key={finding ? "search" : page} className="os-scroll @container min-h-0 flex-1 px-6 pt-1 pb-8">
            {!finding ? (
              <Listing page={page} go={go} show={setSlug} />
            ) : foundProjects.length + foundApps.length ? (
              <>
                <ProjectRows list={foundProjects} show={setSlug} />
                <AppRows list={foundApps} />
              </>
            ) : (
              <p className="pt-24 text-center text-[13px] text-muted">{t(`Nothing matches “${q}”.`, `Tidak ada yang cocok dengan “${q}”.`)}</p>
            )}
          </div>
        </div>

        {project && (
          <motion.div key={project.slug} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: "easeOut" }} className="absolute inset-0 flex flex-col">
            <div data-titlebar className="flex h-13 shrink-0 items-center px-4">
              <button onClick={() => setSlug(undefined)} className="capsule flex h-7 items-center gap-0.5 pr-3 pl-1.5 text-[12.5px] font-medium text-fg hover:bg-hover">
                <I.chevronLeft size={16} /> {finding ? t("Search", "Cari") : PAGES[page].name}
              </button>
            </div>
            <div className="os-scroll min-h-0 flex-1">
              <Product project={project} show={setSlug} />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

/** On the phone a project has a screen of its own, so going back works as everywhere else. */
export function StoreProduct({ slug }: { slug: string }) {
  const project = getProject(slug);
  if (!project) return <p className="p-8 text-muted">{t("Project not found.", "Proyek tidak ditemukan.")}</p>;
  return (
    <div className="os-scroll h-full">
      <Product project={project} show={pushProduct} />
    </div>
  );
}
