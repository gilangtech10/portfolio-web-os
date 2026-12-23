import type { Metadata } from "next";
import { ContactView } from "@/components/site/ContactView";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${profile.name} about a job opportunity or a software project.`,
};

export default function ContactPage() {
  return <ContactView />;
}
