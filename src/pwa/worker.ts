import { credentials } from "@/content/certificates";
import { articles } from "@/content/journal";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

/** Pages kept for offline use from the first visit. */
const PAGES = ["/", "/work", "/about", "/resume", "/journal", "/research", "/certificates", "/contact", ...projects.map((p) => `/work/${p.slug}`), ...articles.map((a) => `/journal/${a.slug}`)];
const FILES = ["/offline.html", profile.photo, "/icons/icon-192.png"].filter(Boolean);
/** Nice to have: saved last, and not at all for visitors who asked to save data. */
const PICTURES = credentials.map((c) => c.image);

/**
 * The service worker, as source text: served by app/sw.js/route.ts with the build's version in
 * it, so every deploy gets a fresh cache and the old one is deleted.
 *
 * - Pages: always from the network; the copy is only for when there is none. Never stale online.
 * - /_next/static: from the cache, as their names change whenever their content does.
 * - Pictures: from the cache, refreshed in the background.
 * - Everything else (the APIs, other sites, navigation data) is left alone.
 *
 * There is no skipWaiting: a new version takes over once the open tabs are gone, so a page never
 * loses the files it was built with.
 */
export const workerSource = (version: string) => `
const CACHE = ${JSON.stringify(`gilangos-${version}`)};
const PAGES = ${JSON.stringify(PAGES)};
const FILES = ${JSON.stringify(FILES)};
const PICTURES = ${JSON.stringify(PICTURES)};

const keep = async (request, response) => {
  if (response.ok && response.type === "basic") {
    const cache = await caches.open(CACHE);
    await cache.put(request, response);
  }
};

/**
 * Save a script or style, with what they can load later: the chunks of apps, and the wallpapers.
 * Vercel keeps them all one folder deeper than next start does, in static/immutable.
 */
async function saveFile(cache, path, seen) {
  if (seen.has(path)) return;
  seen.add(path);
  let response = await cache.match(path);
  if (!response) {
    response = await fetch(path);
    if (!response.ok) return;
    await cache.put(path, response.clone());
  }
  if (path.endsWith(".css")) {
    if (self.navigator.connection?.saveData) return;
    const pictures = (await response.text()).match(/[^("']+\\.avif/g) ?? [];
    await Promise.allSettled(pictures.map((p) => saveFile(cache, new URL(p, new URL(path, self.location.origin)).pathname, seen)));
    return;
  }
  if (!path.endsWith(".js")) return;
  const chunks = (await response.text()).match(/static\\/(?:immutable\\/)?chunks\\/[\\w.~-]+\\.(?:js|css)/g) ?? [];
  await Promise.allSettled(chunks.map((c) => saveFile(cache, "/_next/" + c, seen)));
}

async function savePage(cache, path, seen) {
  const response = await fetch(path, { cache: "no-cache" });
  if (!response.ok) return;
  const html = await response.clone().text();
  await cache.put(path, response);
  const files = html.match(/\\/_next\\/static\\/[^"'\\\\ )?]+/g) ?? [];
  await Promise.allSettled(files.map((f) => saveFile(cache, f, seen)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(FILES);
      const seen = new Set();
      await savePage(cache, "/", seen);
      // One at a time, to stay out of the way of the page that is loading.
      for (const path of PAGES.slice(1)) await savePage(cache, path, seen).catch(() => {});
      if (!self.navigator.connection?.saveData) for (const path of PICTURES) await cache.add(path).catch(() => {});
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key.startsWith("gilangos-") && key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || request.headers.has("range")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          event.waitUntil(keep(url.pathname, response.clone()));
          return response;
        } catch {
          const cache = await caches.open(CACHE);
          return (await cache.match(url.pathname)) ?? (await cache.match("/offline.html")) ?? Response.error();
        }
      })(),
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        event.waitUntil(keep(request, response.clone()));
        return response;
      })(),
    );
    return;
  }

  if (/\\.(?:png|jpe?g|webp|svg|ico)$/.test(url.pathname)) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        const fresh = fetch(request).then((response) => {
          event.waitUntil(keep(request, response.clone()));
          return response;
        });
        if (!cached) return fresh;
        event.waitUntil(fresh.catch(() => {}));
        return cached;
      })(),
    );
  }
});
`;
