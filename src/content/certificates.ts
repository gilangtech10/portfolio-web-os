import { dayFirstLocale, localized, merge } from "@/lib/i18n";
// Credentials checked against the scans in Gilang's certificate folder (Dec 2026).
// Only documents without personal identifiers are published as images. Award certificates
// and internship letters carry a birth date, photo or student number, so they are listed as text.

export type CredentialKind = "Certification" | "Test" | "Course" | "Seminar";

export interface Credential {
  id: string;
  title: string;
  issuer: string;
  kind: CredentialKind;
  /** ISO date the credential was issued or completed. */
  date: string;
  /** ISO date it stops being valid, if the document says so. */
  validUntil?: string;
  image: string;
  /** Public verification page, when the issuer has one. */
  verifyUrl?: string;
  credentialId?: string;
  note?: string;
}

const credentialsEn: Credential[] = [
  {
    id: "bnsp-network-administrator",
    title: "Intermediate Network Administrator (Network Administrator Madya)",
    issuer: "BNSP, through LSP Universitas Bina Sarana Informatika",
    kind: "Certification",
    date: "2025-09-09",
    validUntil: "2028-09-09",
    image: "/certificates/bnsp-network-administrator.jpg",
    credentialId: "61100 2522 5 0002092 2025",
    note: "Certificate of competence in computer networking, covering nine units: network addressing, security and recovery design, wireless, switching, routing within and between autonomous systems, and security monitoring.",
  },
  {
    id: "toefl-prediction",
    title: "TOEFL Prediction Test: 640",
    issuer: "Language Institute, Universitas Bina Sarana Informatika",
    kind: "Test",
    date: "2026-03-01",
    image: "/certificates/toefl-prediction.jpg",
    note: "Listening 68, Structure and Written Expression 58, Reading 66. An institutional prediction test, not an official ETS score.",
  },
  {
    id: "ibm-granite-code",
    title: "Code Generation and Optimization Using IBM Granite",
    issuer: "IBM SkillsBuild",
    kind: "Course",
    date: "2025-07-11",
    image: "/certificates/ibm-granite-code.jpg",
    credentialId: "ALM-COURSE_4058913",
    note: "3 hours 30 minutes of learning.",
  },
  {
    id: "ibm-web-development-basics",
    title: "Web Development Basics",
    issuer: "IBM SkillsBuild",
    kind: "Course",
    date: "2025-07-12",
    image: "/certificates/ibm-web-development-basics.jpg",
    credentialId: "ALM-COURSE_4058937",
    note: "1 hour 40 minutes of learning.",
  },
  {
    id: "dicoding-generative-ai",
    title: "Belajar Penggunaan Generative AI",
    issuer: "Dicoding",
    kind: "Course",
    date: "2025-07-12",
    validUntil: "2028-07-12",
    image: "/certificates/dicoding-generative-ai.jpg",
    verifyUrl: "https://www.dicoding.com/certificates/53XEKEL5VXRN",
    credentialId: "53XEKEL5VXRN",
  },
  {
    id: "dicoding-dasar-web",
    title: "Belajar Dasar Pemrograman Web",
    issuer: "Dicoding",
    kind: "Course",
    date: "2025-07-12",
    validUntil: "2028-07-12",
    image: "/certificates/dicoding-dasar-web.jpg",
    verifyUrl: "https://www.dicoding.com/certificates/L4PQ2MRV2ZO1",
    credentialId: "L4PQ2MRV2ZO1",
  },
  {
    id: "dicoding-ai-praktis",
    title: "AI Praktis untuk Produktivitas",
    issuer: "Dicoding",
    kind: "Course",
    date: "2025-07-11",
    validUntil: "2028-07-11",
    image: "/certificates/dicoding-ai-praktis.jpg",
    verifyUrl: "https://www.dicoding.com/certificates/1RXYQNKGKZVM",
    credentialId: "1RXYQNKGKZVM",
  },
  {
    id: "cisco-exploring-networking",
    title: "Exploring Networking with Cisco Packet Tracer",
    issuer: "Cisco Networking Academy",
    kind: "Course",
    date: "2025-07-12",
    image: "/certificates/cisco-exploring-networking.jpg",
    credentialId: "53c07066-0652-42bb-98ce-919a523a308b",
  },
  {
    id: "cisco-getting-started-packet-tracer",
    title: "Getting Started with Cisco Packet Tracer",
    issuer: "Cisco Networking Academy",
    kind: "Course",
    date: "2025-07-12",
    image: "/certificates/cisco-getting-started-packet-tracer.jpg",
    credentialId: "99f43350-4483-4a7c-9a41-30e915e6b95b",
  },
  {
    id: "cisco-iot-packet-tracer",
    title: "Exploring Internet of Things with Cisco Packet Tracer",
    issuer: "Cisco Networking Academy",
    kind: "Course",
    date: "2025-07-12",
    image: "/certificates/cisco-iot-packet-tracer.jpg",
    credentialId: "54a86957-ccb3-4038-9547-f8926535246d",
  },
  {
    id: "cisco-packet-tracer-exam",
    title: "Introduction to Packet Tracer Exam",
    issuer: "Cisco Networking Academy",
    kind: "Course",
    date: "2025-07-12",
    image: "/certificates/cisco-packet-tracer-exam.jpg",
  },
  {
    id: "cisco-intro-cybersecurity",
    title: "Introduction to Cybersecurity",
    issuer: "Cisco Networking Academy",
    kind: "Course",
    date: "2024-11-11",
    image: "/certificates/cisco-intro-cybersecurity.jpg",
  },
  {
    id: "cisco-pcap-python",
    title: "PCAP: Programming Essentials in Python (course)",
    issuer: "Cisco Networking Academy with OpenEDG Python Institute",
    kind: "Course",
    date: "2023-07-24",
    image: "/certificates/cisco-pcap-python.jpg",
    note: "Course completion. This is not the PCAP certification exam.",
  },
  {
    id: "dicoding-java",
    title: "Memulai Pemrograman Dengan Java",
    issuer: "Dicoding",
    kind: "Course",
    date: "2023-06-21",
    validUntil: "2026-06-21",
    image: "/certificates/dicoding-java.jpg",
    verifyUrl: "https://www.dicoding.com/certificates/81P2357WNXOY",
    credentialId: "81P2357WNXOY",
  },
  {
    id: "ubsi-seminar-digital-transformation",
    title:
      "Seminar: Akselerasi Transformasi Digital untuk Mendukung Ekonomi Kreatif",
    issuer: "Universitas Bina Sarana Informatika",
    kind: "Seminar",
    date: "2022-11-17",
    image: "/certificates/ubsi-seminar-digital-transformation.jpg",
    note: "Attended as a participant.",
  },
];

