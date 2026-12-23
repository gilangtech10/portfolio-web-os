"use client";

import { useEffect, useState } from "react";
import {
  credentials,
  credentialKinds,
  formatMonth,
  recognition,
} from "@/content/certificates";
import { I } from "@/os/icons";
import { Kicker } from "./Rich";
import { t } from "@/lib/i18n";
import type { CredentialKind } from "@/content/certificates";

const groupLabel = (kind: CredentialKind) =>
  ({ Certification: t("Certification", "Sertifikasi"), Test: t("Tests", "Tes"), Course: t("Courses", "Kursus"), Seminar: "Seminar" })[kind];

/** Certificates as a gallery with a viewer. `contained` keeps the viewer inside a desktop window. */
export function CertificatesContent({
  contained = false,
}: {
  contained?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      else if (e.key === "ArrowRight")
        setOpen((i) => (i === null ? i : (i + 1) % credentials.length));
      else if (e.key === "ArrowLeft")
        setOpen((i) =>
          i === null ? i : (i - 1 + credentials.length) % credentials.length,
        );
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [open]);

  const c = open === null ? null : credentials[open];

  return (
    <div className={contained ? "relative h-full" : "relative"}>
      <div className={contained ? "os-scroll h-full" : undefined}>
        <div className="mx-auto w-full max-w-4xl px-6 py-10 page-top">
          <Kicker className="page-label">{t("Certificates", "Sertifikat")}</Kicker>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-fg md:text-5xl">
            {t("Certificates & courses", "Sertifikat & kursus")}
          </h1>
          <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-muted">
            {t(
              "Professional certification, English test result and completed courses. Dicoding certificates include a link to the issuer's verification page.",
              "Sertifikasi profesi, hasil tes bahasa Inggris, dan kursus yang telah diselesaikan. Sertifikat Dicoding dilengkapi tautan ke halaman verifikasi penerbit.",
            )}
          </p>

          {credentialKinds.map((kind) => {
            const items = credentials.filter((x) => x.kind === kind);
            if (!items.length) return null;
            return (
              <section key={kind} className="mt-10">
                <Kicker>{groupLabel(kind)}</Kicker>
                <div
                  className={`mt-4 grid gap-4 ${kind === "Certification" ? "sm:grid-cols-[minmax(0,260px)_1fr]" : "grid-cols-2 md:grid-cols-3"}`}
                >
                  {items.map((x) => {
                    const i = credentials.indexOf(x);
                    return (
                      <button
                        key={x.id}
                        onClick={() => setOpen(i)}
                        className="group text-left"
                      >
                        <span className="block overflow-hidden rounded-xl border border-line bg-white">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={x.image}
                            alt={`${x.title} certificate`}
                            loading="lazy"
                            className="block w-full transition duration-300 group-hover:scale-[1.03]"
                          />
                        </span>
                        <span className="mt-2 block text-[13.5px] font-semibold leading-snug text-fg">
                          {x.title}
                        </span>
                        <span className="block text-[12px] text-muted">
                          {x.issuer} · {formatMonth(x.date)}
                          {x.validUntil && ` · ${t("valid until", "berlaku sampai")} ${formatMonth(x.validUntil)}`}
                        </span>
                      </button>
                    );
                  })}
                  {kind === "Certification" && items[0]?.note && (
                    <p className="self-center text-[14px] leading-relaxed text-fg/80">
                      {items[0].note}
                    </p>
                  )}
                </div>
              </section>
            );
          })}

          <section className="mt-12 rounded-2xl border border-line p-5">
            <Kicker>{t("Recognition & activities", "Penghargaan & kegiatan")}</Kicker>
            <ul className="mt-3 space-y-3 text-sm">
              {recognition.map((r) => (
                <li key={r.title}>
                  <div className="font-medium text-fg">{r.title}</div>
                  <div className="text-xs text-muted">
                    {r.org} · {r.year}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {c && (
        <div
          className={`${contained ? "absolute" : "fixed"} inset-0 z-50 flex flex-col bg-black/90 text-white backdrop-blur-sm`}
          role="dialog"
          aria-label={t(`${c.title} certificate`, `Sertifikat ${c.title}`)}
          onClick={() => setOpen(null)}
        >
          <div
            className="flex shrink-0 items-center justify-between px-4 py-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setOpen(null)}
              className="flex items-center gap-1 text-[14px] text-[#0a84ff]"
            >
              <I.chevronLeft size={18} /> Certificates
            </button>
            <span className="text-[12.5px] text-white/60 tabular-nums">
              {open! + 1} {t("of", "dari")} {credentials.length}
            </span>
          </div>
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-12"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={c.image}
              alt={`${c.title} certificate`}
              className="max-h-full max-w-full rounded-md object-contain shadow-2xl"
            />
            <button
              onClick={() =>
                setOpen((open! - 1 + credentials.length) % credentials.length)
              }
              aria-label={t("Previous certificate", "Sertifikat sebelumnya")}
              className="absolute left-2 rounded-full bg-white/10 p-2 hover:bg-white/20"
            >
              <I.chevronLeft size={20} />
            </button>
            <button
              onClick={() => setOpen((open! + 1) % credentials.length)}
              aria-label={t("Next certificate", "Sertifikat berikutnya")}
              className="absolute right-2 rounded-full bg-white/10 p-2 hover:bg-white/20"
            >
              <I.chevronRight size={20} />
            </button>
          </div>
          <div
            className="shrink-0 px-5 pt-3 pb-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-[16px] font-semibold">{c.title}</div>
            <div className="text-[13px] text-white/65">
              {c.issuer} · {formatMonth(c.date)}
              {c.validUntil && ` · valid until ${formatMonth(c.validUntil)}`}
            </div>
            {c.note && (
              <p className="mt-1 max-w-2xl text-[13px] text-white/80">
                {c.note}
              </p>
            )}
            {c.credentialId && (
              <p className="mt-1 font-mono text-[11.5px] text-white/50">
                ID {c.credentialId}
              </p>
            )}
            {c.verifyUrl && (
              <a
                href={c.verifyUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-1.5 text-[13px] font-medium hover:bg-white/20"
              >
                {t("Verify on", "Verifikasi di")} {new URL(c.verifyUrl).hostname.replace("www.", "")}{" "}
                <I.arrowUpRight size={14} />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
