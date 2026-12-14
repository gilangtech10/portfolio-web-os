import { profile } from "./profile";

/** The owner's notes in the Notes app: pinned and read-only. A visitor writes their own next to them. */
export interface SeedNote {
  id: string;
  title: string;
  snippet: string;
  html: string;
}

const list = (items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;

export const seedNotes: SeedNote[] = [
  {
    id: "welcome",
    title: "Welcome 👋",
    snippet: "These notes are mine. Yours go next to them.",
    html: `<h1>Welcome 👋</h1>
<p>These notes are mine. Yours go next to them: press the pencil and start typing. They are saved in this browser only, so I can't read them.</p>
<h2>Worth a look</h2>
${list(["<b>Projects</b>: what I built, why, and which parts were hard", "<b>Cryptography</b>: encrypt a message and follow every step", "<b>Terminal</b>: type <i>help</i> and see what happens", "<b>Mail</b>: say hello, or ask me anything"])}
<h2>Handy keys</h2>
${list(["⌘K or Ctrl K searches everything", "Space looks inside a file without opening it", "Ctrl ↑ shows all windows side by side"])}`,
  },
  {
    id: "now",
    title: "What I'm working on",
    snippet: profile.now[0].value,
    html: `<h1>What I'm working on</h1>${list(profile.now.map((n) => `<b>${n.label}</b>: ${n.value}`))}<p>${profile.availabilityDetail}.</p>`,
  },
  {
    id: "principles",
    title: "How I work",
    snippet: profile.principles[0].title,
    html: `<h1>How I work</h1>${profile.principles.map((p) => `<h2>${p.title}</h2><p>${p.body}</p>`).join("")}`,
  },
];
