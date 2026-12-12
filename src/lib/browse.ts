/** What the server found out about a page the Browser app wants to show. */
export interface SiteCheck {
  /**
   * ok: can be framed · pdf: can be framed, but not in a sandbox · blocked: the site forbids framing ·
   * unreachable: no such site · unknown: couldn't tell, so just try.
   */
  status: "ok" | "pdf" | "blocked" | "unreachable" | "unknown";
  title?: string;
  description?: string;
  image?: string;
}
