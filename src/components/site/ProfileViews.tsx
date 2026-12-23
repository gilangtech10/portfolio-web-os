"use client";

import Link from "next/link";
import { AboutContent } from "@/components/AboutContent";
import { CertificatesContent } from "@/components/CertificatesContent";
import { ResearchContent } from "@/components/ResearchContent";
import { ResumeContent } from "@/components/ResumeContent";
import { profile } from "@/content/profile";
import { t } from "@/lib/i18n";
import { useSitePage } from "./page";

const primary = "no-print rounded-full bg-accent px-4 py-2 text-[13.5px] font-semibold text-accent-ink transition hover:opacity-90";
const quiet = "no-print rounded-full border border-line-strong px-4 py-2 text-[13.5px] font-medium text-fg transition hover:bg-hover";

export function AboutPageView() {
  useSitePage(() => t("About", "Tentang"));
  return (
    <div className="py-8">
      <AboutContent
        actions={
          <>
            <Link href="/contact" className={primary}>
              {t("Contact me", "Hubungi saya")}
            </Link>
            <Link href="/work" className={quiet}>
              {t("View projects", "Lihat proyek")}
            </Link>
          </>
        }
      />
    </div>
  );
}

export function ResumePageView() {
  useSitePage(() => t("Resume", "CV"));
  return (
    <div className="py-8 print:py-0">
      <ResumeContent
        actions={
          <>
            <Link href="/contact" className={primary}>
              {t("Contact me", "Hubungi saya")}
            </Link>
            <a href={profile.resumePdf} download className={quiet}>
              ↓ Download CV (PDF)
            </a>
          </>
        }
      />
    </div>
  );
}

export function ResearchPageView() {
  useSitePage(() => t("Research", "Riset"));
  return (
    <div className="py-8">
      <ResearchContent />
    </div>
  );
}

export function CertificatesPageView() {
  useSitePage(() => t("Certificates", "Sertifikat"));
  return (
    <div className="py-8">
      <CertificatesContent />
    </div>
  );
}
