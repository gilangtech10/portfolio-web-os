import type { Metadata } from "next";
import { ResearchPageView } from "@/components/site/ProfileViews";

export const metadata: Metadata = {
  title: "Research",
  description: "Published papers on headless commerce with MedusaJS and on a client-side cryptography web app.",
};

export default function ResearchPage() {
  return <ResearchPageView />;
}
