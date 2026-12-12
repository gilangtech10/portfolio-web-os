import { workerSource } from "@/pwa/worker";

/** The service worker. BUILD_VERSION is set in next.config.ts for every build. */
export function GET() {
  return new Response(workerSource(process.env.BUILD_VERSION ?? "dev"), {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate",
    },
  });
}
