import { launcherApps, type AppId } from "../meta";
import { t } from "@/lib/i18n";

/** What the apps are for: the boxes in the App Library, and what a new folder is called. Every app is in exactly one. */
export const GROUPS: { id: string; readonly name: string; apps: AppId[] }[] = [
  { id: "work", get name() { return t("Work", "Kerja"); }, apps: ["projects", "store", "crypto", "photos", "journal", "resume"] },
  { id: "credentials", get name() { return t("Credentials", "Kredensial"); }, apps: ["research", "certificates"] },
  { id: "contact", get name() { return t("Get in touch", "Kontak"); }, apps: ["mail", "messages", "about", "calendar"] },
  { id: "utilities", get name() { return t("Utilities", "Utilitas"); }, apps: ["browser", "calculator", "clock", "weather", "maps", "settings"] },
  { id: "creativity", get name() { return t("Creativity", "Kreativitas"); }, apps: ["notes", "sketch", "reminders", "music", "terminal"] },
];

// Anything added to the launcher later still shows up somewhere.
const grouped = new Set(GROUPS.flatMap((g) => g.apps));
const rest = launcherApps.filter((a) => !grouped.has(a));
if (rest.length) GROUPS[3].apps.push(...rest);
