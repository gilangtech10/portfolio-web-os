import { profile } from "./profile";
import { projects } from "./projects";
import { education, experience } from "./resume";
import { perLang, t } from "@/lib/i18n";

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

// Built once per language: the facts come from content that is itself in two languages.
function build() {
  const [main] = projects;
  const head = experience[2];
  const [degree] = education;
  const social = (label: string) => profile.socials.find((s) => s.label === label)!;
  const resumeTitle = t("Resume", "CV");

  const greeting = [
    t(`Hi, I'm ${profile.firstName} 👋`, `Halo, saya ${profile.firstName} 👋`),
    t(
      "I'm not typing this live: these are answers prepared in advance, so they come right away. Ask me something, or pick a question below.",
      "Ini bukan balasan langsung: jawabannya sudah saya siapkan sebelumnya, jadi langsung muncul. Silakan tanya, atau pilih pertanyaan di bawah.",
    ),
  ];

  const answers: Answer[] = [
    {
      id: "available",
      question: t("Are you available?", "Apakah Anda sedang terbuka untuk peluang?"),
      words: /\b(availab\w*|hir(e|ing)|job|role|position|opportunit\w*|opening|recruit\w*|freelance|full.?time|work (with|for|together)|lowongan|rekrut\w*|tersedia|kerja ?sama|peluang|terbuka)\b/gi,
      say: [`${profile.availabilityDetail}.`, t(`I'm in ${profile.location} (${profile.timezoneLabel}).`, `Saya berdomisili di ${profile.location} (${profile.timezoneLabel}).`)],
      card: { kind: "mail", subject: t("Let's work together", "Ajakan kerja sama") },
    },
    {
      id: "now",
      question: t("What are you working on?", "Sedang mengerjakan apa?"),
      words: /\b(working on|current\w*|right now|these days|lately|projects?|portfolio|proyek|kerjakan|sekarang|portofolio)\b/gi,
      say: [t(`At work: ${profile.now[0].value}.`, `Di kantor: ${profile.now[0].value}.`), t(`As a freelancer: ${profile.now[1].value}.`, `Sebagai freelancer: ${profile.now[1].value}.`)],
      card: { kind: "project", slug: main.slug },
    },
    {
      id: "stack",
      question: t("What's your stack?", "Tech stack-nya apa saja?"),
      words: /\b(stack|tech\w*|tools?|languages?|frameworks?|react|next\.?js|typescript|node|medusa\w*|postgres\w*|backend|frontend|full.?stack|skills?|teknologi|keahlian|bahasa pemrograman)\b/gi,
      say: [
        t(
          "Mostly TypeScript: Next.js and React in front, Node.js and MedusaJS behind, PostgreSQL and Redis for the data.",
          "Sebagian besar TypeScript: Next.js dan React di frontend, Node.js dan MedusaJS di backend, PostgreSQL dan Redis untuk data.",
        ),
        t("I also run it on Linux servers myself, with Nginx, PM2 and Cloudflare R2.", "Saya juga menjalankannya sendiri di server Linux, dengan Nginx, PM2, dan Cloudflare R2."),
      ],
      card: { kind: "app", app: "resume", title: resumeTitle, text: t("Every skill, and where I used it", "Semua skill, dan di mana saya memakainya") },
    },
    {
      id: "try",
      question: t("Can I try something?", "Ada yang bisa dicoba?"),
      words: /\b(try|demo|play|test|live|coba)\b/gi,
      say: [
        t(
          "Yes. The cryptography project runs right here: type a message and follow how it gets encrypted.",
          "Ada. Proyek kriptografi bisa dijalankan langsung di sini: ketik pesan, lalu ikuti proses enkripsinya.",
        ),
      ],
      card: { kind: "app", app: "crypto", title: t("Cryptography", "Kriptografi"), text: t("Ciphers to try, an Enigma and a code breaker", "Sandi untuk dicoba, mesin Enigma, dan pemecah sandi") },
    },
    {
      id: "hard",
      question: t("What was hard to build?", "Apa yang paling sulit dibangun?"),
      words: /\b(hard\w*|difficult|challeng\w*|problems?|proud\w*|tricky|sulit|susah|tantangan|bangga)\b/gi,
      say: [t(`In ${main.name}: ${main.challenges[1].title.toLowerCase()}.`, `Di ${main.name}: ${main.challenges[1].title.toLowerCase()}.`), main.challenges[1].body],
      card: { kind: "project", slug: main.slug },
    },
    {
      id: "led",
      question: t("Have you led a team?", "Pernah memimpin tim?"),
      words: /\b(lead\w*|led|manag\w*|teams?|people|head of it|memimpin|pimpin|tim|kepala)\b/gi,
      say: [
        t(`Yes, as ${head.role.replace(" Division", "")} at iTECH, from ${head.start} to ${head.end}.`, `Pernah, sebagai ${head.role.replace("Kepala Divisi IT", "Kepala IT")} di iTECH, dari ${head.start} sampai ${head.end}.`),
        head.highlights[0],
      ],
      card: { kind: "app", app: "resume", title: resumeTitle, text: t("Experience, skills and education", "Pengalaman, skill, dan pendidikan") },
    },
    {
      id: "cv",
      question: t("Can I get your CV?", "Boleh minta CV-nya?"),
      words: /\b(cv|r[eé]sum[eé]|pdf|curriculum|riwayat hidup)\b/gi,
      say: [t("Here you go. Two pages, ready to print.", "Silakan. Dua halaman, siap dicetak.")],
      card: { kind: "cv" },
    },
    {
      id: "code",
      question: t("Can I see your code?", "Boleh lihat kodenya?"),
      words: /\b(code|source|repo\w*|git ?hub|open.?source|kode)\b/gi,
      say: [
        t(
          "Company and client code stays private. The case studies explain how it was built, and my GitHub shows the activity behind it.",
          "Kode milik perusahaan dan klien bersifat privat. Studi kasusnya menjelaskan cara membangunnya, dan GitHub saya menunjukkan aktivitas di baliknya.",
        ),
      ],
      card: { kind: "link", url: social("GitHub").url, title: "GitHub", text: social("GitHub").handle },
    },
    {
      id: "study",
      question: t("Where did you study?", "Kuliah di mana?"),
      words: /\b(stud(y|ied|ies)|universit\w*|degree|education|school|college|gpa|thesis|kuliah|kampus|ipk|skripsi|pendidikan|sekolah)\b/gi,
      say: [t(`${degree.degree} at ${degree.school}, ${degree.period}.`, `${degree.degree} di ${degree.school}, ${degree.period}.`), degree.detail],
    },
    {
      id: "who",
      question: t("Who are you?", "Anda siapa?"),
      words: /\b(who are you|about you|yourself|introduce|siapa|kenalan|perkenalkan)\b/gi,
      say: [profile.shortBio],
      card: { kind: "app", app: "about", title: t("About Me", "Tentang Saya"), text: t("Who I am and how I work", "Siapa saya dan cara saya bekerja") },
    },
    {
      id: "reach",
      question: t("How do I reach you?", "Bagaimana cara menghubungi Anda?"),
      words: /\b(reach|contact|e-?mail|mail|linked ?in|phone|whats ?app|call|meet|kontak|hubungi|nomor|telepon)\b/gi,
      say: [t(`By email at ${profile.email}, or on LinkedIn as ${social("LinkedIn").handle}.`, `Lewat email di ${profile.email}, atau LinkedIn di ${social("LinkedIn").handle}.`)],
      card: { kind: "mail", subject: t("Hello from your portfolio", "Halo dari portofolio Anda") },
    },
    {
      id: "rate",
      words: /\b(rates?|price|pricing|cost|salary|budget|charge|harga|gaji|tarif|biaya|anggaran)\b/gi,
      say: [t("That depends on the work, so let's talk about it instead of guessing here.", "Itu tergantung pekerjaannya, jadi lebih baik kita bahas langsung daripada menebak di sini.")],
      card: { kind: "mail", subject: t("A question about your rate", "Pertanyaan soal tarif") },
    },
    {
      id: "where",
      words: /\b(where (are|do) you|based|location|live in|city|time ?zone|remote|lokasi|tinggal|di ?mana|domisili)\b/gi,
      say: [t(`I'm based in ${profile.location}, ${profile.timezoneLabel}.`, `Saya berdomisili di ${profile.location}, ${profile.timezoneLabel}.`)],
    },
    {
      id: "bot",
      words: /\b(bot|robot|ai|chat ?gpt|real person|human|automatic|really you|manusia|otomatis|asli)\b/gi,
      say: [
        t(
          "These are prepared answers, picked by the words in your question. No AI, and nothing you type here is sent anywhere.",
          "Ini jawaban yang sudah disiapkan, dipilih berdasarkan kata-kata dalam pertanyaan Anda. Tanpa AI, dan apa pun yang Anda ketik di sini tidak dikirim ke mana pun.",
        ),
        t("For a real conversation, write me an email.", "Untuk percakapan langsung, silakan kirim email."),
      ],
      card: { kind: "mail", subject: t("Hello from your portfolio", "Halo dari portofolio Anda") },
    },
    {
      id: "indonesian",
      words: /\b(bahasa|indonesian?|halo|hai|selamat|apa kabar|permisi|mas|bang|kak)\b/gi,
      say: [
        t(
          "Halo! You can switch the whole site to Indonesian with EN/ID in the menu bar, and write to me in Indonesian through Mail.",
          "Halo! Silakan tanya apa saja, atau pilih salah satu pertanyaan di bawah.",
        ),
      ],
      card: { kind: "mail", subject: "Halo dari portofolio" },
    },
    {
      id: "thanks",
      words: /\b(thanks?|thank you|thx|great|nice|cool|awesome|bye|terima ?kasih|makasih|mantap|keren)\b/gi,
      say: [t("Thank you for looking around 🙌", "Terima kasih sudah melihat-lihat 🙌")],
    },
    {
      id: "hello",
      words: /\b(hi|hello|hey|good (morning|afternoon|evening)|yo)\b/gi,
      say: [t("Hello! What would you like to know?", "Halo! Ada yang ingin ditanyakan?")],
    },
  ];

  const noAnswer = [
    t(
      "I have no answer ready for that one, but I'd like to read it. Send it by Mail and I'll answer myself.",
      "Untuk yang ini belum ada jawaban yang saya siapkan, tapi saya ingin membacanya. Kirim lewat Mail dan saya akan membalasnya sendiri.",
    ),
  ];
  return { greeting, answers, noAnswer };
}

export const greeting: string[] = perLang(() => build().greeting);
export const answers: Answer[] = perLang(() => build().answers);
export const noAnswer: string[] = perLang(() => build().noAnswer);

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

