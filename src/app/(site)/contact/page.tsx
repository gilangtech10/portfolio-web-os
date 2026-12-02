import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { Kicker } from "@/components/Rich";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "Contact",
  description: `Start a conversation with ${profile.name} about your product.`,
};

const helps = [
  { title: "Context", body: "What you're building, who it serves and what's already in place." },
  { title: "Decision", body: "The technical or product question you need a good answer to." },
  { title: "Timing", body: "What's urgent, what's flexible and what's still unknown." },
];

export default function ContactPage() {
  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <Kicker>Contact / Project inquiry</Kicker>
        <h1 className="mt-3 text-5xl font-bold tracking-tight">A useful conversation starts here.</h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">Tell me about the product, the decision you&apos;re facing and your timeline. A short note is enough.</p>
        <div className="mt-10 rounded-3xl border border-line bg-win-2/50 p-6">
          <ContactForm />
        </div>
      </div>
      <aside className="space-y-6 lg:pt-24">
        <div className="rounded-3xl border border-line p-6">
          <Kicker>Direct</Kicker>
          <a href={`mailto:${profile.email}`} className="mt-3 block text-xl font-semibold hover:underline">
            {profile.email} ↗
          </a>
          <p className="mt-2 text-sm text-muted">
            {profile.location} · {profile.timezoneLabel}. I reply within two working days.
          </p>
          <ul className="mt-5 space-y-2 text-sm">
            {profile.socials.map((s) => (
              <li key={s.label} className="flex justify-between border-t border-line pt-2">
                <span className="text-muted">{s.label}</span>
                <a href={s.url} target="_blank" rel="noreferrer" className="hover:underline">
                  {s.handle}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl border border-line p-6">
          <Kicker>What helps</Kicker>
          <ol className="mt-4 space-y-4">
            {helps.map((h, i) => (
              <li key={h.title} className="flex gap-4">
                <span className="font-mono text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <div className="font-semibold">{h.title}</div>
                  <div className="text-sm text-muted">{h.body}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </aside>
    </div>
  );
}
