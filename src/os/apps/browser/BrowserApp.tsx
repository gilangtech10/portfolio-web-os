"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { SiteCheck } from "@/lib/browse";
import { explore, favorites, type Bookmark } from "@/content/bookmarks";
import { github } from "@/content/activity";
import { profile } from "@/content/profile";
import { education, experience } from "@/content/resume";
import { projects } from "@/content/projects";
import { coverOf, shotSrc } from "@/content/gallery";
import { BrandLogo } from "@/components/BrandLogo";
import { ProjectCover } from "@/components/ProjectCover";
import { openProject } from "../../finder/files";
import { useOS, useSettings, type Win } from "../../store";
import { mirroredAddress, mirrorUrl } from "@/lib/github-mirror";
import { useMediaQuery } from "../../hooks";
import { AppIcon, I } from "../../icons";
import type { AppId } from "../../meta";
import { Avatar, Btn, Segmented } from "../../ui";
import { START, canGoBack, catchLinks, current, hostOf, isFramedGoogle, isOwn, normalize, openUrl, resolveInput, searchTerms, tabTitle, useBrowser, type Engine, type Tab } from "./store";
import { getLang, t as tr } from "@/lib/i18n";
import { GitHubPage } from "./GitHubPage";

/* ───────────────────────── Site checks ───────────────────────── */

const checks = new Map<string, Promise<SiteCheck>>();

/** Can this page be framed? Asked once per address; if the server can't say, we just try. */
function checkSite(url: string) {
  let check = checks.get(url);
  if (!check) {
    check = fetch(`/api/browse?url=${encodeURIComponent(url)}`)
      .then((r) => (r.ok ? (r.json() as Promise<SiteCheck>) : Promise.reject(new Error(String(r.status)))))
      .catch((): SiteCheck => {
        checks.delete(url);
        return { status: navigator.onLine ? "unknown" : "offline" };
      });
    checks.set(url, check);
  }
  return check;
}

/* ───────────────────────── The app ───────────────────────── */

/** `still`: a picture of the app for the phone's app switcher, without loading any pages. */
export function BrowserApp({ win, still = false }: { win: Win; still?: boolean }) {
  const tabs = useBrowser((s) => s.tabs);
  const activeId = useBrowser((s) => s.activeId);
  const focused = useOS((s) => s.focusedId === win.id);
  const active = tabs.find((t) => t.id === activeId) ?? tabs[0];
  // Tabs load when first looked at, and then stay loaded in the background.
  const [seen, setSeen] = useState<string[]>([active.id]);
  if (!seen.includes(active.id)) setSeen([...seen, active.id]);
  // On the phone the address is at the bottom, within reach of a thumb, and the tabs are cards.
  const phone = useMediaQuery("(max-width: 767px)");
  const [overview, setOverview] = useState(false);

  return (
    <div className="relative flex h-full flex-col bg-win-2 max-md:flex-col-reverse">
      <Toolbar key={`${active.id}:${active.index}:${active.nav}:${current(active).url}`} tab={active} focusAddress={focused && !still} onTabs={phone ? () => setOverview(true) : undefined} />
      {!phone && tabs.length > 1 && <TabStrip tabs={tabs} activeId={active.id} />}
      {phone && overview && <TabCards tabs={tabs} activeId={active.id} onClose={() => setOverview(false)} />}
      <div className="relative min-h-0 flex-1 bg-win">
        {still ? (
          <StillPage tab={active} />
        ) : (
          tabs
            .filter((t) => t.id === active.id || seen.includes(t.id))
            .map((t) => (
              <div key={t.id} className={`absolute inset-0 ${t.id === active.id ? "" : "invisible"}`} inert={t.id !== active.id}>
                {t.src === START ? <StartPage /> : isPage(t.src, LINKEDIN) ? <ProfilePage /> : <Page key={t.nav} tab={t} />}
              </div>
            ))
        )}
        {/* A frame keeps clicks to itself, so the first click on a window in the background brings it forward. */}
        {!focused && !still && <div className="absolute inset-0 z-10" onPointerDown={() => useOS.getState().focus(win.id)} />}
      </div>
    </div>
  );
}

