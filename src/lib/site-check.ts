import { lookup as dnsLookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";
import type { SiteCheck } from "./browse";

/**
 * Looks at a page before the Browser app frames it: can it be framed at all, and what is it
 * called? Only headers and the <head> are read and only the facts in SiteCheck leave the server,
 * so this is not a proxy. Requests never reach private addresses: every address is checked
 * at the moment of connecting (redirects included), which also covers DNS rebinding.
 */

const TIMEOUT_MS = 6000;
const MAX_REDIRECTS = 5;
const MAX_HTML = 384 * 1024;

const blocked = new BlockList();
for (const [net, bits] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 3],
] as const)
  blocked.addSubnet(net, bits, "ipv4");
for (const [net, bits] of [
  ["2001::", 23],
  ["2001:db8::", 32],
  ["2002::", 16],
] as const)
  blocked.addSubnet(net, bits, "ipv6");

const globalV6 = new BlockList();
globalV6.addSubnet("2000::", 3, "ipv6");

export function isPublicAddress(ip: string) {
  const v = isIP(ip);
  if (v === 4) return !blocked.check(ip, "ipv4");
  if (v === 6) return globalV6.check(ip, "ipv6") && !blocked.check(ip, "ipv6");
  return false;
}

class Refused extends Error {}

/** DNS that only ever answers with public addresses. */
const publicLookup: LookupFunction = (host, options, cb) => {
  dnsLookup(host, { ...options, all: true }, (err, found) => {
    if (err) return cb(err, "", 4);
    const list = found.filter((a) => isPublicAddress(a.address));
    if (!list.length) return cb(new Refused("not a public address"), "", 4);
    if (options.all) cb(null, list);
    else cb(null, list[0].address, list[0].family);
  });
};

function assertAllowed(url: URL) {
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Refused("protocol");
  if (url.port || url.username || url.password) throw new Refused("port or credentials");
  // Literal addresses skip the DNS lookup, so check them here.
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) && !isPublicAddress(host)) throw new Refused("not a public address");
}

interface Page {
  url: URL;
  headers: http.IncomingHttpHeaders;
  html: string;
}

function request(url: URL, signal: AbortSignal): Promise<Page> {
  return new Promise((resolve, reject) => {
    const req = (url.protocol === "https:" ? https : http).get(
      url,
      {
        signal,
        agent: false,
        lookup: publicLookup,
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; PortfolioBrowser/1.0; link preview)",
          Accept: "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.5",
          "Accept-Language": "en",
          "Accept-Encoding": "identity",
        },
      },
      (res) => {
        const done = (html = "") => {
          res.destroy();
          resolve({ url, headers: res.headers, html });
        };
        const status = res.statusCode ?? 0;
        const readable = /html/i.test(res.headers["content-type"] ?? "") && !res.headers["content-encoding"];
        if ((status >= 300 && status < 400) || !readable) return done();
        const chunks: Buffer[] = [];
        let size = 0;
        const text = () => Buffer.concat(chunks).toString("utf8");
        res.on("data", (c: Buffer) => {
          chunks.push(c);
          size += c.length;
          if (size > MAX_HTML || c.includes("</head>")) done(text());
        });
        res.on("end", () => done(text()));
        // The headers are in, which is what matters most: keep them if the body breaks off.
        res.on("error", () => done(text()));
      },
    );
    req.on("error", reject);
  });
}

/** frame-ancestors source list → does it let `origin` frame the page? */
function ancestorsAllow(sources: string[], origin: URL) {
  return sources.some((raw) => {
    const s = raw.toLowerCase();
    if (s === "*") return true;
    if (s === "https:" || s === "http:") return s === origin.protocol;
    const m = s.match(/^(?:(https?):\/\/)?(\*\.)?([^/:]+)(?::(\d+|\*))?/);
    if (!m || s.startsWith("'")) return false;
    const [, scheme, wildcard, host, port] = m;
    if (scheme && `${scheme}:` !== origin.protocol) return false;
    if (port && port !== "*" && port !== origin.port) return false;
    if (host === "*") return true;
    return wildcard ? origin.hostname.endsWith(`.${host}`) : origin.hostname === host;
  });
}

export function canFrame(headers: http.IncomingHttpHeaders, origin: URL) {
  const policies = [headers["content-security-policy"] ?? []].flat().join(",").split(",");
  const lists = policies
    .flatMap((p) => p.split(";"))
    .map((d) => d.trim().split(/\s+/))
    .filter(([name]) => name?.toLowerCase() === "frame-ancestors")
    .map(([, ...sources]) => sources);
  // With frame-ancestors present, browsers ignore X-Frame-Options.
  if (lists.length) return lists.every((l) => ancestorsAllow(l, origin));
  const xfo = [headers["x-frame-options"] ?? []].flat().join(",").toLowerCase();
  return !/deny|sameorigin/.test(xfo);
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "-", hellip: "…", middot: "·" };

function decode(s: string) {
  return s
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, dec, hex, name) => {
      if (name) return entities[name.toLowerCase()] ?? all;
      const code = dec ? Number(dec) : parseInt(hex, 16);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(/\s+/g, " ")
    .trim();
}

function readHead(html: string) {
  const meta = new Map<string, string>();
  for (const [tag] of html.matchAll(/<meta\s[^>]*>/gi)) {
    const attr = (n: string) => {
      const m = tag.match(new RegExp(`\\s${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
      return m?.[1] ?? m?.[2] ?? m?.[3];
    };
    const key = (attr("property") ?? attr("name"))?.toLowerCase();
    const value = attr("content");
    if (key && value && !meta.has(key)) meta.set(key, decode(value));
  }
  const title = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1];
  return {
    title: (title && decode(title)) || meta.get("og:title"),
    description: meta.get("og:description") ?? meta.get("description"),
    image: meta.get("og:image") ?? meta.get("twitter:image"),
  };
}

function imageUrl(src: string | undefined, base: URL) {
  if (!src) return undefined;
  try {
    const u = new URL(src, base);
    return u.protocol === "https:" ? u.href : undefined;
  } catch {
    return undefined;
  }
}

/** `origin` is where the portfolio itself runs: some sites name who may frame them. */
export async function checkSite(target: URL, origin: URL): Promise<SiteCheck> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    let url = target;
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      assertAllowed(url);
      const page = await request(url, signal);
      const next = page.headers.location;
      if (next) {
        url = new URL(next, url);
        continue;
      }
      const head = readHead(page.html);
      return {
        status: !canFrame(page.headers, origin) ? "blocked" : /application\/pdf/i.test(page.headers["content-type"] ?? "") ? "pdf" : "ok",
        title: head.title?.slice(0, 160),
        description: head.description?.slice(0, 320),
        image: imageUrl(head.image, page.url),
      };
    }
    return { status: "unreachable" };
  } catch (err) {
    // Slow or fussy with servers is not the same as missing: let the visitor's own browser try.
    const code = (err as NodeJS.ErrnoException).code ?? "";
    const missing = err instanceof Refused || ["ENOTFOUND", "EAI_AGAIN", "ECONNREFUSED", "EHOSTUNREACH"].includes(code) || err instanceof TypeError;
    return { status: missing ? "unreachable" : "unknown" };
  }
}
