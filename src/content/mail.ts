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
    subject: "Welcome to my desktop 👋",
    preview: "Thanks for stopping by. Here's how to get around…",
    date: "Today",
    label: "Today",
    body: [
      "Hi there,",
      "Thanks for stopping by! This portfolio works like a little computer: double-click icons on the desktop, open apps from the Dock, drag windows around, and press ⌘K (or Ctrl K) to search everything.",
      "If you're short on time, start with Projects for case studies or the Résumé. If you prefer the command line, open Terminal and type `help`.",
      "When you're ready to talk, hit Compose: the form sends straight to my inbox.",
      profile.firstName,
    ],
    onPhone: {
      subject: "Welcome to my phone 👋",
      body: [
        "Hi there,",
        "Thanks for stopping by! This portfolio works like a phone: swipe up from the bottom to go home, swipe between the pages, press and hold an icon for shortcuts, and pull down to search everything.",
        "If you're short on time, start with Projects for case studies or the Résumé. On a computer it turns into a desktop, with windows to drag around.",
        "When you're ready to talk, tap the button below.",
        profile.firstName,
      ],
    },
    cta: { label: "Compose a message", action: "compose" },
  },
  {
    id: "current-work",
    from: profile.name,
    fromEmail: profile.email,
    subject: "What I'm working on",
    preview: "A B2B2C commerce platform at iTECH and an ERP for a logistics company.",
    date: "Pinned",
    label: "Pinned",
    body: [
      "At iTECH I build a B2B2C commerce platform: a customer storefront, an admin dashboard, a sales app and a delivery app, all progressive web apps on MedusaJS and Next.js. It runs in staging today.",
      "As a freelancer I'm building an operations ERP for PT Julindo, a transport and logistics company: orders, dispatch, a driver app with pre-trip inspections and proof of delivery, and GPS fleet tracking. It has a staging environment and new modules are still in progress.",
      "Both are company systems, so the source code stays private. The case studies describe what I built and how.",
    ],
    cta: { label: "Browse the projects", action: "projects" },
  },
  {
    id: "resume",
    from: profile.name,
    fromEmail: profile.email,
    subject: "Résumé",
    preview: "The full CV is one click away and prints cleanly to PDF.",
    date: "Pinned",
    label: "Pinned",
    body: [
      "Looking for the formal version? My résumé lists experience, skills, education and publications, and prints cleanly to PDF.",
      "References are available on request.",
    ],
    cta: { label: "Open résumé", action: "resume" },
  },
];

export const inbox: MailMessage[] = localized(inboxEn, merge(inboxEn, inboxId));
