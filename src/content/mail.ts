import type { MailMessage } from "./types";
import { profile } from "./profile";
import { localized, merge } from "@/lib/i18n";
import { inboxId } from "./id/mail";

// Notes shown in the Mail app. They introduce the site; they are not a real inbox.
const inboxEn: MailMessage[] = [
  {
    id: "welcome",
    from: profile.name,
    fromEmail: profile.email,
    subject: "Welcome to my portfolio",
    preview: "An overview of the site and where to find my resume and case studies.",
    date: "Today",
    label: "Today",
    body: [
      "Hello,",
      "Thank you for visiting my portfolio. My resume and project case studies are on the desktop and in the Dock. To search the whole site, press ⌘K or Ctrl K.",
      "Projects describes the systems I have developed and my role in each one. Resume contains my work experience, skills and education, with a PDF version to download.",
      "To discuss a job opportunity or a project, please use the button below. The message is delivered to my email.",
      profile.firstName,
    ],
    onPhone: {
      subject: "Welcome to my portfolio",
      body: [
        "Hello,",
        "Thank you for visiting my portfolio. My resume and project case studies are on the Home Screen. Swipe up from the bottom to return there, or pull down to search the whole site.",
        "Projects describes the systems I have developed and my role in each one. Resume contains my work experience, skills and education, with a PDF version to download.",
        "To discuss a job opportunity or a project, please tap the button below. The message is delivered to my email.",
        profile.firstName,
      ],
    },
    cta: { label: "Compose a message", action: "compose" },
  },
  {
    id: "current-work",
    from: profile.name,
    fromEmail: profile.email,
    subject: "Current projects",
    preview: "A B2B2C commerce platform for iTECH and an operations ERP for PT Julindo.",
    date: "Pinned",
    label: "Pinned",
    body: [
      "At iTECH I develop a B2B2C commerce platform with MedusaJS and Next.js. It consists of a customer storefront, an admin dashboard, a sales app and a delivery app, and currently runs in staging.",
      "As a freelancer I am developing an operations ERP for PT Julindo, a transport and logistics company. It covers orders, dispatch, driver trips with vehicle inspections and proof of delivery, and GPS fleet tracking. The core modules run in staging and further modules are in development.",
      "Both systems belong to the companies, so the source code is not public. The case studies describe the scope, my responsibilities and the results.",
    ],
    cta: { label: "View projects", action: "projects" },
  },
  {
    id: "resume",
    from: profile.name,
    fromEmail: profile.email,
    subject: "Resume",
    preview: "Work experience, skills, education and publications, with a PDF version.",
    date: "Pinned",
    label: "Pinned",
    body: [
      "My resume contains my work experience, skills, education, certifications and publications. It can be read on this site or downloaded as a two-page PDF.",
      "References are available on request.",
    ],
    cta: { label: "Open resume", action: "resume" },
  },
];

export const inbox: MailMessage[] = localized(inboxEn, merge(inboxEn, inboxId));