const recognitionEn = [
  {
    title: "2nd place, Appropriate Technology (individual)",
    org: "Youth Scientific Paper Competition (LKIR) DKI Jakarta, Dinas Pemuda dan Olahraga DKI Jakarta",
    year: "2018",
  },
  {
    title: "Board member, Youth Science Club (KIR)",
    org: "Gelanggang Remaja Jakarta Pusat, 2019/2020 term",
    year: "2020",
  },
];

/** Indonesian, by id: only what is said differently. */
const credentialsId: Record<string, Partial<Credential>> = {
  "bnsp-network-administrator": {
    note: "Sertifikat kompetensi di bidang jaringan komputer, mencakup sembilan unit: pengalamatan jaringan, desain keamanan dan pemulihan, wireless, switching, routing di dalam dan antar autonomous system, serta pemantauan keamanan.",
  },
  "toefl-prediction": { note: "Listening 68, Structure and Written Expression 58, Reading 66. Tes prediksi dari institusi, bukan skor resmi ETS." },
  "ibm-granite-code": { note: "3 jam 30 menit pembelajaran." },
  "ibm-web-development-basics": { note: "1 jam 40 menit pembelajaran." },
  "cisco-pcap-python": { title: "PCAP: Programming Essentials in Python (kursus)", note: "Penyelesaian kursus. Ini bukan ujian sertifikasi PCAP." },
  "ubsi-seminar-digital-transformation": { note: "Hadir sebagai peserta." },
};

export const credentials: Credential[] = localized(
  credentialsEn,
  credentialsEn.map((c) => ({ ...c, ...credentialsId[c.id] })),
);

const recognitionId = [
  { title: "Juara 2, Teknologi Tepat Guna (perorangan)", org: "Lomba Karya Ilmiah Remaja (LKIR) DKI Jakarta, Dinas Pemuda dan Olahraga DKI Jakarta" },
  { title: "Pengurus, Kelompok Ilmiah Remaja (KIR)", org: "Gelanggang Remaja Jakarta Pusat, periode 2019/2020" },
];

/** Listed as text: the original documents carry personal details. */
export const recognition = localized(recognitionEn, merge(recognitionEn, recognitionId));

export const credentialKinds: CredentialKind[] = [
  "Certification",
  "Test",
  "Course",
  "Seminar",
];

export function formatMonth(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(dayFirstLocale(), {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
