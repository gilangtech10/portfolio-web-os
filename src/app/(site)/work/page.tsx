import type { Metadata } from "next";
import { WorkView } from "@/components/site/WorkView";

export const metadata: Metadata = {
  title: "Projects",
  description: "Case studies of a B2B2C commerce platform, a logistics ERP, a booking app demo, a price monitoring tool and a published cryptography app.",
};

export default function WorkPage() {
  return <WorkView />;
}
