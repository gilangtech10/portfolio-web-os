import { cacheLife } from "next/cache";
import { github } from "@/content/activity";
import { mirrorPath, prepare } from "@/lib/github-mirror";

const agent = { "User-Agent": "portfolio-github-page", "Accept-Language": "en" };

async function read(url: string) {
  // No redirects: they could lead to a page that is not mine.
  const res = await fetch(url, { headers: agent, redirect: "error", signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  return res.text();
}

/** Failures throw, so they are not kept. */
async function page(path: string, dark: boolean) {
  "use cache";
  cacheLife("hours");
  const profile = path.split("/").filter(Boolean).length === 1 && !path.includes("?");
  const [html, contributions] = await Promise.all([read(`https://github.com${path}`), profile ? read(`https://github.com/users/${github.username}/contributions`).catch(() => "") : ""]);
  return prepare(html, path, contributions, dark);
}

/** Nothing on the page may run or send anything, whatever GitHub puts in it. Only this site may show it. */
const POLICY = [
  "default-src 'none'",
  "style-src https://github.githubassets.com 'unsafe-inline'",
  "font-src https://github.githubassets.com",
  "img-src https: data:",
  "media-src https:",
  "form-action 'none'",
  "frame-ancestors 'self'",
  "sandbox allow-same-origin allow-popups allow-popups-to-escape-sandbox",
].join("; ");

/** My GitHub profile and public repositories, for the Browser app. See lib/github-mirror.ts. */
export async function GET(request: Request) {
  const self = new URL(request.url);
  const path = mirrorPath(self.searchParams.get("path") ?? "");
  if (!path) return new Response("Not available.", { status: 404 });

  // Opened by itself instead of inside the Browser app: the real page is the right place.
  if (request.headers.get("sec-fetch-dest") === "document") return Response.redirect(`https://github.com${path}`, 302);

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? self.host;
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0] ?? self.protocol.replace(":", "");
  if (!/^[\w.:-]+$/.test(host) || !/^https?$/.test(proto)) return new Response("Bad request.", { status: 400 });
  try {
    const html = await page(path, self.searchParams.has("dark"));
    return new Response(html.replaceAll("__SITE__", `${proto}://${host}`), {
      headers: { "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": POLICY, "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=600" },
    });
  } catch {
    return new Response("GitHub is not available right now.", { status: 502, headers: { "Content-Security-Policy": POLICY } });
  }
}
