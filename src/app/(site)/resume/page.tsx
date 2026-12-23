import type { Metadata } from "next";
import { ResumePageView } from "@/components/site/ProfileViews";
import { PrintOnHash } from "./print";

export const metadata: Metadata = {
  title: "Resume",
  description: "Experience, skills, education and publications of Gilang Ramadhan, full-stack developer in Jakarta.",
};

export default function ResumePage() {
  return (
    <>
      <PrintOnHash />
      <ResumePageView />
    </>
  );
}
