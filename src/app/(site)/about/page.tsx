import type { Metadata } from "next";
import { AboutPageView } from "@/components/site/ProfileViews";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "About",
  description: profile.shortBio,
};

export default function AboutPage() {
  return <AboutPageView />;
}
