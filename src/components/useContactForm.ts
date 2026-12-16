"use client";

import { useState } from "react";
import type { ContactInput, ContactResult } from "@/lib/contact";
import { t, getLang } from "@/lib/i18n";

export type ContactValues = { name: string; email: string; subject: string; message: string };

/** What was typed, what is wrong with it, and sending it. Shared by the form on the site and the phone's Mail. */
export function useContactForm({ initial, onChange, onSent }: { initial?: Partial<ContactValues>; onChange?: (v: ContactValues) => void; onSent?: (v: ContactValues, id: string) => void }) {
  const [values, setValues] = useState<ContactValues>({ name: "", email: "", subject: "", message: "", ...initial });
  /** Honeypot: real people never fill this in. */
  const [company, setCompany] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Partial<Record<keyof ContactInput, string>>>({});

  function set(k: keyof ContactValues, v: string) {
    const next = { ...values, [k]: v };
    setValues(next);
    onChange?.(next);
    if (fields[k]) setFields({ ...fields, [k]: undefined });
  }

  async function send() {
    setState("sending");
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Lang": getLang() },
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
      setError(t("Network error. Check your connection and try again.", "Koneksi bermasalah. Periksa internet Anda, lalu coba lagi."));
    }
  }

  function again() {
    setValues({ name: values.name, email: values.email, subject: "", message: "" });
    setState("idle");
  }

  return { values, set, company, setCompany, state, error, fields, send, again };
}
