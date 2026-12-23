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
    t(`Hello, I'm ${profile.firstName}.`, `Halo, saya ${profile.firstName}.`),
    t(
      "This chat answers common questions automatically with replies I have written in advance. Please choose a question below or type your own.",
      "Chat ini menjawab pertanyaan umum secara otomatis dengan jawaban yang telah saya siapkan. Silakan pilih pertanyaan di bawah atau ketik pertanyaan Anda.",
    ),
  ];

  const answers: Answer[] = [
    {
      id: "available",
      question: t("Are you available for work?", "Apakah Anda terbuka untuk peluang kerja?"),
      words: /\b(availab\w*|hir(e|ing)|job|role|position|opportunit\w*|opening|recruit\w*|freelance|full.?time|work (with|for|together)|lowongan|rekrut\w*|tersedia|kerja ?sama|peluang|terbuka)\b/gi,
      say: [`${profile.availabilityDetail}.`, t(`I am based in ${profile.location} (${profile.timezoneLabel}).`, `Saya berdomisili di ${profile.location} (${profile.timezoneLabel}).`)],
      card: { kind: "mail", subject: t("Work opportunity", "Peluang kerja sama") },
    },
    {
      id: "now",
      question: t("What are your current projects?", "Apa proyek Anda saat ini?"),
      words: /\b(working on|current\w*|right now|these days|lately|projects?|portfolio|proyek|kerjakan|sekarang|portofolio)\b/gi,
      say: [t(`Full-time: ${profile.now[0].value}.`, `Pekerjaan utama: ${profile.now[0].value}.`), t(`Freelance: ${profile.now[1].value}.`, `Freelance: ${profile.now[1].value}.`)],
      card: { kind: "project", slug: main.slug },
    },
    {
      id: "stack",
      question: t("Which technologies do you use?", "Teknologi apa yang Anda gunakan?"),
      words: /\b(stack|tech\w*|tools?|languages?|frameworks?|react|next\.?js|typescript|node|medusa\w*|postgres\w*|backend|frontend|full.?stack|skills?|teknologi|keahlian|bahasa pemrograman)\b/gi,
      say: [
        t(
          "I mainly work with TypeScript: Next.js and React for the frontend, Node.js and MedusaJS for the backend, and PostgreSQL and Redis for data.",
          "Saya terutama menggunakan TypeScript: Next.js dan React untuk frontend, Node.js dan MedusaJS untuk backend, serta PostgreSQL dan Redis untuk data.",
        ),
        t("I also handle deployment to Linux servers with Nginx, PM2 and Cloudflare R2.", "Saya juga menangani deployment ke server Linux dengan Nginx, PM2, dan Cloudflare R2."),
      ],
      card: { kind: "app", app: "resume", title: resumeTitle, text: t("Complete list of skills and experience", "Daftar lengkap keahlian dan pengalaman") },
    },
    {
      id: "try",
      question: t("Is there a demo I can try?", "Apakah ada demo yang bisa dicoba?"),
      words: /\b(try|demo|play|test|live|coba)\b/gi,
      say: [
        t(
          "Yes. The Cryptography app runs on this site. Enter a message to see each step of the encryption.",
          "Ada. Aplikasi Kriptografi dapat dijalankan di situs ini. Masukkan pesan untuk melihat setiap langkah enkripsinya.",
        ),
      ],
      card: { kind: "app", app: "crypto", title: t("Cryptography", "Kriptografi"), text: t("Classical ciphers, Enigma and AES encryption", "Sandi klasik, Enigma, dan enkripsi AES") },
    },
    {
      id: "hard",
      question: t("What technical challenge have you solved?", "Tantangan teknis apa yang pernah Anda selesaikan?"),
      words: /\b(hard\w*|difficult|challeng\w*|problems?|proud\w*|tricky|sulit|susah|tantangan|bangga)\b/gi,
      say: [`${main.challenges[1].title} (${main.name}).`, main.challenges[1].body],
      card: { kind: "project", slug: main.slug },
    },
    {
      id: "led",
      question: t("Do you have leadership experience?", "Apakah Anda pernah memimpin tim?"),
      words: /\b(lead\w*|led|manag\w*|teams?|people|head of it|memimpin|pimpin|tim|kepala)\b/gi,
      say: [
        t(`Yes, as ${head.role.replace(" Division", "")} at iTECH from ${head.start} to ${head.end}.`, `Pernah, sebagai ${head.role.replace("Kepala Divisi IT", "Kepala IT")} di iTECH, dari ${head.start} sampai ${head.end}.`),
        head.highlights[0],
      ],
      card: { kind: "app", app: "resume", title: resumeTitle, text: t("Experience, skills and education", "Pengalaman, skill, dan pendidikan") },
    },
    {
      id: "cv",
      question: t("Can I download your CV?", "Apakah saya bisa men-download CV Anda?"),
      words: /\b(cv|r[eé]sum[eé]|pdf|curriculum|riwayat hidup)\b/gi,
      say: [t("Yes, it is available as a two-page PDF.", "Bisa, CV tersedia dalam PDF dua halaman.")],
      card: { kind: "cv" },
    },
    {
      id: "code",
      question: t("Can I see your code?", "Apakah saya bisa melihat source code Anda?"),
      words: /\b(code|source|repo\w*|git ?hub|open.?source|kode)\b/gi,
      say: [
        t(
          "Code written for companies and clients is not public. My personal projects are available on GitHub, and the case studies describe the technical approach of the other systems.",
          "Source code milik perusahaan dan klien tidak dipublikasikan. Proyek pribadi saya tersedia di GitHub, dan studi kasus menjelaskan pendekatan teknis untuk sistem lainnya.",
        ),
      ],
      card: { kind: "link", url: social("GitHub").url, title: "GitHub", text: social("GitHub").handle },
    },
    {
      id: "study",
      question: t("What is your educational background?", "Apa latar belakang pendidikan Anda?"),
      words: /\b(stud(y|ied|ies)|universit\w*|degree|education|school|college|gpa|thesis|kuliah|kampus|ipk|skripsi|pendidikan|sekolah)\b/gi,
      say: [t(`${degree.degree} at ${degree.school}, ${degree.period}.`, `${degree.degree} di ${degree.school}, ${degree.period}.`), degree.detail],
    },
    {
      id: "who",
      question: t("Could you introduce yourself?", "Bisa perkenalkan diri Anda?"),
      words: /\b(who are you|about you|yourself|introduce|siapa|kenalan|perkenalkan)\b/gi,
      say: [profile.shortBio],
      card: { kind: "app", app: "about", title: t("About Me", "Tentang Saya"), text: t("Background, career and working approach", "Latar belakang, karier, dan cara kerja") },
    },
    {
      id: "reach",
      question: t("How can I contact you?", "Bagaimana cara menghubungi Anda?"),
      words: /\b(reach|contact|e-?mail|mail|linked ?in|phone|whats ?app|call|meet|kontak|hubungi|nomor|telepon)\b/gi,
      say: [t(`By email at ${profile.email} or on LinkedIn (${social("LinkedIn").handle}).`, `Melalui email di ${profile.email} atau LinkedIn (${social("LinkedIn").handle}).`)],
      card: { kind: "mail", subject: t("Message from your portfolio", "Pesan dari portofolio Anda") },
    },
    {
      id: "rate",
      words: /\b(rates?|price|pricing|cost|salary|budget|charge|harga|gaji|tarif|biaya|anggaran)\b/gi,
      say: [t("Rates and salary depend on the role or project scope. Please send me the details by email.", "Tarif dan gaji bergantung pada posisi atau ruang lingkup proyek. Silakan kirim detailnya melalui email.")],
      card: { kind: "mail", subject: t("Question about rates", "Pertanyaan tentang tarif") },
    },
    {
      id: "where",
      words: /\b(where (are|do) you|based|location|live in|city|time ?zone|remote|lokasi|tinggal|di ?mana|domisili)\b/gi,
      say: [t(`I am based in ${profile.location} (${profile.timezoneLabel}).`, `Saya berdomisili di ${profile.location} (${profile.timezoneLabel}).`)],
    },
    {
      id: "bot",
      words: /\b(bot|robot|ai|chat ?gpt|real person|human|automatic|really you|manusia|otomatis|asli)\b/gi,
      say: [
        t(
          "These replies were written in advance and are selected by keywords in your question. The chat does not use AI, and your messages are not sent or saved.",
          "Jawaban di sini telah disiapkan dan dipilih berdasarkan kata kunci dalam pertanyaan Anda. Chat ini tidak menggunakan AI, dan pesan Anda tidak dikirim atau disimpan.",
        ),
        t("To contact me directly, please send an email.", "Untuk menghubungi saya secara langsung, silakan kirim email."),
      ],
      card: { kind: "mail", subject: t("Message from your portfolio", "Pesan dari portofolio Anda") },
    },
    {
      id: "indonesian",
      words: /\b(bahasa|indonesian?|halo|hai|selamat|apa kabar|permisi|mas|bang|kak)\b/gi,
      say: [
        t(
          "The site is also available in Indonesian. You can change the language in Settings, and you are welcome to write to me in Indonesian.",
          "Halo. Silakan ketik pertanyaan Anda atau pilih salah satu pertanyaan di bawah.",
        ),
      ],
      card: { kind: "mail", subject: "Pesan dari portofolio Anda" },
    },
    {
      id: "thanks",
      words: /\b(thanks?|thank you|thx|great|nice|cool|awesome|bye|terima ?kasih|makasih|mantap|keren)\b/gi,
      say: [t("Thank you for visiting my portfolio.", "Terima kasih telah mengunjungi portofolio saya.")],
    },
    {
      id: "hello",
      words: /\b(hi|hello|hey|good (morning|afternoon|evening)|yo)\b/gi,
      say: [t("Hello. What would you like to know?", "Halo. Apa yang ingin Anda ketahui?")],
    },
  ];

  const noAnswer = [
    t(
      "I do not have a prepared answer to that question. Please send it by email and I will reply personally.",
      "Belum ada jawaban yang disiapkan untuk pertanyaan ini. Silakan kirim melalui email dan saya akan membalasnya secara langsung.",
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

