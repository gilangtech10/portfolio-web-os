import type { Metadata } from "next";
import { JournalView } from "@/components/site/JournalView";

export const metadata: Metadata = {
  title: "Journal",
  description: "Articles on API integration, ERP workflow design and headless commerce research, based on my own projects.",
};

export default function JournalPage() {
  return <JournalView />;
}
