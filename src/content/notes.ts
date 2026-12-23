import { profile } from "./profile";
import { perLang, t } from "@/lib/i18n";

/** The owner's notes in the Notes app: pinned and read-only. A visitor writes their own next to them. */
export interface SeedNote {
  id: string;
  title: string;
  snippet: string;
  html: string;
}

const list = (items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;

// Built once per language from content that is itself in two languages.
export const seedNotes: SeedNote[] = perLang(() => [
  {
    id: "welcome",
    title: t("Welcome", "Selamat datang"),
    snippet: t("About this portfolio and its main sections.", "Tentang portofolio ini dan bagian utamanya."),
    html: t(
      `<h1>Welcome</h1>
<p>The pinned notes contain information about me and my work. You can also write your own notes here. They are saved only in this browser and are not visible to anyone else.</p>
<h2>Main sections</h2>
${list(["<b>Resume</b>: work experience, skills and education", "<b>Projects</b>: case studies with scope, responsibilities and results", "<b>Cryptography</b>: an interactive demo of common encryption methods", "<b>Mail</b>: contact me about a role or a project"])}
<h2>Keyboard shortcuts</h2>
${list(["⌘K or Ctrl K: search the site", "Space: preview the selected file", "Ctrl ↑: show all open windows"])}`,
      `<h1>Selamat datang</h1>
<p>Catatan yang disematkan berisi informasi tentang saya dan pekerjaan saya. Anda juga dapat menulis catatan sendiri di sini. Catatan Anda hanya tersimpan di browser ini dan tidak dapat dilihat orang lain.</p>
<h2>Bagian utama</h2>
${list(["<b>CV</b>: pengalaman kerja, keahlian, dan pendidikan", "<b>Proyek</b>: studi kasus berisi ruang lingkup, tanggung jawab, dan hasil", "<b>Kriptografi</b>: demo interaktif metode enkripsi yang umum digunakan", "<b>Mail</b>: hubungi saya mengenai posisi atau proyek"])}
<h2>Shortcut keyboard</h2>
${list(["⌘K atau Ctrl K: mencari di seluruh situs", "Spasi: pratinjau file yang dipilih", "Ctrl ↑: menampilkan semua window yang terbuka"])}`,
    ),
  },
  {
    id: "now",
    title: t("Current work", "Pekerjaan saat ini"),
    snippet: profile.now[0].value,
    html: `<h1>${t("Current work", "Pekerjaan saat ini")}</h1>${list(profile.now.map((n) => `<b>${n.label}</b>: ${n.value}`))}<p>${profile.availabilityDetail}.</p>`,
  },
  {
    id: "principles",
    title: t("Working approach", "Cara kerja"),
    snippet: profile.principles[0].title,
    html: `<h1>${t("Working approach", "Cara kerja")}</h1>${profile.principles.map((p) => `<h2>${p.title}</h2><p>${p.body}</p>`).join("")}`,
  },
]);
