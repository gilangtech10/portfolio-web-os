/**
 * The site's public address, without a trailing slash. Set NEXT_PUBLIC_SITE_URL for a custom domain;
 * on Vercel it is otherwise the project's production address.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/+$/, "");
