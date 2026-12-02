import type { Metadata } from "next";
import { ServicesContent } from "@/components/ServicesContent";

export const metadata: Metadata = {
  title: "Services",
  description: "MVP builds, performance audits and ongoing engineering partnerships for product teams.",
};

export default function ServicesPage() {
  return (
    <div className="py-8">
      <ServicesContent ctaHref="/contact" />
    </div>
  );
}
