import type { Metadata } from "next";
import Link from "next/link";
import { ResumeContent } from "@/components/ResumeContent";
import { PrintButton, PrintOnHash } from "./print";

export const metadata: Metadata = {
  title: "Résumé",
  description: "Experience, skills, certifications and education of a full stack developer based in Jakarta.",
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
            <PrintButton />
          </>
        }
      />
    </div>
  );
}
