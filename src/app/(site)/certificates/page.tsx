import type { Metadata } from "next";
import { CertificatesPageView } from "@/components/site/ProfileViews";

export const metadata: Metadata = {
  title: "Certificates",
  description: "BNSP network administrator certification, TOEFL Prediction test and courses from Cisco, IBM and Dicoding.",
};

export default function CertificatesPage() {
  return <CertificatesPageView />;
}
