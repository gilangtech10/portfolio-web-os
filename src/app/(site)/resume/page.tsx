import type { Metadata } from "next";
import Link from "next/link";
import { ResumeContent } from "@/components/ResumeContent";
import { profile } from "@/content/profile";
import { PrintOnHash } from "./print";

export const metadata: Metadata = {
  title: "Resume",
  description: "Experience, skills, education and publications of Gilang Ramadhan, full-stack developer in Jakarta.",
};

export default function ResumePage() {
  return (
    <div className="py-8 print:py-0">
      <PrintOnHash />
      <ResumeContent
        actions={
          <>
            <Link href="/contact" className="no-print inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-[13px] font-semibold text-accent-ink hover:opacity-90">
              Get in touch
            </Link>
            <a href={profile.resumePdf} download className="no-print inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-1.5 text-[13px] font-medium text-fg hover:bg-hover">
              ↓ Download CV (PDF)
            </a>
          </>
        }
      />
    </div>
  );
}
