"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useOS, useSettings } from "../store";
import type { AppId } from "../meta";
import { I } from "../icons";
import { SwipeRow } from "../mobile/SwipeRow";
import { projects } from "@/content/projects";
import { profile } from "@/content/profile";
import { t } from "@/lib/i18n";

/* ───────────────────────── Data ───────────────────────── */

interface Suggestion {
  id: string;
  readonly title: string;
  readonly note: string;
  color: string;
  go: () => void;
  /** Ticked by itself when the visitor opens one of these apps. */
  doneWhen?: AppId[];
}

const SUGGESTED: Suggestion[] = [
  { id: "work", get title() { return t("View the project case studies", "Lihat studi kasus proyek"); }, get note() { return t(`Projects · ${projects.length} case studies`, `Proyek · ${projects.length} studi kasus`); }, color: "#0a84ff", go: () => useOS.getState().open("projects"), doneWhen: ["projects", "project", "photos"] },
  { id: "note", get title() { return t("Read a technical article", "Baca artikel teknis"); }, get note() { return t("Journal", "Jurnal"); }, color: "#ff9f0a", go: () => useOS.getState().open("journal"), doneWhen: ["journal", "article"] },
  { id: "crypto", get title() { return t("Try the encryption demo", "Coba demo enkripsi"); }, get note() { return t("Cryptography", "Kriptografi"); }, color: "#ef8354", go: () => useOS.getState().open("crypto"), doneWhen: ["crypto"] },
  { id: "terminal", get title() { return t("Explore the site from the Terminal", "Jelajahi situs dari Terminal"); }, note: "Terminal", color: "#30d158", go: () => useOS.getState().open("terminal"), doneWhen: ["terminal"] },
  { id: "calendar", get title() { return t("Check my availability", "Periksa ketersediaan saya"); }, get note() { return t("Calendar", "Kalender"); }, color: "#ff453a", go: () => useOS.getState().open("calendar"), doneWhen: ["calendar"] },
  { id: "cv", get title() { return t("Download the CV", "Download CV"); }, get note() { return t("PDF resume", "CV PDF"); }, color: "#bf5af2", go: () => window.open(profile.resumePdf, "_blank", "noopener") },
  { id: "hello", get title() { return t("Send a message", "Kirim pesan"); }, note: "Mail", color: "#ff375f", go: () => useOS.getState().open("mail", `compose:${t("Message from your portfolio", "Pesan dari portofolio Anda")}`) },
];

interface Mine {
  id: string;
  title: string;
  done: boolean;
}

interface RemindersState {
  done: string[];
  mine: Mine[];
  showDone: boolean;
}

const useReminders = create<RemindersState>()(
  persist((): RemindersState => ({ done: [], mine: [], showDone: true }), {
    name: "gilang-reminders",
    storage: createJSONStorage(() => localStorage),
    skipHydration: true,
  }),
);

function tick(id: string) {
  const { done } = useReminders.getState();
  if (!done.includes(id)) useReminders.setState({ done: [...done, id] });
}

// Load the visitor's list, then tick suggestions off as they do them, even with Reminders closed.
if (typeof window !== "undefined") {
  Promise.resolve(useReminders.persist.rehydrate()).then(() => {
    const check = (apps: AppId[]) => SUGGESTED.forEach((s) => s.doneWhen?.some((a) => apps.includes(a)) && tick(s.id));
    check(useOS.getState().windows.map((w) => w.app));
    useOS.subscribe((s) => check(s.windows.map((w) => w.app)));
    if (useSettings.getState().sent.length) tick("hello");
    useSettings.subscribe((s) => s.sent.length > 0 && tick("hello"));
  });
}

/* ───────────────────────── UI ───────────────────────── */

function Check({ on, color, onClick, label }: { on: boolean; color: string; onClick: () => void; label: string }) {
  return (
    <button onClick={onClick} role="checkbox" aria-checked={on} aria-label={label} className="mt-0.5 grid size-[22px] shrink-0 place-items-center rounded-full border-2 transition" style={{ borderColor: on ? color : "var(--line-strong)" }}>
      <motion.span className="block size-[12px] rounded-full" style={{ background: color }} initial={false} animate={{ scale: on ? 1 : 0 }} transition={{ type: "spring", stiffness: 600, damping: 26 }} />
    </button>
  );
}

