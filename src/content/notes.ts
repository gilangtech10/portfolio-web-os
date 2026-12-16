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
    title: t("Welcome 👋", "Selamat datang 👋"),
    snippet: t("These notes are mine. Yours go next to them.", "Catatan ini milik saya. Catatan Anda ada di sebelahnya."),
    html: t(
      `<h1>Welcome 👋</h1>
<p>These notes are mine. Yours go next to them: press the pencil and start typing. They are saved in this browser only, so I can't read them.</p>
<h2>Worth a look</h2>
${list(["<b>Projects</b>: what I built, why, and which parts were hard", "<b>Cryptography</b>: encrypt a message and follow every step", "<b>Terminal</b>: type <i>help</i> and see what happens", "<b>Mail</b>: say hello, or ask me anything"])}
<h2>Handy keys</h2>
${list(["⌘K or Ctrl K searches everything", "Space looks inside a file without opening it", "Ctrl ↑ shows all windows side by side"])}`,
      `<h1>Selamat datang 👋</h1>
<p>Catatan ini milik saya. Catatan Anda ada di sebelahnya: tekan ikon pensil dan mulai mengetik. Catatan hanya tersimpan di browser ini, jadi saya tidak bisa membacanya.</p>
<h2>Layak dilihat</h2>
${list(["<b>Proyek</b>: apa yang saya bangun, alasannya, dan bagian mana yang sulit", "<b>Kriptografi</b>: enkripsi pesan dan ikuti setiap langkahnya", "<b>Terminal</b>: ketik <i>help</i> dan lihat hasilnya", "<b>Mail</b>: sapa saya, atau tanyakan apa saja"])}
<h2>Shortcut berguna</h2>
${list(["⌘K atau Ctrl K untuk mencari apa saja", "Spasi untuk melihat isi file tanpa membukanya", "Ctrl ↑ menampilkan semua window berdampingan"])}`,
    ),
  },
  {
    id: "now",
    title: t("What I'm working on", "Yang sedang saya kerjakan"),
    snippet: profile.now[0].value,
    html: `<h1>${t("What I'm working on", "Yang sedang saya kerjakan")}</h1>${list(profile.now.map((n) => `<b>${n.label}</b>: ${n.value}`))}<p>${profile.availabilityDetail}.</p>`,
  },
  {
    id: "principles",
    title: t("How I work", "Cara saya bekerja"),
    snippet: profile.principles[0].title,
    html: `<h1>${t("How I work", "Cara saya bekerja")}</h1>${profile.principles.map((p) => `<h2>${p.title}</h2><p>${p.body}</p>`).join("")}`,
  },
]);
