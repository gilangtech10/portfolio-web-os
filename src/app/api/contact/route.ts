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

/** What the field errors say in Indonesian. The schema keeps the English ones. */
const FIELDS_ID: Record<string, string> = {
  name: "Mohon tulis nama Anda",
  email: "Alamat email itu sepertinya tidak benar",
  message: "Tambahkan beberapa kata lagi (minimal 10 karakter)",
};

export async function POST(request: Request) {
  // The page sends the language it is shown in. Read per request: the server serves both at once.
  const id_ = request.headers.get("x-lang") === "id";
  const say = (en: string, id: string) => (id_ ? id : en);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) {
    return Response.json({ ok: false, error: say("Too many messages. Please try again in a few minutes.", "Terlalu banyak pesan. Silakan coba lagi beberapa menit lagi.") } satisfies ContactResult, { status: 429 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return Response.json({ ok: false, error: say("Invalid request body.", "Isi permintaan tidak valid.") } satisfies ContactResult, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(json);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fields[key] ??= (id_ && FIELDS_ID[key]) || issue.message;
    }
    // Honeypot hit: pretend everything is fine.
    if (fields.company) return Response.json({ ok: true, id: crypto.randomUUID(), delivered: false } satisfies ContactResult);
    return Response.json({ ok: false, error: say("Please check the highlighted fields.", "Mohon periksa kolom yang ditandai."), fields } satisfies ContactResult, { status: 422 });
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
    }).catch((e: unknown) => {
      console.error("[contact] Resend unreachable", e);
      return null;
    });
    delivered = res?.ok ?? false;
    if (!delivered) {
      if (res) console.error("[contact] Resend error", res.status, await res.text());
      return Response.json({ ok: false, error: say("The mail server didn't accept the message. Please email me directly.", "Server email tidak menerima pesan ini. Silakan email saya langsung.") } satisfies ContactResult, { status: 502 });
    }
  } else if (process.env.NODE_ENV === "production") {
    // Never tell a visitor their message was sent when there is nowhere to send it.
    console.error("[contact] RESEND_API_KEY is not set: message refused");
    return Response.json({ ok: false, error: say(`This form can't send email right now. Please write to ${profile.email} instead.`, `Formulir ini belum bisa mengirim email. Silakan tulis ke ${profile.email}.`) } satisfies ContactResult, { status: 503 });
  } else {
    console.info(`[contact] ${id} from ${name} <${email}>: ${subject || "(no subject)"}`);
  }

  return Response.json({ ok: true, id, delivered } satisfies ContactResult, { status: 201 });
}
