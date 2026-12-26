import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";

/** Press and hold the icon: straight to an app (see openAsked in os/OS.tsx). */
const shortcut = (name: string, app: string, icon = app) => ({ name, url: `/?app=${app}`, icons: [{ src: `/icons/app-${icon}.png`, sizes: "192x192", type: "image/png" }] });
const wide = (file: string, label: string) => ({ src: `/icons/${file}.jpg`, sizes: "1440x900", type: "image/jpeg", form_factor: "wide" as const, label });
const narrow = (file: string, label: string) => ({ src: `/icons/${file}.jpg`, sizes: "780x1688", type: "image/jpeg", form_factor: "narrow" as const, label });

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${profile.osName} · ${profile.name}`,
    short_name: profile.osShortName,
    description: profile.headline,
    lang: "en",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#1b1d21",
    categories: ["portfolio", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [shortcut("Projects", "projects"), shortcut("Messages", "messages"), shortcut("Resume", "resume"), shortcut("Contact", "compose", "mail")],
    screenshots: [
      wide("screenshot-desktop", "The desktop"),
      wide("screenshot-desktop-store", "Projects in the App Store"),
      narrow("screenshot-phone", "The home screen"),
      narrow("screenshot-phone-store", "Projects in the App Store"),
      narrow("screenshot-phone-messages", "Answers to common questions in Messages"),
    ],
  };
}
