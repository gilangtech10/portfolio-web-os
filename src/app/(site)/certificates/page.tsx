import type { Metadata } from "next";
import { CertificatesContent } from "@/components/CertificatesContent";

export const metadata: Metadata = {
  title: "Certificates",
  description: "BNSP network administrator certification, TOEFL Prediction test and courses from Cisco, IBM and Dicoding.",
};

export default function CertificatesPage() {
  return (
    <div className="py-8">
      <CertificatesContent />
    </div>
  );
}
