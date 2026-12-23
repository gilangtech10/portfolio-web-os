import type { Metadata } from "next";
import { SavedLang } from "@/components/SiteTheme";
import { ResumeContent } from "@/components/ResumeContent";
import { profile } from "@/content/profile";
import { inLang } from "@/lib/i18n";
import { PrintOnHash } from "../print";

export const metadata: Metadata = {
  title: "CV",
  description: "Pengalaman, skill, pendidikan, dan publikasi Gilang Ramadhan, full-stack developer di Jakarta.",
  // The rest of the plain site is in English; this page is here to print the Indonesian PDF from.
  robots: { index: false },
};

export default function ResumeIdPage() {
  // Called, not rendered: the words are looked up while it runs, and the server speaks English by default.
  const content = inLang("id", () =>
    ResumeContent({
      actions: (
        <a href={profile.resumePdf} download className="no-print inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-1.5 text-[13px] font-medium text-fg hover:bg-hover">
          ↓ Download CV (PDF)
        </a>
      ),
    }),
  );
  return (
    <div lang="id" className="py-8 print:py-0">
      <PrintOnHash />
      <SavedLang />
      {content}
    </div>
  );
}
