"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { articles } from "@/content/journal";
import { projects } from "@/content/projects";
import { profile } from "@/content/profile";
import { useOS, type Notice } from "../store";
import { locale, t } from "@/lib/i18n";

/** A notification kept in Notification Centre after its banner has gone. */
export interface Delivered extends Omit<Notice, "id"> {
  id: string;
  at: number;
}

interface NoticeState {
  items: Delivered[];
  /** Do Not Disturb: notifications still arrive in Notification Centre, without a banner. */
  dnd: boolean;
  setDnd: (dnd: boolean) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const HOUR = 3_600_000;

/** What Notification Centre holds before anything has happened in this visit. */
function starters(): Delivered[] {
  const now = Date.now();
  const article = articles[0];
  const project = projects[0];
  return [
    { id: "seed:journal", app: "journal", title: t("New article", "Artikel baru"), body: article.title, action: { app: "journal", payload: article.slug }, at: now - 2 * HOUR },
    { id: "seed:projects", app: "projects", title: t(`Case study · ${project.name}`, `Studi kasus · ${project.name}`), body: project.tagline, action: { app: "projects" }, at: now - 5 * HOUR },
    { id: "seed:availability", app: "mail", title: profile.availability, body: t(`${profile.availabilityDetail}. Write to me to start a conversation.`, `${profile.availabilityDetail}. Kirim pesan untuk memulai percakapan.`), action: { app: "mail", payload: `compose:${t("Let's work together", "Ajakan kerja sama")}` }, at: now - 26 * HOUR },
  ];
}

/** The language changed: the notices that were there from the start say it again in the new one. */
export function relabelStarters() {
  const fresh = new Map(starters().map((n) => [n.id, n]));
  useNotices.setState((s) => ({ items: s.items.map((n) => (fresh.has(n.id) ? { ...fresh.get(n.id)!, at: n.at } : n)) }));
}

export const useNotices = create<NoticeState>()((set) => ({
  items: starters(),
  dnd: false,
  setDnd: (dnd) => set({ dnd }),
  remove: (id) => set((s) => ({ items: s.items.filter((n) => n.id !== id) })),
  clear: () => set({ items: [] }),
}));

/** Every notification the system posts also lands in Notification Centre. */
export function useNoticeHistory() {
  useEffect(() => {
    let seen = new Set(useOS.getState().notices.map((n) => n.id));
    return useOS.subscribe((s) => {
      const fresh = s.notices.filter((n) => !seen.has(n.id));
      seen = new Set(s.notices.map((n) => n.id));
      if (fresh.length) useNotices.setState((st) => ({ items: [...fresh.map((n) => ({ ...n, at: Date.now() })).reverse(), ...st.items] }));
    });
  }, []);
}

export function runNotice(n: { action?: Notice["action"] }) {
  if (n.action) useOS.getState().open(n.action.app, n.action.payload);
}

export function timeAgo(at: number) {
  const m = Math.round((Date.now() - at) / 60000);
  if (m < 1) return t("now", "sekarang");
  if (m < 60) return t(`${m}m ago`, `${m} menit lalu`);
  const h = Math.round(m / 60);
  if (h < 24) return t(`${h}h ago`, `${h} jam lalu`);
  return new Date(at).toLocaleDateString(locale(), { weekday: "short" });
}
