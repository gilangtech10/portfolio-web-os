"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { articles } from "@/content/journal";
import { experience, skillGroups } from "@/content/resume";
import { useOS, useSettings, wallpapers, type Win, type ThemePref, type WallpaperId } from "../store";
import { launcherApps, type AppId } from "../meta";
import { openProject } from "../finder/files";
import { openArticle } from "./JournalApp";
import { newBrowserTab, openUrl, resolveInput } from "./browser/store";

type Line = { id: number; node: ReactNode };

const APPS: AppId[] = launcherApps;

const HELP: [string, string][] = [
  ["help", "show this list"],
  ["whoami", "who is behind this desktop"],
  ["about", "a short bio"],
  ["neofetch", "system info, but make it personal"],
  ["skills", "tech I use day to day"],
  ["experience", "career timeline"],
  ["projects", "list case studies"],
  ["project <slug>", "open a case study"],
  ["blog", "list journal articles"],
  ["read <slug>", "open an article"],
  ["open <app>", `launch an app (${APPS.join(", ")})`],
  ["browse <url|words>", "open a website or search the web"],
  ["contact", "how to reach me"],
  ["mail [subject]", "compose a message"],
  ["theme <light|dark|auto>", "switch appearance"],
  ["wallpaper [name]", "list or change wallpaper"],
  ["ls · cat <file> · echo · date · history · clear · exit", "the usual suspects"],
];

const COMMANDS = ["help", "whoami", "about", "neofetch", "skills", "experience", "projects", "project", "blog", "read", "open", "browse", "contact", "mail", "theme", "wallpaper", "ls", "cat", "echo", "date", "history", "clear", "exit", "sudo"];

const FILES: Record<string, string> = {
  "about.txt": profile.bio.join("\n\n"),
  "now.md": profile.now.map((n) => `- ${n.label}: ${n.value}`).join("\n"),
  "contact.vcf": `BEGIN:VCARD\nFN:${profile.name}\nTITLE:${profile.role}\nEMAIL:${profile.email}\nADR:${profile.location}\nEND:VCARD`,
  ".gitconfig": `[alias]\n  st = status\n  ship = !npm run typecheck && npm run lint && git push`,
};

function commonPrefix(words: string[]) {
  let p = words[0] ?? "";
  for (const w of words) while (!w.startsWith(p)) p = p.slice(0, -1);
  return p;
}

let lineId = 0;
const L = (node: ReactNode): Line => ({ id: lineId++, node });

const accentText = "text-[#3ef08a]";
const dim = "text-[#8e8e93]";

