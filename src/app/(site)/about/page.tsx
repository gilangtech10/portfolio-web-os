import type { Metadata } from "next";
import Link from "next/link";
import { AboutContent } from "@/components/AboutContent";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "About",
  description: profile.shortBio,
};

export default function AboutPage() {
  return (
    <div className="py-8">
      <AboutContent
        actions={
          <>
            <Link href="/contact" className="rounded-lg bg-accent px-3.5 py-2 text-[13px] font-semibold text-accent-ink hover:opacity-90">
              Get in touch
            </Link>
            <Link href="/work" className="rounded-lg border border-line-strong px-3.5 py-2 text-[13px] font-medium hover:bg-hover">
              See my work
            </Link>
          </>
        }
      />
    </div>
  );
}
