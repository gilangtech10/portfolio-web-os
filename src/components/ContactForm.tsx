"use client";

import { useState, type FormEvent } from "react";
import type { ContactInput, ContactResult } from "@/lib/contact";
import { I } from "@/os/icons";
import { profile } from "@/content/profile";

type Values = { name: string; email: string; subject: string; message: string };

export function ContactForm({
  initial,
  onChange,
  onSent,
  dense = false,
  submitLabel = "Send message",
}: {
  initial?: Partial<Values>;
  onChange?: (v: Values) => void;
  onSent?: (v: Values, id: string) => void;
  dense?: boolean;
  submitLabel?: string;
}) {
  const [values, setValues] = useState<Values>({ name: "", email: "", subject: "", message: "", ...initial });
  const [company, setCompany] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Partial<Record<keyof ContactInput, string>>>({});

  function set<K extends keyof Values>(k: K, v: string) {
    const next = { ...values, [k]: v };
    setValues(next);
    onChange?.(next);
    if (fields[k]) setFields({ ...fields, [k]: undefined });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setState("sending");
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, company }),
      });
      const data = (await res.json()) as ContactResult;
      if (!data.ok) {
        setState("error");
        setError(data.error);
        setFields(data.fields ?? {});
        return;
      }
      setState("sent");
      onSent?.(values, data.id);
    } catch {
      setState("error");
      setError("Network error — check your connection and try again.");
    }
  }

  if (state === "sent") {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
        <div className="grid size-14 place-items-center rounded-full bg-[#28c840] text-white">
          <I.check size={28} strokeWidth={2.6} />
        </div>
        <h3 className="text-xl font-bold text-fg">Message sent</h3>
        <p className="max-w-sm text-sm text-muted">Thanks, {values.name.split(" ")[0]}! I usually reply within two working days.</p>
        <button
          type="button"
          onClick={() => {
            setValues({ name: values.name, email: values.email, subject: "", message: "" });
            setState("idle");
          }}
          className="mt-2 rounded-lg border border-line-strong px-3 py-1.5 text-sm text-fg hover:bg-hover"
        >
          Write another
        </button>
      </div>
    );
  }

  const input =
    "w-full rounded-lg border bg-win px-3 py-2 text-[14px] text-fg outline-none transition placeholder:text-faint focus:border-accent focus:ring-3 focus:ring-accent/20";
  const label = "mb-1.5 block font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-muted";
  const err = (k: keyof ContactInput) =>
    fields[k] ? <span className="mt-1 block text-xs text-[#ff453a]">{fields[k]}</span> : null;

  return (
    <form onSubmit={submit} className={dense ? "space-y-3" : "space-y-4"} noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Your name</span>
          <input className={`${input} ${fields.name ? "border-[#ff453a]" : "border-line-strong"}`} value={values.name} onChange={(e) => set("name", e.target.value)} placeholder="Jane Doe" autoComplete="name" required />
          {err("name")}
        </label>
        <label className="block">
          <span className={label}>Email address</span>
          <input type="email" className={`${input} ${fields.email ? "border-[#ff453a]" : "border-line-strong"}`} value={values.email} onChange={(e) => set("email", e.target.value)} placeholder="jane@company.com" autoComplete="email" required />
          {err("email")}
        </label>
      </div>
      <label className="block">
        <span className={label}>Subject</span>
        <input className={`${input} border-line-strong`} value={values.subject} onChange={(e) => set("subject", e.target.value)} placeholder="Project inquiry" />
      </label>
      <label className="block">
        <span className={label}>The project, question and timing</span>
        <textarea
          className={`${input} min-h-36 resize-y leading-relaxed ${fields.message ? "border-[#ff453a]" : "border-line-strong"}`}
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          placeholder={`Hi ${profile.firstName},\n\nI'm reaching out about…`}
          required
        />
        {err("message")}
      </label>
      {/* Honeypot */}
      <input tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} name="company" className="hidden" aria-hidden />
      {error && <p className="rounded-lg bg-[#ff453a]/10 px-3 py-2 text-sm text-[#ff453a]">{error}</p>}
      <div className="flex items-center justify-between gap-3 pt-1">
        <p className="text-xs text-muted">Sent securely through this site&apos;s API.</p>
        <button
          type="submit"
          disabled={state === "sending"}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink shadow-sm transition hover:opacity-90 disabled:opacity-60"
        >
          <I.send size={15} />
          {state === "sending" ? "Sending…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
