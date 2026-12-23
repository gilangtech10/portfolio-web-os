"use client";

import type { ReactNode } from "react";
import { ContactForm } from "@/components/ContactForm";
import { profile } from "@/content/profile";
import { t } from "@/lib/i18n";
import { I } from "@/os/icons";
import { PAGE, PageHead, useSitePage } from "./page";

function Way({ icon, color, label, value, href }: { icon: ReactNode; color: string; label: string; value: string; href: string }) {
  const away = href.startsWith("http");
  return (
    <a href={href} target={away ? "_blank" : undefined} rel={away ? "noreferrer" : undefined} className="group flex items-center gap-4 rounded-[22px] bg-win-2 p-4 transition outline-none hover:bg-black/[.06] focus-visible:ring-2 focus-visible:ring-accent dark:bg-[#1c1c1e] dark:hover:bg-white/[.1]">
      <span className="grid size-11 shrink-0 place-items-center rounded-[13px] text-white" style={{ background: color }}>
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] text-muted">{label}</span>
        <span className="block truncate text-[15.5px] font-semibold">{value}</span>
      </span>
      <I.chevronRight size={16} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
    </a>
  );
}

export function ContactView() {
  useSitePage(() => t("Contact", "Kontak"));
  const social = (label: string) => profile.socials.find((s) => s.label === label)!;
  return (
    <div className={PAGE}>
      <PageHead title={t("Contact", "Kontak")}>
        {t("I am open to full-time roles and freelance projects. Please describe the position or project and your expected timeline.", "Saya terbuka untuk pekerjaan penuh waktu dan proyek freelance. Silakan jelaskan posisi atau proyek beserta target waktunya.")}
      </PageHead>

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_1.35fr] lg:gap-8">
        <div className="space-y-3 max-lg:order-2">
          <Way icon={<I.mail size={21} />} color="#0a84ff" label="Email" value={profile.email} href={`mailto:${profile.email}`} />
          <Way icon={<span className="text-[18px] font-bold">in</span>} color="#0a66c2" label="LinkedIn" value={social("LinkedIn").handle} href={social("LinkedIn").url} />
          <Way icon={<I.github size={21} />} color="#24292f" label="GitHub" value={social("GitHub").handle} href={social("GitHub").url} />
          <dl className="divide-y divide-line rounded-[22px] bg-win-2 px-5 text-[14.5px] dark:bg-[#1c1c1e]">
            {[
              [t("Status", "Status"), profile.availability],
              [t("Location", "Lokasi"), `${profile.location} (${profile.timezoneLabel})`],
              [t("Response time", "Waktu balasan"), t("Within two working days", "Dalam dua hari kerja")],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 py-3.5">
                <dt className="shrink-0 text-muted">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <section aria-label={t("Send a message", "Kirim pesan")} className="rounded-[28px] border border-line bg-win p-5 shadow-[0_12px_44px_rgba(0,0,0,.07)] sm:p-8 dark:bg-[#1c1c1e]">
          <h2 className="mb-5 text-[21px] font-bold tracking-tight">{t("Send a message", "Kirim pesan")}</h2>
          <ContactForm />
        </section>
      </div>
    </div>
  );
}
