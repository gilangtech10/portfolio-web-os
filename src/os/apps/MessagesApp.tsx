"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { create } from "zustand";
import { answerTo, answers, greeting, noAnswer, type Card } from "@/content/messages";
import { profile } from "@/content/profile";
import { STATUS_COLOR, getProject, statusLabel } from "@/content/projects";
import { ProjectIcon } from "../finder/FileIcon";
import { openProject } from "../finder/files";
import { formatTime, prefersLessMotion, useMediaQuery } from "../hooks";
import { AppIcon, I } from "../icons";
import { useOS, useSettings } from "../store";
import { Avatar, Sidebar } from "../ui";
import { openUrl } from "./browser/store";
import { t } from "@/lib/i18n";

/* ───────────────────────── The conversation ───────────────────────── */

/** `forward`: what the visitor wrote, to take along to Mail. */
type Content = { text: string } | { card: Card } | { forward: string };
type Message = Content & { id: number; mine: boolean; at: number };

interface Chat {
  messages: Message[];
  typing: boolean;
  /** Answers that were given, so their questions aren't offered again. */
  asked: string[];
}

let lastId = 0;
const message = (mine: boolean, content: Content): Message => ({ ...content, id: ++lastId, mine, at: Date.now() });

/** Kept while the page is open, also when the window is closed. */
const useChat = create<Chat>(() => ({ messages: greeting.map((text) => message(false, { text })), typing: false, asked: [] }));

const push = (m: Message) => useChat.setState((s) => ({ messages: [...s.messages, m] }));
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Answers come one after the other, each after the dots. */
let queue: Promise<void> = Promise.resolve();

function reply(contents: Content[]) {
  queue = queue.then(async () => {
    await wait(350);
    for (const c of contents) {
      if ("text" in c) {
        useChat.setState({ typing: true });
        await wait(Math.min(1500, 450 + c.text.length * 9));
        useChat.setState({ typing: false });
      }
      push(message(false, c));
      await wait(180);
    }
  });
}

function send(text: string) {
  push(message(true, { text }));
  const found = answerTo(text);
  if (!found) return reply([...noAnswer.map((line) => ({ text: line })), { forward: text }]);
  useChat.setState((s) => ({ asked: [...s.asked, found.id] }));
  reply([...found.say.map((line) => ({ text: line })), ...(found.card ? [{ card: found.card }] : [])]);
}

/** Starts an email with what was written here, after anything that was already in the draft. */
function sendByMail(text: string) {
  const { draft, update } = useSettings.getState();
  const before = draft?.message.trim();
  update({ draft: { name: "", email: "", subject: "", ...draft, message: !before ? text : before.includes(text) ? before : `${before}\n\n${text}`, updatedAt: new Date().toISOString() } });
  useOS.getState().open("mail", `compose:${t("A question from your portfolio", "Pertanyaan dari portofolio Anda")}`);
}

/* ───────────────────────── Bubbles ───────────────────────── */

const THEIRS = "bg-[#e9e9eb] text-[#1d1d1f] dark:bg-[#3a3a3d] dark:text-white";
const MINE = "bg-[#0a7cff] text-white";

function Tail({ mine }: { mine: boolean }) {
  return (
    <svg viewBox="0 0 12 16" width="12" height="16" aria-hidden className={`absolute bottom-0 ${mine ? "-right-[5px] text-[#0a7cff]" : "-left-[5px] -scale-x-100 text-[#e9e9eb] dark:text-[#3a3a3d]"}`}>
      <path d="M0 0h6c0 7 1 12 6 15-5 1.5-9 .5-12-3z" fill="currentColor" />
    </svg>
  );
}

function CardView({ icon, title, text, action, onClick }: { icon: ReactNode; title: string; text: ReactNode; action: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-64 max-w-full items-center gap-3 rounded-[18px] border border-line bg-win p-2.5 text-left shadow-[0_1px_5px_rgba(0,0,0,.08)] hover:bg-hover active:opacity-70">
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13.5px] font-semibold text-fg">{title}</span>
        <span className="line-clamp-2 text-[12px] leading-snug text-muted">{text}</span>
      </span>
      <span className="shrink-0 text-[12.5px] font-semibold text-accent">{action}</span>
    </button>
  );
}

