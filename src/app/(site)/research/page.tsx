import type { Metadata } from "next";
import { ResearchContent } from "@/components/ResearchContent";

export const metadata: Metadata = {
  title: "Research",
  description: "Published papers on headless commerce with MedusaJS and on a client-side cryptography web app.",
};

export default function ResearchPage() {
  return (
    <div className="py-8">
      <ResearchContent />
    </div>
  );
}
