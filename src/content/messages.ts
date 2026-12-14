import { profile } from "./profile";
import { projects } from "./projects";
import { education, experience } from "./resume";

/**
 * The Messages app answers with these: prepared answers, picked by the words in a question. No AI, and
 * nothing a visitor types is sent anywhere. Every fact comes from the other content files.
 */

/** Something to open, shown under an answer. */
export type Card = { kind: "project"; slug: string } | { kind: "app"; app: "crypto" | "resume" | "projects" | "about"; title: string; text: string } | { kind: "link"; url: string; title: string; text: string } | { kind: "cv" } | { kind: "mail"; subject: string };

export interface Answer {
  id: string;
  /** Offered as a button. Answers without one are only found by typing. */
  question?: string;
  /** Words that lead here, also in Indonesian. */
  words: RegExp;
  say: string[];
  card?: Card;
}

const [main] = projects;
const head = experience.find((e) => e.role.startsWith("Head of IT"))!;
const [degree] = education;
const social = (label: string) => profile.socials.find((s) => s.label === label)!;

export const greeting = [`Hi, I'm ${profile.firstName} 👋`, "I'm not typing this live: these are answers prepared in advance, so they come right away. Ask me something, or pick a question below."];

export const answers: Answer[] = [
  {
    id: "available",
    question: "Are you available?",
    words: /\b(availab\w*|hir(e|ing)|job|role|position|opportunit\w*|opening|recruit\w*|freelance|full.?time|work (with|for|together)|lowongan|rekrut|tersedia)\b/gi,
    say: [`${profile.availabilityDetail}.`, `I'm in ${profile.location} (${profile.timezoneLabel}).`],
    card: { kind: "mail", subject: "Let's work together" },
  },
  {
    id: "now",
    question: "What are you working on?",
    words: /\b(working on|current\w*|right now|these days|lately|projects?|portfolio|proyek|kerjakan)\b/gi,
    say: [`At work: ${profile.now[0].value}.`, `As a freelancer: ${profile.now[1].value}.`],
    card: { kind: "project", slug: main.slug },
  },
  {
    id: "stack",
    question: "What's your stack?",
    words: /\b(stack|tech\w*|tools?|languages?|frameworks?|react|next\.?js|typescript|node|medusa\w*|postgres\w*|backend|frontend|full.?stack|skills?|teknologi|keahlian)\b/gi,
    say: ["Mostly TypeScript: Next.js and React in front, Node.js and MedusaJS behind, PostgreSQL and Redis for the data.", "I also run it on Linux servers myself, with Nginx, PM2 and Cloudflare R2."],
    card: { kind: "app", app: "resume", title: "Résumé", text: "Every skill, and where I used it" },
  },
  {
    id: "try",
    question: "Can I try something?",
    words: /\b(try|demo|play|test|live|coba)\b/gi,
    say: ["Yes. The cryptography project runs right here: type a message and follow how it gets encrypted."],
    card: { kind: "app", app: "crypto", title: "Cryptography", text: "Caesar, Vigenère and AES-256, step by step" },
  },
  {
    id: "hard",
    question: "What was hard to build?",
    words: /\b(hard\w*|difficult|challeng\w*|problems?|proud\w*|tricky|sulit|susah|tantangan)\b/gi,
    say: [`In ${main.name}: ${main.challenges[1].title.toLowerCase()}.`, main.challenges[1].body],
    card: { kind: "project", slug: main.slug },
  },
  {
    id: "led",
    question: "Have you led a team?",
    words: /\b(lead\w*|led|manag\w*|teams?|people|head of it|memimpin|tim)\b/gi,
    say: [`Yes, as ${head.role.replace(" Division", "")} at iTECH, from ${head.start} to ${head.end}.`, head.highlights[0]],
    card: { kind: "app", app: "resume", title: "Résumé", text: "Experience, skills and education" },
  },
  {
    id: "cv",
    question: "Can I get your CV?",
    words: /\b(cv|r[eé]sum[eé]|pdf|curriculum)\b/gi,
    say: ["Here you go. Two pages, ready to print."],
    card: { kind: "cv" },
  },
  {
    id: "code",
    question: "Can I see your code?",
    words: /\b(code|source|repo\w*|git ?hub|open.?source|kode)\b/gi,
    say: ["Company and client code stays private. The case studies explain how it was built, and my GitHub shows the activity behind it."],
    card: { kind: "link", url: social("GitHub").url, title: "GitHub", text: social("GitHub").handle },
  },
  {
    id: "study",
    question: "Where did you study?",
    words: /\b(stud(y|ied|ies)|universit\w*|degree|education|school|college|gpa|thesis|kuliah|kampus|ipk|skripsi)\b/gi,
    say: [`${degree.degree} at ${degree.school}, ${degree.period}.`, degree.detail],
  },
  {
    id: "who",
    question: "Who are you?",
    words: /\b(who are you|about you|yourself|introduce|siapa|kenalan)\b/gi,
    say: [profile.shortBio],
    card: { kind: "app", app: "about", title: "About Me", text: "Who I am and how I work" },
  },
  {
    id: "reach",
    question: "How do I reach you?",
    words: /\b(reach|contact|e-?mail|mail|linked ?in|phone|whats ?app|call|meet|kontak|hubungi|nomor)\b/gi,
    say: [`By email at ${profile.email}, or on LinkedIn as ${social("LinkedIn").handle}.`],
    card: { kind: "mail", subject: "Hello from your portfolio" },
  },
  {
    id: "rate",
    words: /\b(rates?|price|pricing|cost|salary|budget|charge|harga|gaji|tarif|biaya)\b/gi,
    say: ["That depends on the work, so let's talk about it instead of guessing here."],
    card: { kind: "mail", subject: "A question about your rate" },
  },
  {
    id: "where",
    words: /\b(where (are|do) you|based|location|live in|city|time ?zone|remote|lokasi|tinggal|di ?mana)\b/gi,
    say: [`I'm based in ${profile.location}, ${profile.timezoneLabel}.`],
  },
  {
    id: "bot",
    words: /\b(bot|robot|ai|chat ?gpt|real person|human|automatic|really you)\b/gi,
    say: ["These are prepared answers, picked by the words in your question. No AI, and nothing you type here is sent anywhere.", "For a real conversation, write me an email."],
    card: { kind: "mail", subject: "Hello from your portfolio" },
  },
  {
    id: "indonesian",
    words: /\b(bahasa|indonesian?|halo|hai|selamat|apa kabar|permisi|mas|bang|kak)\b/gi,
    say: ["Halo! Situs ini memang masih berbahasa Inggris, tapi lewat Mail silakan menulis dalam bahasa Indonesia."],
    card: { kind: "mail", subject: "Halo dari portofolio" },
  },
  {
    id: "thanks",
    words: /\b(thanks?|thank you|thx|great|nice|cool|awesome|bye|terima ?kasih|makasih|mantap|keren)\b/gi,
    say: ["Thank you for looking around 🙌"],
  },
  {
    id: "hello",
    words: /\b(hi|hello|hey|good (morning|afternoon|evening)|yo)\b/gi,
    say: ["Hello! What would you like to know?"],
  },
];

/** The answer most of the words point to; the first one wins a draw. */
export function answerTo(text: string): Answer | undefined {
  let best: Answer | undefined;
  let most = 0;
  for (const a of answers) {
    const hits = a.question?.toLowerCase() === text.trim().toLowerCase() ? Infinity : (text.match(a.words)?.length ?? 0);
    if (hits > most) [best, most] = [a, hits];
  }
  return best;
}

export const noAnswer = ["I have no answer ready for that one, but I'd like to read it. Send it by Mail and I'll answer myself."];
