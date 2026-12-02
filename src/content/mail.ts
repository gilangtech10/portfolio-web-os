import type { MailMessage } from "./types";

// Preview messages shown in the Mail app. They are illustrative, not a real inbox.
export const inbox: MailMessage[] = [
  {
    id: "welcome",
    from: "Arka Wiratama",
    fromEmail: "hello@arkawiratama.dev",
    subject: "Welcome to my desktop 👋",
    preview: "Thanks for stopping by. Here's how to get around…",
    date: "Today",
    label: "Today",
    body: [
      "Hi there,",
      "Thanks for stopping by! This portfolio works like a little computer: double-click icons on the desktop, open apps from the Dock, drag windows around, and press ⌘K (or Ctrl K) to search everything.",
      "If you're short on time, start with Projects for case studies, or open Terminal and type `help` if you prefer the command line.",
      "When you're ready to talk, hit Compose — the form sends straight to my inbox.",
      "— Arka",
    ],
    cta: { label: "Compose a message", action: "compose" },
  },
  {
    id: "testimonial",
    from: "Maya Halim",
    fromEmail: "maya@ledgerly.example",
    subject: "Re: Ledgerly launch retro",
    preview: "Honestly the smoothest launch we've had. The RLS setup alone…",
    date: "Yesterday",
    label: "Yesterday",
    body: [
      "Arka,",
      "Wanted to put this in writing for the team: this was honestly the smoothest launch we've had. Zero downtime on the migration, and the row-level security setup alone saved us weeks of auditing.",
      "The investors asked who built the platform — I sent them your way. Thank you for everything over the last year.",
      "Maya Halim, CEO at Ledgerly (fictional testimonial)",
    ],
    cta: { label: "Read the Ledgerly case study", action: "projects" },
  },
  {
    id: "how-projects-start",
    from: "Studio Notes",
    fromEmail: "notes@arkawiratama.dev",
    subject: "How projects begin",
    preview: "Goals, constraints and the next decision. A short note is enough.",
    date: "Pinned",
    label: "Pinned",
    body: [
      "Good projects start with a useful conversation, not a 40-page spec.",
      "Tell me what you're building, who it's for, what's already in place (stack, team, deadlines) and the one decision you need help with.",
      "I'll reply within two working days with questions or a short proposal. Engagements range from a 3-week audit to a monthly partnership.",
    ],
    cta: { label: "See services & pricing", action: "services" },
  },
  {
    id: "resume",
    from: "Recruiting Desk",
    fromEmail: "cv@arkawiratama.dev",
    subject: "Résumé & references",
    preview: "The full CV is one click away. References available on request.",
    date: "Pinned",
    label: "Pinned",
    body: [
      "Looking for the formal version? My résumé lists experience, skills, certifications and education — and prints cleanly to PDF.",
      "References from previous clients and managers are available on request.",
    ],
    cta: { label: "Open résumé", action: "resume" },
  },
];
