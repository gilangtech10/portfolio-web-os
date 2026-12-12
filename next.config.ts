import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Names the service worker's cache (src/pwa/worker.ts), so every deploy starts a new one.
  env: { BUILD_VERSION: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) ?? Date.now().toString(36) },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