function CardFor({ card }: { card: Card }) {
  const os = useOS.getState();
  switch (card.kind) {
    case "project": {
      const p = getProject(card.slug)!;
      return (
        <CardView
          icon={<ProjectIcon project={p} size={42} />}
          title={p.name}
          text={
            <>
              <span className="mr-1 inline-block size-2 rounded-full" style={{ background: STATUS_COLOR[p.status] }} />
              {statusLabel(p.status)} · {p.category}
            </>
          }
          action={t("Read", "Baca")}
          onClick={() => openProject(p.slug)}
        />
      );
    }
    case "app":
      return <CardView icon={<AppIcon app={card.app} size={42} />} title={card.title} text={card.text} action={t("Open", "Buka")} onClick={() => os.open(card.app)} />;
    case "link":
      return <CardView icon={<AppIcon app="browser" size={42} />} title={card.title} text={card.text} action={t("Open", "Buka")} onClick={() => openUrl(card.url, card.title)} />;
    case "cv":
      return <CardView icon={<AppIcon app="resume" size={42} />} title={t("Resume.pdf", "CV.pdf")} text={t("PDF document", "Dokumen PDF")} action={t("Open", "Buka")} onClick={() => window.open(profile.resumePdf, "_blank", "noopener")} />;
    case "mail":
      return <CardView icon={<AppIcon app="mail" size={42} />} title={t(`Write to ${profile.firstName}`, `Tulis ke ${profile.firstName}`)} text={card.subject} action={t("Write", "Tulis")} onClick={() => os.open("mail", `compose:${card.subject}`)} />;
  }
}

function Bubble({ m, last }: { m: Message; last: boolean }) {
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 14, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 480, damping: 34 }}
      className={`flex ${m.mine ? "origin-bottom-right justify-end" : "origin-bottom-left"} ${last ? "mb-2.5" : "mb-[3px]"}`}
    >
      {"text" in m ? (
        <div className={`selectable relative max-w-[76%] rounded-[18px] px-3.5 py-[7px] text-[14px] leading-[1.38] break-words whitespace-pre-wrap pointer-coarse:text-[16px] ${m.mine ? MINE : THEIRS}`}>
          <span className="sr-only">{m.mine ? t("You: ", "Anda: ") : `${profile.firstName}: `}</span>
          {m.text}
          {last && <Tail mine={m.mine} />}
        </div>
      ) : "card" in m ? (
        <CardFor card={m.card} />
      ) : (
        <CardView icon={<AppIcon app="mail" size={42} />} title={t("Send it by Mail", "Kirim lewat Mail")} text={`“${m.forward}”`} action={t("Send", "Kirim")} onClick={() => sendByMail(m.forward)} />
      )}
    </motion.li>
  );
}

const Dots = () => (
  <motion.li key="typing" aria-hidden initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0 } }} className="mb-2.5 flex origin-bottom-left">
    <span className={`relative flex items-center gap-1 rounded-[18px] px-3.5 py-3 ${THEIRS}`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className="typing-dot size-[7px] rounded-full bg-[#8e8e93]" style={{ animationDelay: `${i * 0.18}s` }} />
      ))}
      <Tail mine={false} />
    </span>
  </motion.li>
);

/* ───────────────────────── The window ───────────────────────── */

const time = (ms: number) => formatTime(new Date(ms));

