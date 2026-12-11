import { ContactSchema, type ContactResult } from "@/lib/contact";
import { profile } from "@/content/profile";

// Naive in-memory rate limit (per server instance). Swap for Redis/Upstash in production.
const hits = new Map<string, { count: number; reset: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function limited(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.reset < now) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) {
    return Response.json({ ok: false, error: "Too many messages. Please try again in a few minutes." } satisfies ContactResult, { status: 429 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request body." } satisfies ContactResult, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(json);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fields[key] ??= issue.message;
    }
    // Honeypot hit: pretend everything is fine.
    if (fields.company) return Response.json({ ok: true, id: crypto.randomUUID(), delivered: false } satisfies ContactResult);
    return Response.json({ ok: false, error: "Please check the highlighted fields.", fields } satisfies ContactResult, { status: 422 });
  }

  const { name, email, subject, message } = parsed.data;
  const id = crypto.randomUUID();
  let delivered = false;

  // Optional delivery through Resend when credentials are configured.
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL ?? profile.email;
  if (apiKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>",
        to: [to],
        reply_to: email,
        subject: subject ? `[Portfolio] ${subject}` : `[Portfolio] New message from ${name}`,
        text: `${message}\n\nFrom: ${name} <${email}>`,
      }),
    });
    delivered = res.ok;
    if (!res.ok) {
      console.error("[contact] Resend error", res.status, await res.text());
      return Response.json({ ok: false, error: "The mail server didn't accept the message. Please email me directly." } satisfies ContactResult, { status: 502 });
    }
  } else {
    console.info(`[contact] ${id} from ${name} <${email}>: ${subject || "(no subject)"}`);
  }

  return Response.json({ ok: true, id, delivered } satisfies ContactResult, { status: 201 });
}
