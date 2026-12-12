import type { SiteCheck } from "@/lib/browse";
import { checkSite } from "@/lib/site-check";

// Naive in-memory rate limit (per server instance), like api/contact.
const hits = new Map<string, { count: number; reset: number }>();
const WINDOW_MS = 60 * 1000;
const MAX_PER_WINDOW = 40;

function limited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  const entry = hits.get(ip);
  if (!entry || entry.reset < now) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

/** Used by the Browser app: may `url` be shown in a frame, and what is it called? */
export async function GET(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return Response.json({ error: "Not for other sites." }, { status: 403 });

  const self = new URL(request.url);
  const input = self.searchParams.get("url") ?? "";
  if (input.length > 2048 || !URL.canParse(input)) return Response.json({ error: "Invalid url." }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return Response.json({ error: "Too many requests." }, { status: 429 });

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? self.host;
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0] ?? self.protocol.replace(":", "");
  const origin = URL.canParse(`${proto}://${host}`) ? new URL(`${proto}://${host}`) : self;

  const result: SiteCheck = await checkSite(new URL(input), origin);
  return Response.json(result, { headers: { "Cache-Control": "private, max-age=600" } });
}