/** A to-do list for the visit: suggestions that tick themselves off, plus the visitor's own reminders. */
export function RemindersApp() {
  const { done, mine, showDone } = useReminders();
  const [draft, setDraft] = useState("");

  // Opened before the list loaded from this device: load it now.
  useEffect(() => {
    if (!useReminders.persist.hasHydrated()) useReminders.persist.rehydrate();
  }, []);

  const toggle = (id: string) => useReminders.setState({ done: done.includes(id) ? done.filter((d) => d !== id) : [...done, id] });
  const add = () => {
    const title = draft.trim();
    if (!title) return;
    useReminders.setState({ mine: [...mine, { id: Math.random().toString(36).slice(2), title, done: false }] });
    setDraft("");
  };

  const suggested = SUGGESTED.filter((s) => showDone || !done.includes(s.id));
  const own = mine.filter((m) => showDone || !m.done);
  const finished = SUGGESTED.filter((s) => done.includes(s.id)).length;

  return (
    <div className="os-scroll h-full bg-win text-fg">
      <div className="mx-auto max-w-[620px] px-5 pt-5 pb-10">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-[28px] leading-tight font-bold text-[#0a84ff]">{t("For your visit", "Untuk kunjungan Anda")}</h2>
            <p className="text-[13px] text-muted">
              {t(`${finished} of ${SUGGESTED.length} done`, `${finished} dari ${SUGGESTED.length} selesai`)}
              {finished === SUGGESTED.length ? t(". Thank you for visiting.", ". Terima kasih atas kunjungan Anda.") : ""}
            </p>
          </div>
          <button onClick={() => useReminders.setState({ showDone: !showDone })} className="rounded-md px-2 py-1 text-[13px] font-medium text-accent hover:bg-hover">
            {showDone ? t("Hide completed", "Sembunyikan yang selesai") : t("Show completed", "Tampilkan yang selesai")}
          </button>
        </div>

        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
          <motion.div className="h-full rounded-full bg-[#0a84ff]" initial={false} animate={{ width: `${(finished / SUGGESTED.length) * 100}%` }} transition={{ type: "spring", stiffness: 200, damping: 26 }} />
        </div>

        <ul className="mt-3">
          <AnimatePresence initial={false}>
            {suggested.map((s) => {
              const on = done.includes(s.id);
              return (
                <motion.li key={s.id} layout exit={{ opacity: 0, height: 0 }} className="flex gap-3 border-b border-line py-2.5">
                  <Check on={on} color={s.color} onClick={() => toggle(s.id)} label={s.title} />
                  <div className="min-w-0 flex-1">
                    <div className={`text-[15.5px] ${on ? "text-muted" : ""}`}>{s.title}</div>
                    <div className="text-[12.5px] text-muted">{s.note}</div>
                  </div>
                  <button
                    onClick={() => {
                      s.go();
                      if (s.id === "cv") tick("cv");
                    }}
                    className="self-center rounded-full bg-hover px-3 py-1 text-[12.5px] font-semibold text-accent active:opacity-60"
                  >
                    {t("Go", "Buka")}
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>

        <h2 className="mt-8 text-[22px] font-bold text-[#ff9f0a]">{t("My reminders", "Pengingat saya")}</h2>
        <p className="text-[12.5px] text-muted">{t("Kept on this device only.", "Hanya disimpan di perangkat ini.")}</p>
        <ul className="mt-2">
          <AnimatePresence initial={false}>
            {own.map((m) => (
              <motion.li key={m.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="group border-b border-line">
                <SwipeRow className="[--row:var(--win)]" trailing={[{ label: t("Delete", "Hapus"), icon: <I.trash size={19} />, color: "#ff3b30", removes: true, run: () => useReminders.setState((s) => ({ mine: s.mine.filter((x) => x.id !== m.id) })) }]}>
                <div className="flex gap-3 py-2.5">
                <Check on={m.done} color="#ff9f0a" label={m.title} onClick={() => useReminders.setState({ mine: mine.map((x) => (x.id === m.id ? { ...x, done: !x.done } : x)) })} />
                <span className={`min-w-0 flex-1 text-[15.5px] break-words ${m.done ? "text-muted" : ""}`}>{m.title}</span>
                <button
                  onClick={() => useReminders.setState({ mine: mine.filter((x) => x.id !== m.id) })}
                  aria-label={t(`Delete “${m.title}”`, `Hapus “${m.title}”`)}
                  className="self-center rounded-full p-1 text-muted opacity-60 hover:bg-hover hover:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                >
                  <I.x size={14} />
                </button>
                </div>
                </SwipeRow>
              </motion.li>
            ))}
          </AnimatePresence>
          <li className="flex items-center gap-3 py-2.5">
            <span className="grid size-[22px] shrink-0 place-items-center rounded-full bg-[#ff9f0a] text-white">
              <I.plus size={14} strokeWidth={2.6} />
            </span>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && add()}
              onBlur={add}
              placeholder={t("New Reminder", "Pengingat Baru")}
              aria-label={t("New reminder", "Pengingat baru")}
              maxLength={120}
              enterKeyHint="done"
              className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-faint"
            />
          </li>
        </ul>
      </div>
    </div>
  );
}
