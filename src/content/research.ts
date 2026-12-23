import { publications } from "./resume";
import { localized, merge, perLang, type DeepPartial } from "@/lib/i18n";

// Details from the published papers as recorded in the resume master. Numbers are the
// papers' reported results; their limits are stated next to them.
const detailsEn: Record<
  string,
  {
    question: string;
    method: string[];
    stack: string[];
    findings: string[];
    limits: string[];
    project?: string;
    article?: string;
  }
> = {
  "https://ipssj.com/index.php/ojs/article/view/2173": {
    question:
      "How can one headless commerce platform serve the retail customers and resellers of a computer accessories company, with separate prices and order processes, and reduce its dependence on marketplaces and manual orders?",
    method: [
      "Applied research, case study",
      "Waterfall SDLC",
      "Observation, interviews, literature review",
      "UML diagrams and ERD",
      "Black-box testing",
      "User acceptance test (questionnaire)",
    ],
    stack: [
      "MedusaJS v2",
      "Next.js 15",
      "PostgreSQL",
      "Redis",
      "Meilisearch",
      "Midtrans Snap",
      "RajaOngkir",
      "Cloudflare R2",
      "Ubuntu VPS",
    ],
    findings: [
      "23 functional requirements: 9 for B2C customers, 6 for resellers, 7 for administrators and 1 shared.",
      "28 of 28 black-box scenarios reported valid.",
      "User acceptance from 50 internal respondents: B2C 88.0%, reseller 86.7%, administrator 84.2%; 86.3% overall.",
    ],
    limits: [
      "Respondents were company staff who simulated each role. Paying customers were not involved.",
      "The study covered one company and one deployment.",
      "Code coverage and security were not measured.",
    ],
    project: "itech-commerce",
    article: "headless-commerce-thesis",
  },
  "https://cibangsa.com/index.php/kohesi/article/view/4400": {
    question:
      "How can a browser-based application help students understand classical and modern encryption, supported by an AI assistant that answers their questions?",
    method: [
      "Waterfall SDLC",
      "Applied software engineering experiment",
      "Qualitative descriptive approach",
      "Flowcharts",
      "Manual black-box testing",
    ],
    stack: [
      "JavaScript (ES6)",
      "Alpine.js",
      "Tailwind CSS",
      "AOS.js",
      "CryptoJS (AES-256-CBC)",
      "Gemini Flash",
    ],
    findings: [
      "Caesar, Vigenère and AES-256 encryption and decryption run entirely in the browser.",
      "Caesar tested with 10 sample strings and the AI assistant with more than 20 general questions; six feature groups reported positive results.",
      "Tested in Chrome, Firefox and Edge.",
    ],
    limits: [
      "The application supports text and three algorithms, without accounts or history.",
      "The AI assistant has limited support for multi-turn conversations.",
      "No formal security audit was carried out. The classical ciphers are intended for learning only.",
    ],
    project: "cryptography-app",
  },
};

/** Indonesian: what is said differently, in the same order. Same facts. */
const detailsId: DeepPartial<typeof detailsEn> = {
  "https://ipssj.com/index.php/ojs/article/view/2173": {
    question:
      "Bagaimana satu platform headless commerce dapat melayani pelanggan ritel dan reseller perusahaan aksesori komputer, dengan harga dan proses pemesanan yang berbeda, serta mengurangi ketergantungan pada marketplace dan pesanan manual?",
    method: ["Penelitian terapan, studi kasus", "SDLC Waterfall", "Observasi, wawancara, studi pustaka", "Diagram UML dan ERD", "Black-box testing", "User acceptance test (kuesioner)"],
    findings: [
      "23 kebutuhan fungsional: 9 untuk pelanggan B2C, 6 untuk reseller, 7 untuk administrator, dan 1 bersama.",
      "28 dari 28 skenario black-box dinyatakan valid.",
      "User acceptance dari 50 responden internal: B2C 88,0%, reseller 86,7%, administrator 84,2%; keseluruhan 86,3%.",
    ],
    limits: [
      "Responden adalah staf perusahaan yang mensimulasikan setiap peran. Penelitian belum melibatkan pelanggan sebenarnya.",
      "Penelitian mencakup satu perusahaan dan satu deployment.",
      "Code coverage dan keamanan tidak diukur.",
    ],
  },
  "https://cibangsa.com/index.php/kohesi/article/view/4400": {
    question: "Bagaimana aplikasi berbasis browser dapat membantu mahasiswa memahami enkripsi klasik dan modern, dengan dukungan asisten AI yang menjawab pertanyaan mereka?",
    method: ["SDLC Waterfall", "Eksperimen rekayasa perangkat lunak terapan", "Pendekatan deskriptif kualitatif", "Flowchart", "Black-box testing manual"],
    findings: [
      "Enkripsi dan dekripsi Caesar, Vigenère, dan AES-256 berjalan sepenuhnya di browser.",
      "Caesar diuji dengan 10 contoh teks dan asisten AI dengan lebih dari 20 pertanyaan umum; enam kelompok fitur dilaporkan berhasil.",
      "Diuji di Chrome, Firefox, dan Edge.",
    ],
    limits: ["Aplikasi mendukung teks dan tiga algoritma, tanpa akun atau riwayat.", "Dukungan percakapan berkelanjutan pada asisten AI masih terbatas.", "Audit keamanan formal tidak dilakukan. Sandi klasik hanya ditujukan untuk pembelajaran."],
  },
};

const details = localized(detailsEn, merge(detailsEn, detailsId));

export const research = perLang(() => publications.map((p) => ({ ...p, ...details[p.url] })));
