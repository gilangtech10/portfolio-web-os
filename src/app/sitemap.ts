import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { articles } from "@/content/journal";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/work", "/journal", "/resume", "/research", "/certificates", "/about", "/contact"].map((p) => ({ url: `${base}${p}` }));
  return [
    ...pages,
    ...projects.map((p) => ({ url: `${base}/work/${p.slug}` })),
    ...articles.map((a) => ({ url: `${base}/journal/${a.slug}`, lastModified: a.date })),
  ];
}
