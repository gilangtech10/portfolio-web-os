import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { articles } from "@/content/journal";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/work", "/journal", "/resume", "/research", "/certificates", "/about", "/contact"].map((p) => ({ url: `${siteUrl}${p}` }));
  return [
    ...pages,
    ...projects.map((p) => ({ url: `${siteUrl}/work/${p.slug}` })),
    ...articles.map((a) => ({ url: `${siteUrl}/journal/${a.slug}`, lastModified: a.date })),
  ];
}