function Neofetch() {
  const rows: [string, string][] = [
    ["OS", `${profile.osName} 26.1 (Jakarta)`],
    ["Host", profile.role],
    ["Uptime", "6+ years in IT (since 2020)"],
    ["Shell", "PowerShell + Git Bash"],
    ["Editor", "VS Code"],
    ["Languages", "TypeScript, JavaScript, Python, SQL"],
    ["Frameworks", "Next.js, React, MedusaJS"],
    ["Databases", "PostgreSQL, Redis, MySQL"],
    ["Infra", "Linux VPS, Nginx, PM2, Cloudflare R2"],
    ["Location", `${profile.location} (${profile.timezoneLabel})`],
    ["Status", profile.availability],
  ];
  return (
    <div className="flex gap-6 py-1">
      <pre className={`${accentText} hidden leading-tight sm:block`}>{`      ___
     /\\  \\
    /::\\  \\      _____
   /:/\\:\\  \\    /::\\  \\
  /::\\~\\:\\  \\  /:/\\:\\  \\
 /:/\\:\\ \\:\\__\\/:/  \\:\\__\\
 \\/__\\:\\/:/  /\\:\\  /:/  /
      \\::/  /  \\:\\/:/  /
      /:/  /    \\::/  /
     /:/  /      \\/__/
     \\/__/   ${profile.initials}`}</pre>
      <div>
        <div className={`${accentText} font-bold`}>{profile.handle}@jakarta</div>
        <div className={dim}>-----------</div>
        {rows.map(([k, v]) => (
          <div key={k}>
            <span className={`${accentText} font-semibold`}>{k}</span>: {v}
          </div>
        ))}
        <div className="mt-2 flex gap-0">
          {["#ff5f57", "#febc2e", "#28c840", "#0a84ff", "#a550a7", "#5ac8fa", "#e5e5e7"].map((c) => (
            <span key={c} className="inline-block h-3 w-5" style={{ background: c }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function TerminalApp({ win }: { win: Win }) {
  const [lines, setLines] = useState<Line[]>(() => [
    L(<span className={dim}>Last login: {"Wed Dec  2 09:41:00"} on ttys001</span>),
    L(
      <span>
        Welcome to <span className={accentText}>{profile.osName}</span>. Type <span className="text-[#ffd60a]">help</span> to see what you can do.
      </span>,
    ),
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIndex, setHIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const focusedId = useOS((s) => s.focusedId);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  useEffect(() => {
    if (focusedId === win.id) inputRef.current?.focus({ preventScroll: true });
  }, [focusedId, win.id]);

  function print(...nodes: ReactNode[]) {
    return nodes.map((n) => L(n));
  }

  function run(raw: string): Line[] | "clear" {
    const [cmd, ...args] = raw.trim().split(/\s+/);
    const arg = args.join(" ");
    const os = useOS.getState();
    const settings = useSettings.getState();
    switch ((cmd || "").toLowerCase()) {
      case "":
        return [];
      case "help":
        return print(
          ...HELP.map(([c, d]) => (
            <div key={c} className="flex gap-3">
              <span className="w-56 shrink-0 text-[#ffd60a]">{c}</span>
              <span className={dim}>{d}</span>
            </div>
          )),
        );
      case "whoami":
        return print(`${profile.name}, ${profile.role}, ${profile.location}.`, <span className={dim}>{profile.headline}</span>);
      case "about":
        return print(profile.bio[0], profile.bio[1]);
      case "neofetch":
        return print(<Neofetch />);
      case "skills":
        return print(
          ...skillGroups.map((g) => (
            <div key={g.name}>
              <span className={`${accentText} inline-block w-32`}>{g.name}</span>
              {g.items.join(" · ")}
            </div>
          )),
        );
      case "experience":
        return print(
          ...experience.map((x) => (
            <div key={x.company + x.start}>
              <span className={dim}>{`${x.start}–${x.end}`.padEnd(14, " ")}</span>
              <span className="text-[#ffd60a]">{x.role}</span> @ {x.company}
            </div>
          )),
        );
      case "projects":
      case "ls-projects":
        return print(
          ...projects.map((p) => (
            <div key={p.slug}>
              <span className={`${accentText} inline-block w-28`}>{p.slug}</span>
              <span className="inline-block w-32">{p.category}</span>
              <span className={dim}>{p.tagline}</span>
            </div>
          )),
          <span className={dim}>Run `project &lt;slug&gt;` to open one.</span>,
        );
      case "project": {
        const p = projects.find((x) => x.slug === arg.toLowerCase());
        if (!p) return print(<span className="text-[#ff453a]">project: no such project “{arg}”. Try `projects`.</span>);
        openProject(p.slug);
        return print(`Opening ${p.name}…`);
      }
      case "blog":
        return print(
          ...articles.map((a) => (
            <div key={a.slug}>
              <span className={dim}>{a.date} </span>
              <span className={accentText}>{a.slug}</span>  {a.title}
            </div>
          )),
          <span className={dim}>Run `read &lt;slug&gt;` to open one.</span>,
        );
      case "read": {
        const a = articles.find((x) => x.slug === arg.toLowerCase());
        if (!a) return print(<span className="text-[#ff453a]">read: no such article “{arg}”. Try `blog`.</span>);
        openArticle(a.slug);
        return print(`Opening “${a.title}”…`);
      }
      case "open": {
        const app = arg.toLowerCase() as AppId;
        if (!APPS.includes(app)) return print(<span className="text-[#ff453a]">open: unknown app “{arg}”. Available: {APPS.join(", ")}</span>);
        os.open(app);
        return print(`Launching ${app}…`);
      }
      case "browse": {
        if (!arg) newBrowserTab();
        else openUrl(resolveInput(arg));
        return print(arg ? `Opening ${arg} in Browser…` : "Opening Browser…");
      }
      case "contact":
        return print(
          <div>
            <span className={accentText}>email</span>    {profile.email}
          </div>,
          ...profile.socials.map((s) => (
            <div key={s.label}>
              <span className={`${accentText} inline-block w-20`}>{s.label.toLowerCase()}</span>
              {s.handle}
            </div>
          )),
          <span className={dim}>Or type `mail` to write to me right here.</span>,
        );
      case "mail":
        os.open("mail", `compose:${arg}`);
        return print("Opening a new message…");
      case "theme": {
        const t = arg as ThemePref;
        if (!["light", "dark", "auto"].includes(t)) return print(`Current theme: ${settings.theme}. Usage: theme <light|dark|auto>`);
        settings.update({ theme: t });
        return print(`Appearance set to ${t}.`);
      }
      case "wallpaper": {
        if (!arg) return print(...wallpapers.map((w) => `${w.id === settings.wallpaper ? "●" : "○"} ${w.id.padEnd(14, " ")} ${w.note}`));
        const w = wallpapers.find((x) => x.id === arg.toLowerCase());
        if (!w) return print(<span className="text-[#ff453a]">wallpaper: unknown “{arg}”.</span>);
        settings.update({ wallpaper: w.id as WallpaperId });
        return print(`Wallpaper changed to ${w.name}.`);
      }
      case "ls":
        return print(
          <div className="flex flex-wrap gap-x-6">
            <span className="text-[#5ac8fa]">projects/</span>
            <span className="text-[#5ac8fa]">journal/</span>
            {Object.keys(FILES).map((f) => (
              <span key={f}>{f}</span>
            ))}
            <span>resume.pdf</span>
          </div>,
        );
      case "cat": {
        if (arg === "resume.pdf") {
          os.open("resume");
          return print(<span className={dim}>Binary file. Opened Résumé instead.</span>);
        }
        const f = FILES[arg];
        if (!f) return print(<span className="text-[#ff453a]">cat: {arg || "(missing file)"}: No such file or directory</span>);
        return print(<pre className="whitespace-pre-wrap">{f}</pre>);
      }
      case "echo":
        return print(arg);
      case "date":
        return print(new Date().toString());
      case "history":
        return print(...history.map((h, i) => `${String(i + 1).padStart(4, " ")}  ${h}`));
      case "clear":
        return "clear";
      case "exit":
        setTimeout(() => os.close(win.id), 150);
        return print("logout");
      case "sudo":
        return print(<span className="text-[#ff453a]">Nice try. This incident will be reported to /dev/null.</span>);
      case "rm":
        return print(<span className="text-[#ff453a]">rm: permission denied. The portfolio stays.</span>);
      case "coffee":
        return print("☕ Brewing… done. Productivity +12%.");
      default:
        return print(<span>zsh: command not found: {cmd}. Type <span className="text-[#ffd60a]">help</span>.</span>);
    }
  }

  function submit() {
    const raw = input;
    const echo = L(
      <span>
        <span className={accentText}>{profile.handle}@jakarta</span> <span className="text-[#5ac8fa]">~</span> % {raw}
      </span>,
    );
    const out = run(raw);
    if (raw.trim()) setHistory((h) => [...h, raw]);
    setHIndex(null);
    setInput("");
    if (out === "clear") setLines([]);
    else setLines((ls) => [...ls, echo, ...out]);
  }

  function complete() {
    const parts = input.split(" ");
    if (parts.length === 1) {
      const m = COMMANDS.filter((c) => c.startsWith(parts[0]));
      if (m.length === 1) setInput(m[0] + " ");
      else if (m.length > 1) {
        const prefix = commonPrefix(m);
        if (prefix.length > parts[0].length) setInput(prefix);
        else setLines((ls) => [...ls, L(<span className={dim}>{m.join("  ")}</span>)]);
      }
      return;
    }
    const pool =
      parts[0] === "project" ? projects.map((p) => p.slug) : parts[0] === "read" ? articles.map((a) => a.slug) : parts[0] === "open" ? APPS : parts[0] === "cat" ? [...Object.keys(FILES), "resume.pdf"] : parts[0] === "wallpaper" ? wallpapers.map((w) => w.id) : parts[0] === "theme" ? ["light", "dark", "auto"] : [];
    const m = pool.filter((c) => c.startsWith(parts[1] ?? ""));
    if (m.length === 1) setInput(`${parts[0]} ${m[0]}`);
    else if (m.length > 1) {
      const prefix = commonPrefix(m);
      if (prefix.length > (parts[1] ?? "").length) setInput(`${parts[0]} ${prefix}`);
      else setLines((ls) => [...ls, L(<span className={dim}>{m.join("  ")}</span>)]);
    }
  }

  return (
    <div className="os-scroll h-full cursor-text bg-[#141416]/[.97] p-4 font-mono text-[12.5px] leading-relaxed text-[#e5e5e7]" onClick={() => inputRef.current?.focus()}>
      {lines.map((l) => (
        <div key={l.id} className="selectable whitespace-pre-wrap break-words">
          {l.node}
        </div>
      ))}
      <div className="flex items-center gap-2" ref={endRef}>
        <span className="shrink-0">
          <span className={accentText}>{profile.handle}@jakarta</span> <span className="text-[#5ac8fa]">~</span> %
        </span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          aria-label="Terminal input"
          className="min-w-0 flex-1 bg-transparent text-[#e5e5e7] caret-[#3ef08a] outline-none"
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
            else if (e.key === "Tab") {
              e.preventDefault();
              complete();
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              if (!history.length) return;
              const i = hIndex === null ? history.length - 1 : Math.max(0, hIndex - 1);
              setHIndex(i);
              setInput(history[i]);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              if (hIndex === null) return;
              const i = hIndex + 1;
              if (i >= history.length) {
                setHIndex(null);
                setInput("");
              } else {
                setHIndex(i);
                setInput(history[i]);
              }
            } else if (e.key === "l" && e.ctrlKey) {
              e.preventDefault();
              setLines([]);
            }
          }}
        />
      </div>
    </div>
  );
}
