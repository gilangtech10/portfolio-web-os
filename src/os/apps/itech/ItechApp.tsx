"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { getProject } from "@/content/projects";
import { caption, galleryOf, shotSrc } from "@/content/gallery";
import type { SiteCheck } from "@/lib/browse";
import { locale, t } from "@/lib/i18n";
import { useMediaQuery, useNow } from "../../hooks";
import { I } from "../../icons";
import { FLOW, ORDER, SCREEN_RATIO, type ScreenId } from "./flow";


const SLUG = "itech-commerce";
const BLUE = "#016BE3";
const SCREEN_W = 390;
const STATUS_H = 30;
const BEZEL = 10;
const DEVICE_W = SCREEN_W + BEZEL * 2;
const DEVICE_H = STATUS_H + Math.round(SCREEN_W / SCREEN_RATIO) + BEZEL * 2;
const SANDBOX = "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox";

const shotCaption = (id: ScreenId) => {
  const shot = galleryOf(SLUG)
    ?.flatMap((g) => g.shots)
    .find((s) => s.id === id);
  return shot ? caption(shot.caption) : id;
};

/**
 * The iTECH storefront as a phone app on this desktop. When the staging server lets this site frame it, the
 * real storefront runs inside the phone; until then it is a prototype made of the app's screenshots, where
 * tapping a button goes where the real one would.
 */
