"use client";

import { openUrl } from "../apps/browser/store";
import { I } from "../icons";
import { useOS } from "../store";
import type { LiftAction } from "./Lift";
import { t } from "@/lib/i18n";

const full = (href: string) => new URL(href, window.location.origin).href;

/** The phone's own share sheet, or the page itself where there is none. */
export async function shareLink(href: string, title: string) {
  if (!navigator.share) return openUrl(href, title);
  try {
    await navigator.share({ title, url: full(href) });
  } catch {
    // Put away without choosing anything.
  }
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    useOS.getState().notify({ app: "about", title: t("Copied", "Disalin"), body: text });
  } catch {
    // The browser doesn't allow it; nothing was copied, so nothing is said.
  }
}

async function copyLink(href: string) {
  try {
    await navigator.clipboard.writeText(full(href));
    useOS.getState().notify({ app: "browser", title: t("Link Copied", "Link Disalin"), body: full(href).replace(/^https?:\/\//, "") });
  } catch {
    // The browser doesn't allow it: open the page instead, where the address can be seen.
    openUrl(href);
  }
}

/** What can be done with anything that has a page of its own. */
export const linkActions = (href: string, title: string): LiftAction[] => [
  { label: t("Copy Link", "Salin Link"), icon: <I.copy size={18} />, run: () => void copyLink(href) },
  { label: t("Share…", "Bagikan…"), icon: <I.share size={18} />, run: () => void shareLink(href, title) },
];
