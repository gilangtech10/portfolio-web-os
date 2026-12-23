import { github } from "@/content/activity";
import { openSource } from "@/content/opensource";

/*
 * GitHub's pages may not be shown inside another site. For my own profile and my public repositories the server
 * fetches the page and passes it on without scripts (api/github-page), so the Browser app can show it. Read-only, and
 * only those pages: this must never become a way to show any address through this site.
 */

const HOST = "https://github.com";
const ROUTE = "/api/github-page";
const repos = openSource.map((p) => p.repo);
const OWN = new RegExp(`^/${github.username}(?:/(?:${repos.join("|")})(?:/(?:blob|tree)/main(?:/[\\w.\\-/()\\[\\]%]*)?)?)?/?$`, "i");

/** The path on github.com when it is one of those pages, or null. Works for a path and for a full address. */
export function mirrorPath(address: string): string | null {
  if (address.length > 400 || !URL.canParse(address, HOST)) return null;
  const u = new URL(address, HOST);
  if (u.origin !== HOST || !OWN.test(u.pathname) || u.pathname.includes("..")) return null;
  const tab = u.searchParams.get("tab");
  return u.pathname + (tab === "repositories" ? "?tab=repositories" : "");
}

/** Where the Browser app gets the page from. */
export function mirrorUrl(address: string, dark: boolean): string | null {
  const path = mirrorPath(address);
  return path && `${ROUTE}?path=${encodeURIComponent(path)}${dark ? "&dark=1" : ""}`;
}

/** The address on GitHub of a page that the mirror shows. */
export function mirroredAddress(location: Location): string | null {
  if (location.pathname !== ROUTE) return null;
  const path = mirrorPath(new URLSearchParams(location.search).get("path") ?? "");
  return path && HOST + path;
}

/** What only works signed in or with scripts. Nobody should find a form to sign in to GitHub on this site. */
const HIDE = `header, .js-header-wrapper, .footer, [href*="/login"], [href*="/signup"], form, dialog, tool-tip, include-fragment, .flash, .js-notification-shelf,
  [class*="keleton"], [class*="sidebarSection"]:has([class*="keleton"]), .clearfix:has(> [data-show-dialog-id]), a[href*="report-abuse"], a[href*="report-content"], .user-following-container, [aria-label*="signed in"], .js-profile-editable-replace details, action-menu, .pagehead-actions, notification-indicator { display: none !important }
  .mirror-title { padding: 20px 32px 0; font-size: 20px } .mirror-title b { font-weight: 600 }
  html, body { min-height: 0 !important } a { cursor: pointer }`;

/** GitHub's page made ready to be shown here: no scripts, links to my own pages stay inside, all others leave. */
export function prepare(html: string, path: string, contributions: string, dark: boolean): string {
  // GitHub names the repository in the bar that is left out.
  const [owner, repo] = path.split("?")[0].split("/").filter(Boolean);
  const title = repo ? `<div class="mirror-title"><a href="/${owner}">${owner}</a> / <a href="/${owner}/${repo}"><b>${repo}</b></a></div>` : "";
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<meta\b[^>]*http-equiv[^>]*>/gi, "")
    .replace(/<include-fragment\b[^>]*tab=contributions[^>]*>[\s\S]*?<\/include-fragment>/i, () => contributions)
    .replace(/(<html\b[^>]*?)\sdata-color-mode="[^"]*"/i, `$1 data-color-mode="${dark ? "dark" : "light"}" data-mirror`)
    .replace(/<head\b[^>]*>/i, (head) => `${head}<base href="${HOST}/" target="_blank"><style>${HIDE}</style>`)
    .replace(/<main\b[^>]*>/i, (main) => main + title)
    .replace(/<a\b[^>]*>/gi, (tag) => {
      const href = tag.match(/\shref="([^"]*)"/i)?.[1].replace(/&amp;/g, "&");
      if (!href || href.startsWith("#")) return tag;
      const plain = tag.replace(/\starget="[^"]*"/i, "");
      const inside = mirrorUrl(href, dark);
      // Not a relative address: <base> points at GitHub.
      return inside ? plain.replace(/\shref="[^"]*"/i, () => ` href="__SITE__${inside.replace(/&/g, "&amp;")}" target="_self"`) : plain.replace(/^<a/i, '<a target="_blank" rel="noreferrer"');
    });
}