const toolButton = "grid size-8 shrink-0 place-items-center rounded-full text-fg/80 transition enabled:hover:bg-hover disabled:text-faint/60";
const roundButton = "capsule grid size-11 shrink-0 place-items-center text-fg transition active:opacity-50 disabled:text-faint/70";

/** `onTabs`: on the phone, shows every tab. */
function Toolbar({ tab, focusAddress, onTabs }: { tab: Tab; focusAddress: boolean; onTabs?: () => void }) {
  const { back, forward, reload, go, newTab } = useBrowser.getState();
  const { url } = current(tab);
  const terms = searchTerms(url);
  const full = url === START ? "" : (terms ?? (isOwn(url) ? window.location.origin + url : url));
  const [typed, setTyped] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const onStart = url === START;

  // A new, empty tab is ready to type in. Not on phones, where it would pull up the keyboard.
  useEffect(() => {
    if (onStart && focusAddress && window.matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  }, [onStart, focusAddress]);

  return (
    <div className={onTabs ? "flex shrink-0 items-center gap-2 px-4 pt-2.5 pb-[max(28px,calc(env(safe-area-inset-bottom)+16px))]" : "flex h-13 shrink-0 items-center gap-2 bg-win pr-3 pl-23 pointer-coarse:pl-28"} data-titlebar={onTabs ? undefined : ""}>
      {!(onTabs && typed !== null) && (
        <button onClick={back} disabled={!canGoBack(tab)} aria-label={tr("Back", "Kembali")} title={tr("Back", "Kembali")} className={onTabs ? roundButton : toolButton}>
          <I.chevronLeft size={onTabs ? 22 : 19} />
        </button>
      )}
      {(!onTabs || tab.index < tab.entries.length - 1) && !(onTabs && typed !== null) && (
        <button onClick={forward} disabled={tab.index >= tab.entries.length - 1} aria-label={tr("Forward", "Maju")} title={tr("Forward", "Maju")} className={onTabs ? roundButton : toolButton}>
          <I.chevronRight size={onTabs ? 22 : 19} />
        </button>
      )}
      <form
        role="search"
        className={`relative min-w-0 flex-1 ${onTabs ? "capsule" : "mx-auto max-w-[600px]"}`}
        onSubmit={(e) => {
          e.preventDefault();
          const to = resolveInput(typed ?? full);
          input.current?.blur();
          go(to);
        }}
      >
        <span className="pointer-events-none absolute inset-y-0 left-3.5 grid place-items-center text-faint">
          {onStart || terms ? <I.search size={13} /> : <I.lock size={12} />}
        </span>
        <input
          ref={input}
          value={typed ?? (onStart ? "" : (terms ?? `${hostOf(url)}${isOwn(url) ? url : ""}`))}
          onChange={(e) => setTyped(e.target.value)}
          onFocus={(e) => {
            const el = e.currentTarget;
            setTyped(full);
            requestAnimationFrame(() => el.select());
          }}
          onBlur={() => setTyped(null)}
          onKeyDown={(e) => {
            if (e.key === "Escape") e.currentTarget.blur();
          }}
          placeholder={onTabs ? tr("Search or website", "Cari atau website") : tr("Search or type a URL", "Cari atau ketik URL")}
          aria-label={tr("Address and search bar", "Bar alamat dan pencarian")}
          title={tab.drifted ? tr("You opened a link on this page. The new address is not available to this browser.", "Anda membuka link di halaman ini. Alamat barunya tidak tersedia untuk browser ini.") : undefined}
          inputMode="url"
          enterKeyHint="go"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className={
            onTabs
              ? "h-11 w-full rounded-full bg-transparent pr-9 pl-8 text-center text-[16px] text-fg outline-none placeholder:text-muted focus:text-left"
              : "h-[34px] w-full rounded-full border border-transparent bg-black/[.055] px-9 text-center text-[13.5px] text-fg outline-none transition-colors placeholder:text-muted hover:bg-black/[.075] focus:border-accent focus:bg-win focus:text-left focus:ring-3 focus:ring-accent/20 dark:bg-white/[.08] dark:hover:bg-white/[.11]"
          }
        />
        {!onStart && (
          <button type="button" onClick={reload} aria-label={tr("Reload page", "Muat ulang halaman")} title={tr("Reload", "Muat ulang")} className="absolute inset-y-0 right-1 grid w-8 place-items-center text-muted hover:text-fg">
            <I.reload size={13} />
          </button>
        )}
      </form>
      {!onStart && !(onTabs && typed !== null) && (
        <a href={url} target="_blank" rel="noreferrer" data-external aria-label={tr("Open in a real browser tab", "Buka di tab browser sungguhan")} title={tr("Open in a real browser tab", "Buka di tab browser sungguhan")} className={onTabs ? roundButton : `${toolButton} hover:bg-hover`}>
          <I.arrowUpRight size={onTabs ? 20 : 17} />
        </a>
      )}
      {!(onTabs && typed !== null) && (
        <button onClick={onTabs ?? (() => newTab())} aria-label={onTabs ? "Tab" : tr("New tab", "Tab baru")} title={onTabs ? "Tab" : tr("New tab", "Tab baru")} className={onTabs ? roundButton : toolButton}>
          {onTabs ? <I.tabs size={20} /> : <I.plus size={18} />}
        </button>
      )}
    </div>
  );
}

/** Every tab as a card: tap one to go to it, or close it. */
function TabCards({ tabs, activeId, onClose }: { tabs: Tab[]; activeId: string; onClose: () => void }) {
  const { select, closeTab, newTab } = useBrowser.getState();
  return (
    <div role="dialog" aria-label="Tab" className="absolute inset-0 z-20 flex flex-col bg-win-2">
      <div className="os-scroll grid min-h-0 flex-1 grid-cols-2 content-start gap-4 px-4 pt-2 pb-4">
        {tabs.map((t) => {
          return (
            <div key={t.id} className="relative">
              <button
                onClick={() => {
                  select(t.id);
                  onClose();
                }}
                aria-pressed={t.id === activeId}
                className={`grid aspect-[4/5] w-full place-items-center rounded-[20px] bg-(--cell) shadow-[0_2px_12px_rgba(0,0,0,.12)] active:opacity-70 ${t.id === activeId ? "ring-3 ring-accent" : ""}`}
              >
                <Mark url={current(t).url} size={64} />
              </button>
              <button onClick={() => closeTab(t.id)} aria-label={tr(`Close tab: ${tabTitle(t)}`, `Tutup tab: ${tabTitle(t)}`)} className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-black/10 text-fg active:opacity-50 dark:bg-white/15">
                <I.x size={12} strokeWidth={2.6} />
              </button>
              <p className="mt-2 truncate px-1 text-center text-[13px] font-medium text-fg">{tabTitle(t)}</p>
            </div>
          );
        })}
      </div>
      <div className="flex shrink-0 items-center justify-between px-4 pt-2.5 pb-[max(28px,calc(env(safe-area-inset-bottom)+16px))]">
        <button
          onClick={() => {
            newTab();
            onClose();
          }}
          aria-label={tr("New tab", "Tab baru")}
          className={roundButton}
        >
          <I.plus size={22} />
        </button>
        <span className="text-[16px] font-semibold text-fg">
          {tabs.length} {tabs.length === 1 || getLang() === "id" ? "Tab" : "Tabs"}
        </span>
        <button onClick={onClose} aria-label={tr("Done", "Selesai")} className="grid size-11 place-items-center rounded-full bg-accent text-accent-ink active:opacity-60">
          <I.check size={20} strokeWidth={2.4} />
        </button>
      </div>
    </div>
  );
}

/** A page's icon: this site's own pages have those of their apps, others the logo of their site if it is known. */
function Mark({ url, size = 16 }: { url: string; size?: number }) {
  const page = PAGES.find((p) => url === p.url || url.startsWith(`${p.url}/`));
  if (page) return <AppIcon app={page.app} size={size} />;
  const logo = [...favorites, ...explore].find((b) => b.logo && hostOf(b.url) === hostOf(url))?.logo;
  if (logo) return <BrandLogo id={logo} size={size} />;
  if (size < 24) return url === START ? <I.star size={13} className="shrink-0" /> : <I.globe size={13} className="shrink-0" />;
  const Icon = url === START ? I.star : url.includes("/article/") ? I.file : I.globe;
  return (
    <span className="grid shrink-0 place-items-center bg-[#5e5ce6] text-white" style={{ width: size, height: size, borderRadius: size * 0.25 }} aria-hidden>
      <Icon size={size * 0.46} />
    </span>
  );
}

/** A page in the background keeps the title it was loaded with; those of this site are known in both languages. */
const titleOf = (t: Tab) => {
  const page = PAGES.find((p) => p.url === current(t).url);
  return page ? tr(...page.name) : tabTitle(t);
};

function TabStrip({ tabs, activeId }: { tabs: Tab[]; activeId: string }) {
  const { select, closeTab } = useBrowser.getState();
  return (
    <div className="flex shrink-0 gap-1 overflow-x-auto bg-win px-3 pb-2 [scrollbar-width:none]" role="group" aria-label="Tab">
      {tabs.map((t) => {
        const on = t.id === activeId;
        return (
          <div key={t.id} className={`group relative flex h-8 min-w-32 flex-1 rounded-full transition-colors ${on ? "bg-black/[.08] dark:bg-white/[.14]" : "hover:bg-hover"}`}>
            <button
              aria-pressed={on}
              ref={on ? (el) => el?.scrollIntoView({ block: "nearest", inline: "nearest" }) : undefined}
              onClick={() => select(t.id)}
              onAuxClick={(e) => e.button === 1 && closeTab(t.id)}
              className={`flex min-w-0 flex-1 items-center justify-center gap-2 rounded-full px-8 text-[12.5px] outline-none focus-visible:ring-2 focus-visible:ring-accent ${on ? "font-medium text-fg" : "text-muted"}`}
            >
              <Mark url={current(t).url} />
              <span className="truncate">{titleOf(t)}</span>
            </button>
            <button
              onClick={() => closeTab(t.id)}
              aria-label={tr(`Close tab: ${tabTitle(t)}`, `Tutup tab: ${tabTitle(t)}`)}
              className={`absolute inset-y-0 left-1.5 my-auto grid size-5 place-items-center rounded-full text-muted hover:bg-hover hover:text-fg focus-visible:opacity-100 max-md:size-7 ${on ? "" : "opacity-0 group-hover:opacity-100 max-md:opacity-100"}`}
            >
              <I.x size={11} strokeWidth={2.4} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ───────────────────────── A page ───────────────────────── */

// Scripts and sign-ins work, but a framed site can't navigate the portfolio away from under the visitor.
const SANDBOX = "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox";

function Page({ tab }: { tab: Tab }) {
  const { src, id } = tab;
  const own = isOwn(src);
  const isSearch = searchTerms(src) !== null;
  const dark = useSettings((s) => s.theme) !== "light" && document.documentElement.dataset.theme === "dark";
  // My own GitHub pages come through this site (lib/github-mirror.ts), and their address can be followed as well.
  const [mirror, setMirror] = useState(() => mirrorUrl(src, dark));
  const readable = own || !!mirror;
  const trusted = readable || isSearch || isFramedGoogle(src);
  const [check, setCheck] = useState<SiteCheck | null>(trusted ? { status: "ok" } : null);
  const [loaded, setLoaded] = useState(false);
  const loads = useRef(0);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (trusted) return;
    let alive = true;
    checkSite(src).then((c) => {
      if (!alive) return;
      setCheck(c);
      if (c.title) useBrowser.getState().setTitle(id, c.title);
    });
    return () => {
      alive = false;
    };
  }, [src, id, trusted]);

  // GitHub takes too long: do not leave an empty window.
  useEffect(() => {
    if (!mirror || loaded) return;
    const timer = setTimeout(() => setMirror(null), 12_000);
    return () => clearTimeout(timer);
  }, [mirror, loaded]);

  // Pages of this site share their address, so the tab can follow along.
  useEffect(() => {
    if (!readable) return;
    const timer = setInterval(() => {
      try {
        const w = frame.current?.contentWindow;
        if (!w || !w.location.href.startsWith("http")) return;
        const { follow, setTitle } = useBrowser.getState();
        const address = mirror ? mirroredAddress(w.location) : normalize(w.location.href);
        if (!address) return;
        follow(id, address);
        const title = w.document.title.split(" · ")[0];
        if (title) setTitle(id, title);
      } catch {
        // A PDF viewer or another site: nothing to read.
      }
    }, 400);
    return () => clearInterval(timer);
  }, [readable, mirror, id]);

  function onLoad() {
    if (mirror) {
      // GitHub did not answer, or this page is offline: show the summary, or the notice for a repository.
      if (!frame.current?.contentDocument?.documentElement.hasAttribute("data-mirror")) setMirror(null);
      else setLoaded(true);
      return;
    }
    setLoaded(true);
    loads.current += 1;
    if (own) {
      try {
        frame.current?.contentDocument?.addEventListener("click", onOwnClick, true);
      } catch {}
    } else if (loads.current > 1) {
      useBrowser.getState().drift(id);
    }
  }

  if (!mirror && isPage(src, github.url)) return <GitHubPage />;
  if (check?.status === "blocked" || check?.status === "unreachable" || check?.status === "offline") return <Notice url={src} check={check} />;

  const pdf = check?.status === "pdf";
  return (
    <>
      {/* The frame starts loading while the check is under way; the cover comes off once both are fine. */}
      <iframe
        key={pdf ? "pdf" : "page"}
        ref={frame}
        src={mirror ?? src}
        title={tabTitle(tab)}
        onLoad={onLoad}
        // Chrome's PDF viewer refuses to run in a sandbox; our own pages don't need one.
        sandbox={readable || pdf ? undefined : SANDBOX}
        allow="fullscreen; clipboard-write"
        referrerPolicy="strict-origin-when-cross-origin"
        className={`absolute inset-0 size-full border-0 bg-white ${check ? "" : "opacity-0"}`}
      />
      {(!loaded || !check) && (
        <div className="absolute inset-x-0 top-0 h-0.5 overflow-hidden" role="progressbar" aria-label={tr("Loading page", "Memuat halaman")}>
          <div className="browser-progress h-full bg-accent" />
        </div>
      )}
      {!check && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-[13px] text-muted">{tr(`Connecting to ${hostOf(src)}…`, `Menghubungkan ke ${hostOf(src)}…`)}</div>
      )}
    </>
  );
}

/** Links on this site's own pages, shown in the frame. */
function onOwnClick(e: MouseEvent) {
  const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (a && a.origin === window.location.origin && a.pathname === "/" && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
    // "Back to the desktop": it is right behind this window.
    e.preventDefault();
    e.stopPropagation();
    useOS.getState().minimize("browser");
    return;
  }
  catchLinks(e);
}

/** Shown in place of a page that can't be displayed. */
function Notice({ url, check }: { url: string; check: SiteCheck }) {
  if (check.status !== "offline") return <SiteCard url={url} check={check} />;
  return (
    <div className="grid h-full place-items-center bg-win-2 p-6 text-center">
      <div>
        <I.wifi size={34} className="mx-auto text-faint" />
        <h2 className="mt-3 text-[17px] font-bold text-fg">{tr("You're offline", "Anda sedang offline")}</h2>
        <p className="mt-1 mb-4 text-[13px] text-muted">{tr(`Connect to the internet to open ${hostOf(url)}.`, `Sambungkan ke internet untuk membuka ${hostOf(url)}.`)}</p>
        <Btn onClick={() => useBrowser.getState().reload()}>{tr("Try again", "Coba lagi")}</Btn>
      </div>
    </div>
  );
}

function SiteCard({ url, check }: { url: string; check: SiteCheck }) {
  const [image, setImage] = useState(check.image);
  // Avatars and logos are square: shown small, instead of cropped to a banner.
  const [square, setSquare] = useState(false);
  const host = hostOf(url);
  const missing = check.status === "unreachable";
  // One of the projects' own sites (a staging storefront that refuses frames): show its real screens instead.
  const project = missing ? undefined : projects.find((p) => p.links.live && hostOf(p.links.live) === host && coverOf(p.slug));
  const shot = project && coverOf(project.slug)!.desktop;
  return (
    <div className="os-scroll h-full bg-win-2">
      <div className="flex min-h-full items-center justify-center p-5 pb-10">
        <div className={`w-full overflow-hidden rounded-2xl border border-line bg-win shadow-[0_10px_40px_rgba(0,0,0,.08)] ${project ? "max-w-[560px]" : "max-w-[440px]"}`}>
          {project && shot ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shotSrc(project.slug, shot, true)}
              srcSet={`${shotSrc(project.slug, shot, true)} 720w, ${shotSrc(project.slug, shot)} 1920w`}
              sizes="560px"
              alt={tr(`${project.name}, screenshot`, `${project.name}, screenshot`)}
              width={1920}
              height={1080}
              decoding="async"
              className="aspect-[16/9] w-full border-b border-line bg-white object-cover object-top"
            />
          ) : image && !missing && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setImage(undefined)}
              onLoad={(e) => setSquare(e.currentTarget.naturalWidth < e.currentTarget.naturalHeight * 1.3)}
              className={square ? "mt-5 ml-5 size-16 rounded-2xl border border-line object-cover" : "aspect-[1.91] w-full border-b border-line bg-win-2 object-cover"}
            />
          )}
          <div className="p-5">
            <div className="flex items-center gap-1.5 text-[12px] font-medium text-muted">
              <I.globe size={13} /> {host}
            </div>
            <h2 className="mt-1.5 text-[18px] leading-snug font-bold text-balance text-fg">
              {missing ? tr("Can't find this site", "Situs tidak ditemukan") : project ? `${project.name} · ${project.links.liveLabel ?? host}` : (check.title ?? host)}
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
              {missing
                ? tr("Check the address for typos, or search for it instead.", "Periksa apakah ada salah ketik di alamatnya, atau cari saja.")
                : project
                  ? project.tagline
                  : (check.description ?? tr("No preview available for this page.", "Tidak ada pratinjau untuk halaman ini."))}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {missing ? (
                <button onClick={() => useBrowser.getState().go(resolveInput(`"${host}"`))} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-[13px] font-semibold text-accent-ink hover:opacity-90">
                  <I.search size={14} /> Search for {host}
                </button>
              ) : (
                <a href={url} target="_blank" rel="noreferrer" data-external className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-[13px] font-semibold text-accent-ink hover:opacity-90">
                  {tr(`Open ${host} in a new tab`, `Buka ${host} di tab baru`)} <I.arrowUpRight size={14} />
                </a>
              )}
              {project && (
                <button onClick={() => openProject(project.slug)} className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3.5 py-2 text-[13px] font-semibold text-fg hover:bg-hover">
                  <I.eye size={14} /> {tr("See the screenshots", "Lihat screenshot")}
                </button>
              )}
            </div>
            {!missing && (
              <p className="mt-4 border-t border-line pt-3 text-[11.5px] leading-relaxed text-muted">
                {project
                  ? tr(
                      "For security reasons, the staging site can only be opened in a separate browser tab. Screenshots are available in the case study.",
                      "Demi keamanan, situs staging hanya dapat dibuka di tab browser terpisah. Screenshot tersedia di studi kasus.",
                    )
                  : tr("This site cannot be displayed inside another page. Please open it in a separate browser tab.", "Situs ini tidak dapat ditampilkan di dalam halaman lain. Silakan buka di tab browser terpisah.")}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── LinkedIn ───────────────────────── */

const LINKEDIN = profile.socials.find((s) => s.label === "LinkedIn")!.url;

const isPage = (src: string, url: string) => src.toLowerCase().replace(/\/$/, "") === url.toLowerCase();

/**
 * LinkedIn can't be framed and tells servers nothing about a page, so its preview would be
 * empty. The same career record is right here: show that, with the way to the real profile.
 */
function ProfilePage() {
  const { open } = useOS.getState();
  return (
    <div className="os-scroll h-full bg-win-2">
      <div className="mx-auto max-w-[620px] px-5 pt-7 pb-12">
        <div className="rounded-2xl border border-line bg-win p-5">
          <div className="flex items-start gap-4">
            <Avatar size={76} />
            <div className="min-w-0 flex-1">
              <h2 className="text-[20px] leading-tight font-bold text-fg">{profile.name}</h2>
              <p className="mt-0.5 text-[14px] text-fg/85">{profile.role}</p>
              <p className="mt-1 flex items-center gap-1 text-[12.5px] text-muted">
                <I.pin size={13} /> {profile.location}
              </p>
            </div>
          </div>
          <p className="mt-4 text-[13.5px] leading-relaxed text-fg/85">{profile.headline}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={LINKEDIN} target="_blank" rel="noreferrer" data-external className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-[13px] font-medium text-accent-ink shadow-sm hover:opacity-90">
              {tr("View on LinkedIn", "Lihat di LinkedIn")} <I.arrowUpRight size={14} />
            </a>
            <Btn onClick={() => open("mail", "compose:")}>
              <I.mail size={14} /> {tr("Message", "Kirim pesan")}
            </Btn>
            <Btn onClick={() => open("resume")}>{tr("Full resume", "CV lengkap")}</Btn>
          </div>
        </div>

        <ProfileList title={tr("Experience", "Pengalaman")} items={experience.map((x) => ({ title: x.role, place: x.company, when: `${x.start} – ${x.end}` }))} />
        <ProfileList title={tr("Education", "Pendidikan")} items={education.map((x) => ({ title: x.degree, place: x.school, when: x.period }))} />

        <p className="mt-4 px-1 text-[11.5px] leading-relaxed text-muted">{tr("This summary is provided by this portfolio. LinkedIn opens in a separate browser tab and may require you to sign in.", "Ringkasan ini berasal dari portofolio ini. LinkedIn dibuka di tab browser terpisah dan mungkin meminta Anda login.")}</p>
      </div>
    </div>
  );
}

function ProfileList({ title, items }: { title: string; items: { title: string; place: string; when: string }[] }) {
  return (
    <section className="mt-4 rounded-2xl border border-line bg-win px-5 py-4">
      <h3 className="text-[15px] font-bold text-fg">{title}</h3>
      <ul className="divide-y divide-line">
        {items.map((x) => (
          <li key={`${x.title} ${x.place} ${x.when}`} className="flex items-baseline justify-between gap-4 py-2.5 last:pb-0">
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold text-fg">{x.title}</div>
              <div className="text-[12.5px] text-muted">{x.place}</div>
            </div>
            <div className="shrink-0 text-[12px] text-muted tabular-nums">{x.when}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────────────────────── Start page ───────────────────────── */

/** The pages of this site, with the icon of the app that has the same content. */
const PAGES: { url: string; app: AppId; name: readonly [string, string]; text: readonly [string, string] }[] = [
  { url: "/work", app: "projects", name: ["Projects", "Proyek"], text: ["Case studies", "Studi kasus"] },
  { url: "/resume", app: "resume", name: ["Resume", "CV"], text: ["Experience and skills", "Pengalaman dan keahlian"] },
  { url: "/journal", app: "journal", name: ["Journal", "Jurnal"], text: ["Technical articles", "Artikel teknis"] },
  { url: "/contact", app: "mail", name: ["Contact", "Kontak"], text: ["Roles and projects", "Pekerjaan dan proyek"] },
];

function StartPage() {
  const engine = useBrowser((s) => s.engine);
  return (
    <div className="os-scroll @container h-full bg-win-2 dark:bg-[#141416]">
      <div className="mx-auto max-w-[860px] px-5 pt-8 pb-12 @2xl:px-8 @2xl:pt-11">
        <Section title={tr("Portfolio", "Portofolio")}>
          <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-4">
            {PAGES.map((p) => (
              <button key={p.url} onClick={() => openUrl(p.url, tr(...p.name))} className="flex flex-col items-start rounded-[22px] bg-win p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,.05),0_8px_24px_rgba(0,0,0,.05)] transition outline-none hover:-translate-y-0.5 hover:shadow-[0_2px_4px_rgba(0,0,0,.06),0_14px_32px_rgba(0,0,0,.1)] focus-visible:ring-2 focus-visible:ring-accent active:scale-[.98]">
                <AppIcon app={p.app} size={42} />
                <span className="mt-3.5 block text-[15.5px] font-semibold text-fg">{tr(...p.name)}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-muted">{tr(...p.text)}</span>
              </button>
            ))}
          </div>
        </Section>
        <Section title={tr("Selected projects", "Proyek pilihan")}>
          <div className="grid gap-3 @lg:grid-cols-3">
            {projects.slice(0, 3).map((p, i) => (
              <button key={p.slug} onClick={() => openUrl(`/work/${p.slug}`, p.name)} className="group overflow-hidden rounded-[22px] bg-win text-left shadow-[0_1px_2px_rgba(0,0,0,.05),0_8px_24px_rgba(0,0,0,.05)] transition outline-none hover:-translate-y-0.5 hover:shadow-[0_2px_4px_rgba(0,0,0,.06),0_14px_32px_rgba(0,0,0,.1)] focus-visible:ring-2 focus-visible:ring-accent active:scale-[.98]">
                <ProjectCover project={p} index={i + 1} />
                <span className="block px-4 pt-3 pb-3.5">
                  <span className="block truncate text-[14.5px] font-semibold text-fg">{p.name}</span>
                  <span className="block truncate text-[12.5px] text-muted">{p.category}</span>
                </span>
              </button>
            ))}
          </div>
        </Section>
        <Section title={tr("Websites", "Situs web")}>
          <Tiles items={[...favorites.filter((b) => !isOwn(b.url)), ...explore]} />
        </Section>
        <div className="mt-9 flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-win px-4 py-3">
          <span className="text-[13px] text-fg">{tr("Search with", "Cari dengan")}</span>
          <Segmented<Engine>
            size="sm"
            value={engine}
            onChange={useBrowser.getState().setEngine}
            options={[
              { value: "google", label: "Google" },
              { value: "bing", label: "Bing" },
            ]}
          />
        </div>
        <p className="mt-3 px-1 text-[11.5px] leading-relaxed text-muted">{tr("Some sites, such as GitHub and LinkedIn, open only in a separate browser tab. A summary and a link are shown for these sites.", "Beberapa situs, seperti GitHub dan LinkedIn, hanya dapat dibuka di tab browser terpisah. Untuk situs tersebut, ringkasan dan link-nya ditampilkan.")}</p>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-[18px] font-bold tracking-tight text-fg">{title}</h2>
      {children}
    </section>
  );
}

function Tiles({ items }: { items: Bookmark[] }) {
  return (
    <div className="grid grid-cols-4 gap-x-3 gap-y-5 @lg:grid-cols-6 @2xl:grid-cols-9">
      {items.map((b) => (
        <button key={b.url} onClick={() => openUrl(b.url, b.label)} className="group flex min-w-0 flex-col items-center gap-1.5">
          <span className="rounded-[14px] shadow-[0_2px_8px_rgba(0,0,0,.14)] transition group-hover:scale-105 group-active:scale-95">
            <Mark url={b.url} size={56} />
          </span>
          <span className="max-w-full truncate text-[11.5px] text-fg/85">{b.label}</span>
        </button>
      ))}
    </div>
  );
}

function StillPage({ tab }: { tab: Tab }) {
  if (tab.src === START) return <StartPage />;
  return (
    <div className="grid h-full place-items-center bg-win-2">
      <div className="flex flex-col items-center gap-3 px-8 text-center">
        <AppIcon app="browser" size={72} />
        <div className="text-[17px] font-semibold text-fg">{tabTitle(tab)}</div>
        <div className="text-[13px] text-muted">{hostOf(tab.src)}</div>
      </div>
    </div>
  );
}
