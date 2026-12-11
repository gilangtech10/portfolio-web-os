import { publications } from "./resume";

// Details from the published papers as recorded in the resume master. Numbers are the
// papers' reported results; their limits are stated next to them.
const details: Record<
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
      "Can one headless commerce platform serve retail buyers and resellers of a computer accessories company, with different prices and flows, instead of depending on marketplaces and manual reseller orders?",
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
      "Respondents were company staff simulating each role, not paying customers.",
      "One company and one deployment.",
      "Passing scenarios says nothing about code coverage or security.",
    ],
    project: "itech-commerce",
    article: "headless-commerce-thesis",
  },
  "https://cibangsa.com/index.php/kohesi/article/view/4400": {
    question:
      "Can a browser-only app make classical and modern encryption easy to understand, with an AI assistant to answer students' questions?",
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
      "Text only, three algorithms, no accounts or history.",
      "Limited multi-turn conversation with the AI assistant.",
      "No formal security audit; classical ciphers are for learning only.",
    ],
    project: "cryptography-app",
  },
};

export const research = publications.map((p) => ({ ...p, ...details[p.url] }));
