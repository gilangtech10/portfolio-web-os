import { getContributions } from "@/lib/github";

/** Contribution data for the desktop widget; cached in lib/github.ts. */
export async function GET() {
  return Response.json(await getContributions());
}