export function MessagesApp() {
  const { messages, typing, asked } = useChat();
  const [draft, setDraft] = useState("");
  const phone = useMediaQuery("(max-width: 767px)");
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const questions = answers.filter((a) => a.question && !asked.includes(a.id));
  const latest = messages[messages.length - 1];

  // Opened: the badge on the icon goes.
  useEffect(() => {
    // Nothing asked yet, and the greeting is in the other language: start again in this one.
    const chat = useChat.getState();
    if (chat.messages.length === greeting.length && chat.messages.some((m, i) => "text" in m && m.text !== greeting[i])) {
      useChat.setState({ messages: greeting.map((text) => message(false, { text })), asked: [] });
    }
    if (!useSettings.getState().messagesRead) useSettings.getState().update({ messagesRead: true });
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  }, []);

  const opened = useRef(false);
  useLayoutEffect(() => {
    const el = scroller.current!;
    el.scrollTo({ top: el.scrollHeight, behavior: opened.current && !prefersLessMotion() ? "smooth" : "instant" });
    opened.current = true;
  }, [messages.length, typing]);

  function submit(text: string) {
    const said = text.trim();
    if (!said) return;
    setDraft("");
    send(said);
  }

  return (
    <div className="@container flex h-full">
      <Sidebar className="w-60! pt-0! @max-2xl:hidden">
        <div data-titlebar className="-mx-2 -mb-3 h-11 shrink-0" />
        <div aria-current className="flex items-center gap-2.5 rounded-xl bg-[#0a7cff] p-2 text-white">
          <Avatar size={42} className="rounded-full!" />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <span className="min-w-0 flex-1 truncate text-[13px] font-bold">{profile.name}</span>
              <span className="text-[11px] opacity-80">{time(latest.at)}</span>
            </div>
            <div className="line-clamp-2 text-[12px] leading-snug opacity-85">{"text" in latest ? latest.text : "card" in latest ? t("Something to open", "Ada yang bisa dibuka") : t("Send it by Mail", "Kirim lewat Mail")}</div>
          </div>
        </div>
        <p className="mt-auto px-2 text-[11px] leading-relaxed text-muted">{t("Automatic replies to common questions. Your messages are not sent or saved.", "Balasan otomatis untuk pertanyaan umum. Pesan Anda tidak dikirim atau disimpan.")}</p>
      </Sidebar>

      <div className="flex min-w-0 flex-1 flex-col">
        <div data-titlebar className="flex h-13 shrink-0 items-center gap-2.5 border-b border-line px-4 @max-2xl:md:pl-23 @max-2xl:md:pointer-coarse:pl-28">
          <Avatar size={30} className="rounded-full!" />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[13.5px] font-bold text-fg">{profile.name}</div>
            <div className="text-[11.5px] text-muted">{t("Automatic replies", "Balasan otomatis")}</div>
          </div>
          <button onClick={() => useOS.getState().open("mail", `compose:${t("Message from your portfolio", "Pesan dari portofolio Anda")}`)} className="capsule ml-auto shrink-0 px-3 py-1 text-[12.5px] font-medium text-fg hover:bg-hover">
            {t("Write an Email", "Kirim Email")}
          </button>
        </div>

        <div ref={scroller} className="os-scroll min-h-0 flex-1 px-4 pt-3">
          <p className="mb-3 text-center text-[11px] text-faint">
            <b className="font-semibold">{t("Today", "Hari ini")}</b> {time(messages[0].at)}
          </p>
          <ul role="log" aria-label={t(`Conversation with ${profile.name}`, `Percakapan dengan ${profile.name}`)}>
            <AnimatePresence initial={false}>
              {messages.map((m, i) => (
                <Bubble key={m.id} m={m} last={messages[i + 1]?.mine !== m.mine} />
              ))}
              {typing && <Dots />}
            </AnimatePresence>
          </ul>
        </div>

        {questions.length > 0 && (
          <div className="flex shrink-0 gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none]" role="group" aria-label={t("Questions to ask", "Pertanyaan yang bisa diajukan")}>
            {questions.map((a) => (
              <button key={a.id} onClick={() => submit(a.question!)} className="shrink-0 rounded-full border border-[#0a7cff]/45 px-3 py-1 text-[12.5px] font-medium text-[#0a6ee0] hover:bg-[#0a7cff]/10 active:opacity-60 pointer-coarse:py-1.5 pointer-coarse:text-[14px] dark:text-[#5fb0ff]">
                {a.question}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(draft);
          }}
          className={`flex shrink-0 items-center px-4 pt-1 ${phone ? "pb-[max(30px,calc(env(safe-area-inset-bottom)+16px))]" : "pb-3.5"}`}
        >
          <div className="flex min-w-0 flex-1 items-center rounded-full border border-line-strong py-[3px] pr-[3px] pl-3.5 focus-within:border-[#0a7cff]/60">
            <input
              ref={input}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t("Message", "Pesan")}
              aria-label={t("Message", "Pesan")}
              maxLength={400}
              autoComplete="off"
              enterKeyHint="send"
              className="h-[26px] min-w-0 flex-1 bg-transparent text-[14px] text-fg outline-none placeholder:text-faint pointer-coarse:h-8 pointer-coarse:text-[16px]"
            />
            <button type="submit" aria-label={t("Send", "Kirim")} className={`grid size-[26px] shrink-0 place-items-center rounded-full bg-[#0a7cff] text-white transition pointer-coarse:size-8 ${draft.trim() ? "" : "pointer-events-none scale-75 opacity-0"}`}>
              <I.arrowUp size={16} strokeWidth={2.6} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
