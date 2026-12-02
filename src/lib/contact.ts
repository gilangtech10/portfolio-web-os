import { z } from "zod";

export const ContactSchema = z.object({
  name: z.string().trim().min(2, "Please tell me your name").max(80),
  email: z.email("That email doesn't look right").max(120),
  subject: z.string().trim().max(140).optional().default(""),
  message: z.string().trim().min(10, "A few more words, please (10+ characters)").max(5000),
  /** Honeypot — real people never fill this in */
  company: z.string().max(0).optional().default(""),
});

export type ContactInput = z.input<typeof ContactSchema>;
export type ContactResult =
  | { ok: true; id: string; delivered: boolean }
  | { ok: false; error: string; fields?: Partial<Record<keyof ContactInput, string>> };
