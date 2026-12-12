import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";

const shortcut = (name: string, url: string) => ({ name, url, icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] });

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${profile.osName} · ${profile.name}`,
    short_name: profile.osName,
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
    shortcuts: [shortcut("Projects", "/work"), shortcut("Résumé", "/resume"), shortcut("Contact", "/contact")],
    screenshots: [
      { src: "/icons/screenshot-desktop.jpg", sizes: "1440x900", type: "image/jpeg", form_factor: "wide", label: "The desktop" },
      { src: "/icons/screenshot-phone.jpg", sizes: "780x1688", type: "image/jpeg", form_factor: "narrow", label: "The phone home screen" },
    ],
  };
}
