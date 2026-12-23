"use client";

import type { ContactInput } from "@/lib/contact";
import { useContactForm, type ContactValues } from "./useContactForm";
import { I } from "@/os/icons";
import { profile } from "@/content/profile";
import { t } from "@/lib/i18n";

export function ContactForm({
  initial,
  onChange,
  onSent,
  dense = false,
  submitLabel,
}: {
  initial?: Partial<ContactValues>;
  onChange?: (v: ContactValues) => void;
  onSent?: (v: ContactValues, id: string) => void;
  dense?: boolean;
  submitLabel?: string;
}) {
  const { values, set, company, setCompany, state, error, fields, send, again } = useContactForm({ initial, onChange, onSent });

  if (state === "sent") {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
        <div className="grid size-14 place-items-center rounded-full bg-[#28c840] text-white">
          <I.check size={28} strokeWidth={2.6} />
        </div>
        <h3 className="text-xl font-bold text-fg">{t("Message sent", "Pesan terkirim")}</h3>
        <p className="max-w-sm text-sm text-muted">
          {t(`Thank you, ${values.name.split(" ")[0]}. I usually reply within two working days.`, `Terima kasih, ${values.name.split(" ")[0]}. Saya biasanya membalas dalam dua hari kerja.`)}
        </p>
        <button
          type="button"
          onClick={again}
          className="mt-2 rounded-full border border-line-strong px-3 py-1.5 text-sm text-fg hover:bg-hover"
        >
          {t("Send another message", "Kirim pesan lain")}
        </button>
      </div>
    );
  }

  const input =
    "w-full rounded-xl border bg-win-2/60 px-3.5 py-2.5 text-[15px] text-fg outline-none transition placeholder:text-faint focus:border-accent focus:bg-win focus:ring-3 focus:ring-accent/20 dark:bg-white/[.05]";
  const label = "mb-1.5 block text-[13px] font-medium text-fg/75";
  const err = (k: keyof ContactInput) =>
    fields[k] ? <span className="mt-1 block text-xs text-[#ff453a]">{fields[k]}</span> : null;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
      className={dense ? "space-y-3" : "space-y-4"} noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className={label}>{t("Your name", "Nama Anda")}</span>
          <input className={`${input} ${fields.name ? "border-[#ff453a]" : "border-line-strong"}`} value={values.name} onChange={(e) => set("name", e.target.value)} placeholder={t("Jane Doe", "Budi Santoso")} autoComplete="name" required />
          {err("name")}
        </label>
        <label className="block">
          <span className={label}>{t("Email address", "Alamat email")}</span>
          <input type="email" className={`${input} ${fields.email ? "border-[#ff453a]" : "border-line-strong"}`} value={values.email} onChange={(e) => set("email", e.target.value)} placeholder={t("jane@company.com", "budi@perusahaan.com")} autoComplete="email" required />
          {err("email")}
        </label>
      </div>
      <label className="block">
        <span className={label}>{t("Subject", "Subjek")}</span>
        <input className={`${input} border-line-strong`} value={values.subject} onChange={(e) => set("subject", e.target.value)} placeholder={t("Project inquiry", "Pertanyaan tentang proyek")} />
      </label>
      <label className="block">
        <span className={label}>{t("Message", "Pesan")}</span>
        <textarea
          className={`${input} min-h-36 resize-y leading-relaxed ${fields.message ? "border-[#ff453a]" : "border-line-strong"}`}
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          placeholder={t(`Hello ${profile.firstName},\n\nI would like to discuss…`, `Halo ${profile.firstName},\n\nSaya ingin berdiskusi tentang…`)}
          required
        />
        {err("message")}
      </label>
      {/* Honeypot */}
      <input tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} name="company" className="hidden" aria-hidden />
      {error && <p className="rounded-lg bg-[#ff453a]/10 px-3 py-2 text-sm text-[#ff453a]">{error}</p>}
      <div className="flex items-center justify-between gap-3 pt-1">
        <p className="text-xs text-muted">{t("Your message is sent directly to my email.", "Pesan Anda dikirim langsung ke email saya.")}</p>
        <button
          type="submit"
          disabled={state === "sending"}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink shadow-sm transition hover:opacity-90 disabled:opacity-60"
        >
          <I.send size={15} />
          {state === "sending" ? t("Sending…", "Mengirim…") : (submitLabel ?? t("Send message", "Kirim pesan"))}
        </button>
      </div>
    </form>
  );
}