export function ItechApp() {
  const phone = useMediaQuery("(max-width: 767px)");
  const staging = getProject(SLUG)?.links.live ?? "";
  const [canLive, setCanLive] = useState(false);
  const [mode, setMode] = useState<"demo" | "live">("demo");
  const [stack, setStack] = useState<ScreenId[]>(["app-home"]);
  const here = stack[stack.length - 1];

  // The live storefront only if its server allows it here (see lib/site-check.ts).
  useEffect(() => {
    if (!staging) return;
    let gone = false;
    fetch(`/api/browse?url=${encodeURIComponent(staging)}`)
      .then((r) => (r.ok ? (r.json() as Promise<SiteCheck>) : null))
      .then((check) => {
        if (gone || check?.status !== "ok") return;
        setCanLive(true);
        setMode("live");
      })
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, [staging]);

  const go = (to: ScreenId) => setStack((s) => [...s.slice(-30), to]);
  const step = (d: number) => go(ORDER[(ORDER.indexOf(here) + d + ORDER.length) % ORDER.length]);

  const screen = mode === "live" ? <LiveScreen url={staging} /> : <DemoScreen here={here} onGo={go} />;
  const guide: GuideProps = {
    here,
    mode,
    canLive,
    staging,
    onMode: setMode,
    onStep: step,
    onBack: stack.length > 1 ? () => setStack((s) => s.slice(0, -1)) : undefined,
    onWarranty: () => go("app-scan"),
  };

  // On a phone the app is the whole screen: the screenshot fits the height, with one line of help under it.
  if (phone) {
    return (
      <div className="flex h-full flex-col bg-white">
        <div className="flex min-h-0 flex-1 justify-center overflow-hidden">
          <div className="h-full max-w-full" style={{ aspectRatio: SCREEN_RATIO }}>
            {screen}
          </div>
        </div>
        <div className="border-t border-line bg-win-2 pb-[max(14px,env(safe-area-inset-bottom))]"><Guide {...guide} compact /></div>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col bg-win-2">
      <Device>{screen}</Device>
      <Guide {...guide} />
    </div>
  );
}

/** A phone around the screen, scaled down to fit the window. */
function Device({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScale(Math.max(0.3, Math.min(1, (width - 24) / DEVICE_W, (height - 20) / DEVICE_H)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className="grid min-h-0 flex-1 place-items-center overflow-hidden pt-4">
      <div style={{ width: DEVICE_W * scale, height: DEVICE_H * scale }}>
        <div
          className="rounded-[48px] bg-[#0e0e10] shadow-[0_0_0_1.5px_#3a3a3e,0_24px_60px_rgba(0,0,0,.35)]"
          style={{ width: DEVICE_W, height: DEVICE_H, padding: BEZEL, transform: `scale(${scale})`, transformOrigin: "top left" }}
        >
          <div className="relative flex size-full flex-col overflow-hidden rounded-[38px] bg-white">
            <StatusBar />
            <div className="no-scrollbar relative min-h-0 flex-1 overflow-y-auto">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusBar() {
  const now = useNow(30_000);
  return (
    <div className="relative flex shrink-0 items-center justify-between px-6 text-[12.5px] font-semibold text-white" style={{ height: STATUS_H, background: BLUE }}>
      <span className="tabular-nums">{now?.toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit" })}</span>
      {/* A punch-hole camera: the screenshots come from an Android phone. */}
      <span aria-hidden className="absolute top-[9px] left-1/2 size-[11px] -translate-x-1/2 rounded-full bg-[#0e0e10]" />
      <span className="flex items-center gap-1.5">
        <I.wifi size={13} />
        <I.battery size={17} />
      </span>
    </div>
  );
}

/** One screenshot with its tap areas. They light up when a screen opens, and again after a tap that hits nothing. */
function DemoScreen({ here, onGo }: { here: ScreenId; onGo: (to: ScreenId) => void }) {
  const [pulse, setPulse] = useState(0);

  // The screens one tap away, so the next one is already there.
  useEffect(() => {
    for (const h of FLOW[here]) new Image().src = shotSrc(SLUG, h.to);
  }, [here]);

  return (
    <div className="relative w-full overflow-hidden bg-white select-none" style={{ aspectRatio: SCREEN_RATIO }} onClick={() => setPulse((n) => n + 1)}>
      <AnimatePresence initial={false}>
        <motion.img
          key={here}
          src={shotSrc(SLUG, here)}
          alt={shotCaption(here)}
          width={720}
          height={1538}
          draggable={false}
          decoding="async"
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
          className="absolute inset-0 size-full object-cover object-top"
        />
      </AnimatePresence>
      <div key={`${here}-${pulse}`} className="hotspots absolute inset-0">
        {FLOW[here].map((h, i) => {
          const [x, y, w, hh] = h.box;
          return (
            <button
              key={i}
              aria-label={shotCaption(h.to)}
              onClick={(e) => {
                e.stopPropagation();
                onGo(h.to);
              }}
              className="absolute rounded-xl"
              style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${hh}%` }}
            />
          );
        })}
      </div>
    </div>
  );
}

function LiveScreen({ url }: { url: string }) {
  return (
    <iframe
      src={url}
      title={t("iTECH staging storefront", "Storefront staging iTECH")}
      sandbox={SANDBOX}
      allow="clipboard-write"
      referrerPolicy="strict-origin-when-cross-origin"
      className="block w-full border-0 bg-white"
      style={{ aspectRatio: SCREEN_RATIO }}
    />
  );
}

interface GuideProps {
  here: ScreenId;
  mode: "demo" | "live";
  canLive: boolean;
  staging: string;
  onMode: (m: "demo" | "live") => void;
  onStep: (d: number) => void;
  onBack?: () => void;
  onWarranty: () => void;
}

/** Under the phone: where you are, and the ways around that the screenshots don't have. `compact`: one line, for a real phone. */
function Guide({ here, mode, canLive, staging, onMode, onStep, onBack, onWarranty, compact = false }: GuideProps & { compact?: boolean }) {
  if (compact) {
    const icon = "grid size-9 shrink-0 place-items-center rounded-full text-fg active:bg-hover disabled:opacity-35";
    return (
      <div className="flex items-center gap-1 px-2 py-1">
        {mode === "demo" ? (
          <>
            <button onClick={onBack} disabled={!onBack} aria-label={t("Back", "Kembali")} className={icon}>
              <I.arrowLeft size={17} />
            </button>
            <button onClick={() => onStep(-1)} aria-label={t("Previous screen", "Layar sebelumnya")} className={icon}>
              <I.chevronLeft size={17} />
            </button>
            <div className="min-w-0 flex-1 text-center">
              <div className="truncate text-[13px] font-semibold text-fg">{shotCaption(here)}</div>
              <div className="text-[11px] text-muted tabular-nums">
                {ORDER.indexOf(here) + 1}/{ORDER.length} · {t("Prototype", "Prototype")}
              </div>
            </div>
            <button onClick={() => onStep(1)} aria-label={t("Next screen", "Layar berikutnya")} className={icon}>
              <I.chevronRight size={17} />
            </button>
            <button onClick={onWarranty} className="shrink-0 rounded-full border border-line bg-win px-2.5 py-1 text-[12px] font-medium text-fg">
              {t("Warranty", "Garansi")}
            </button>
          </>
        ) : (
          <p className="min-w-0 flex-1 px-2 text-[11.5px] leading-snug text-muted">{t("Live staging: browse here, sign in in a real tab.", "Staging live: lihat-lihat di sini, login di tab sungguhan.")}</p>
        )}
        {canLive && (
          <button onClick={() => onMode(mode === "live" ? "demo" : "live")} className="shrink-0 rounded-full border border-line bg-win px-2.5 py-1 text-[12px] font-medium text-fg">
            {mode === "live" ? t("Prototype", "Prototype") : "Live"}
          </button>
        )}
      </div>
    );
  }
  const chip = "inline-flex items-center gap-1 rounded-full border border-line bg-win px-2.5 py-1 font-medium text-fg hover:bg-hover disabled:opacity-40";
  return (
    <div className="shrink-0 px-4 pt-2.5 pb-3.5 text-center">
      {mode === "demo" ? (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => onStep(-1)} aria-label={t("Previous screen", "Layar sebelumnya")} className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-hover">
            <I.chevronLeft size={16} />
          </button>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold text-fg">{shotCaption(here)}</div>
            <div className="text-[11.5px] text-muted tabular-nums">
              {ORDER.indexOf(here) + 1}/{ORDER.length} · {t("Tap the screen like the real app", "Ketuk layar seperti app aslinya")}
            </div>
          </div>
          <button onClick={() => onStep(1)} aria-label={t("Next screen", "Layar berikutnya")} className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-hover">
            <I.chevronRight size={16} />
          </button>
        </div>
      ) : (
        <p className="text-[12px] leading-snug text-muted">{t("Live staging. Browsing works here; sign-in and the cart need a real tab.", "Staging live. Melihat-lihat bisa di sini; login dan keranjang perlu tab sungguhan.")}</p>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-[11.5px]">
        {canLive && (
          <button onClick={() => onMode(mode === "live" ? "demo" : "live")} className={chip}>
            {mode === "live" ? t("Prototype", "Prototype") : t("Live staging", "Staging live")}
          </button>
        )}
        {mode === "demo" && (
          <>
            <button onClick={onBack} disabled={!onBack} className={chip}>
              <I.arrowLeft size={12} /> {t("Back", "Kembali")}
            </button>
            <button onClick={onWarranty} className={chip}>
              {t("Warranty check", "Cek garansi")}
            </button>
          </>
        )}
        {staging && (
          <a href={staging} target="_blank" rel="noreferrer" data-external className={chip}>
            {t("Open staging", "Buka staging")} <I.arrowUpRight size={12} />
          </a>
        )}
      </div>
    </div>
  );
}
