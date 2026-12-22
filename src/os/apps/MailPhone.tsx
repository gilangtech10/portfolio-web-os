"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { inbox } from "@/content/mail";
import { profile } from "@/content/profile";
import type { MailMessage } from "@/content/types";
import { useContactForm, type ContactValues } from "@/components/useContactForm";
import { I } from "../icons";
import { IOS_EASE } from "../mobile/gesture";
import { navBack } from "../mobile/history";
import { useLift } from "../mobile/Lift";
import { LargeTitle } from "../mobile/List";
import { SwipeRow } from "../mobile/SwipeRow";
import { useOS, useSettings } from "../store";
import { Avatar } from "../ui";
import { dayFirstLocale, t } from "@/lib/i18n";

/* Mail on the phone: the list, a screen per message, and a sheet to write one. */

type Box = "inbox" | "drafts" | "sent";
const BOXES: { id: Box; readonly label: string; icon: ReactNode }[] = [
  { id: "inbox", get label() { return t("Inbox", "Inbox"); }, icon: <I.inbox size={17} /> },
  { id: "drafts", get label() { return t("Drafts", "Draft"); }, icon: <I.file size={17} /> },
  { id: "sent", get label() { return t("Sent", "Terkirim"); }, icon: <I.send size={17} /> },
];

const compose = (subject = "") => useOS.getState().open("mail", `compose:${subject}`);
const openMessage = (id: string, title: string) => useOS.getState().open("message", id, title);

const subjectOf = (m: MailMessage) => m.onPhone?.subject ?? m.subject;

/** Messages that were opened on this visit: their dot is gone. */
const read = new Set<string>();

function Row({ from, when, subject, preview, unread, onClick, onRead }: { from: string; when: string; subject: string; preview: string; unread?: boolean; onClick: () => void; onRead?: () => void }) {
  const reply = () => compose(`Re: ${subject}`);
  const mark = unread ? t("Mark as Read", "Tandai Dibaca") : t("Mark as Unread", "Tandai Belum Dibaca");
  const hold = useLift(() => [
    { label: t("Open", "Buka"), icon: <I.mail size={18} />, run: onClick },
    ...(onRead
      ? [
          { label: t("Reply", "Balas"), icon: <I.reply size={18} />, run: reply },
          { label: mark, icon: unread ? <I.check size={18} /> : <I.inbox size={18} />, run: onRead },
        ]
      : []),
  ]);
  const row = (
    <button {...hold} onClick={onClick} className="no-callout relative block w-full pl-9 text-left active:bg-hover">
      {unread && <span aria-label={t("Unread", "Belum dibaca")} className="absolute top-[19px] left-3.5 size-2.5 rounded-full bg-accent" />}
      <span className="block border-b border-line py-3 pr-4">
        <span className="flex items-baseline gap-2">
          <span className="min-w-0 flex-1 truncate text-[17px] font-semibold text-fg">{from}</span>
          <span className="flex shrink-0 items-center gap-1 text-[14px] text-muted">
            {when} <I.chevronRight size={13} strokeWidth={2.4} className="text-faint" />
          </span>
        </span>
        <span className="block truncate text-[15px] text-fg">{subject}</span>
        <span className="line-clamp-2 text-[15px] leading-snug text-muted">{preview}</span>
      </span>
    </button>
  );
  if (!onRead) return row;
  return (
    <SwipeRow
      className="[--row:var(--win)]"
      leading={{ label: mark, icon: unread ? <I.check size={22} strokeWidth={2.4} /> : <I.mail size={22} />, color: "#0a84ff", run: onRead }}
      trailing={[{ label: t("Reply", "Balas"), icon: <I.reply size={20} />, color: "#8e5cf6", run: reply }]}
    >
      {row}
    </SwipeRow>
  );
}

export function PhoneMail() {
  const [box, setBox] = useState<Box>("inbox");
  const [seen, setSeen] = useState(() => new Set(read));
  const draft = useSettings((s) => s.draft);
  const sent = useSettings((s) => s.sent);
  const unread = inbox.filter((m) => !seen.has(m.id)).length;
  const info = {
    inbox: unread ? t(`${unread} unread`, `${unread} belum dibaca`) : t(`${inbox.length} messages`, `${inbox.length} pesan`),
    drafts: draft ? t("1 draft", "1 draft") : t("No drafts", "Belum ada draft"),
    sent: t(`${sent.length} sent`, `${sent.length} terkirim`),
  }[box];

  return (
    <div className="relative h-full">
      <div className="os-scroll h-full pb-28">
        <div className="px-4">
          <LargeTitle sub={info}>{BOXES.find((b) => b.id === box)!.label}</LargeTitle>
        </div>
        <div className="mb-2 flex gap-2 px-4" role="tablist" aria-label={t("Mailboxes", "Mailbox")}>
          {BOXES.map((b) => {
            const on = b.id === box;
            return (
              <button
                key={b.id}
                role="tab"
                aria-selected={on}
                aria-label={b.label}
                onClick={() => setBox(b.id)}
                className={`flex h-10 items-center justify-center gap-2 rounded-full text-[15px] font-semibold transition-all duration-300 ${on ? "flex-[2.2] bg-accent text-accent-ink" : "flex-1 bg-black/[.06] text-muted dark:bg-white/[.12]"}`}
              >
                {b.icon} {on && b.label}
              </button>
            );
          })}
        </div>

        {box === "inbox" &&
          inbox.map((m) => (
            <Row
              key={m.id}
              from={m.from}
              when={m.date}
              subject={subjectOf(m)}
              preview={m.preview}
              unread={!seen.has(m.id)}
              onClick={() => {
                read.add(m.id);
                setSeen(new Set(read));
                openMessage(m.id, subjectOf(m));
              }}
              onRead={() => {
                if (!read.delete(m.id)) read.add(m.id);
                setSeen(new Set(read));
              }}
            />
          ))}
        {box === "drafts" && (draft ? <Row from={t("Draft", "Draft")} when="" subject={draft.subject || t("(No subject)", "(Tanpa subjek)")} preview={draft.message || t("Empty message", "Pesan kosong")} onClick={() => compose(draft.subject)} /> : <Empty>{t("Anything you start writing is kept here.", "Apa pun yang Anda tulis tersimpan di sini.")}</Empty>)}
        {box === "sent" && (sent.length ? sent.map((m) => <Row key={m.id} from={`${t("To", "Kepada")}: ${profile.firstName}`} when={new Date(m.sentAt).toLocaleDateString(dayFirstLocale())} subject={m.subject || t("(No subject)", "(Tanpa subjek)")} preview={m.message} onClick={() => openMessage(`sent:${m.id}`, m.subject || t("(No subject)", "(Tanpa subjek)"))} />) : <Empty>{t("Nothing sent yet.", "Belum ada yang terkirim.")}</Empty>)}
      </div>

      <button aria-label={t("New message", "Pesan baru")} onClick={() => compose()} className="capsule absolute right-5 bottom-[max(34px,calc(env(safe-area-inset-bottom)+20px))] grid size-13 place-items-center text-accent active:opacity-60">
        <I.compose size={22} />
      </button>
    </div>
  );
}

const Empty = ({ children }: { children: ReactNode }) => <p className="px-8 pt-24 text-center text-[16px] text-muted">{children}</p>;

export function MessageScreen({ id }: { id: string }) {
  const sent = useSettings((s) => s.sent.find((m) => `sent:${m.id}` === id));
  const mail = inbox.find((m) => m.id === id);
  if (!mail && !sent) return <Empty>{t("This message is gone.", "Pesan ini sudah tidak ada.")}</Empty>;
  const subject = mail ? subjectOf(mail) : sent!.subject || "(No subject)";
  const run = () => {
    const action = mail!.cta!.action;
    if (action === "compose") compose();
    else useOS.getState().open(action as "projects" | "resume");
  };
  return (
    <div className="relative h-full">
      <div className="os-scroll h-full px-4 pt-1 pb-28">
        <header className="flex items-center gap-3 border-b border-line pb-3">
          {mail ? <Avatar size={44} className="rounded-full!" /> : <span className="grid size-11 place-items-center rounded-full bg-gradient-to-b from-[#a6acb8] to-[#858b97] text-[18px] font-semibold text-white">{sent!.name[0]?.toUpperCase()}</span>}
          <div className="min-w-0 flex-1">
            <div className="truncate text-[16px] font-semibold text-fg">{mail?.from ?? sent!.name}</div>
            <div className="truncate text-[13.5px] text-muted">{t("To", "Kepada")}: {mail ? t("You", "Anda") : profile.name}</div>
          </div>
          <span className="self-start pt-1 text-[13.5px] text-muted">{mail?.date ?? new Date(sent!.sentAt).toLocaleDateString(dayFirstLocale())}</span>
        </header>
        <h2 className="pt-4 text-[22px] leading-tight font-bold text-fg">{subject}</h2>
        <div className="selectable mt-3 space-y-4 text-[17px] leading-relaxed whitespace-pre-wrap text-fg/90">{mail ? (mail.onPhone?.body ?? mail.body).map((p) => <p key={p}>{p}</p>) : sent!.message}</div>
        {mail?.cta && (
          <button onClick={run} className="mt-6 w-full rounded-full bg-accent py-3 text-[16px] font-semibold text-accent-ink active:opacity-70">
            {mail.cta.label}
          </button>
        )}
      </div>
      {mail && (
        <button aria-label={t("Reply", "Balas")} onClick={() => compose(`Re: ${subject}`)} className="capsule absolute right-5 bottom-[max(34px,calc(env(safe-area-inset-bottom)+20px))] grid size-13 place-items-center text-accent active:opacity-60">
          <I.reply size={22} />
        </button>
      )}
    </div>
  );
}

/* ───────────────────────── Writing ───────────────────────── */

/** The sheet with a new message. AppStack brings it up from the bottom, and lets it be pulled down again. */
export function ComposeSheet({ subject, nonce }: { subject: string; nonce: number }) {
  return <Compose key={nonce} subject={subject} />;
}

function Compose({ subject }: { subject: string }) {
  const { update } = useSettings.getState();
  const [start] = useState(() => ({ ...useSettings.getState().draft, ...(subject ? { subject } : {}) }));
  const [asking, setAsking] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Typed, but not yet in the draft. */
  const pending = useRef<ContactValues | null>(null);
  const keep = (v: ContactValues) => update({ draft: { ...v, updatedAt: new Date().toISOString() } });

  const { values, set, company, setCompany, state, error, fields, send } = useContactForm({
    initial: { name: start.name ?? "", email: start.email ?? "", subject: start.subject ?? "", message: start.message ?? "" },
    onChange: (v) => {
      clearTimeout(timer.current);
      pending.current = v;
      timer.current = setTimeout(() => {
        pending.current = null;
        keep(v);
      }, 400);
    },
    onSent: (v, id) => {
      pending.current = null;
      update({ draft: null, sent: [{ id, ...v, sentAt: new Date().toISOString() }, ...useSettings.getState().sent] });
      navBack();
      useOS.getState().notify({ app: "mail", title: t("Message sent", "Pesan terkirim"), body: t(`Thanks, ${v.name.split(" ")[0]}! I usually reply within two working days.`, `Terima kasih, ${v.name.split(" ")[0]}! Biasanya saya membalas dalam dua hari kerja.`) });
    },
  });
  // Pulled down in the middle of a word: the draft has it all.
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      const v = pending.current;
      if (v) useSettings.getState().update({ draft: { ...v, updatedAt: new Date().toISOString() } });
    },
    [],
  );

  const written = !!(values.message.trim() || values.name.trim() || values.email.trim());
  const leave = (save: boolean) => {
    pending.current = null;
    if (save) keep(values);
    else update({ draft: null });
    navBack();
  };

  const row = (k: "name" | "email" | "subject", label: string, props: object) => (
    <label className="flex min-h-12 items-center gap-2 border-b border-line">
      <span className="text-[16px] text-muted">{label}</span>
      <input value={values[k]} onChange={(e) => set(k, e.target.value)} className="min-w-0 flex-1 bg-transparent py-2 text-[17px] text-fg outline-none" {...props} />
      {fields[k] && <span className="max-w-[46%] text-right text-[12.5px] leading-tight text-[#ff3b30]">{fields[k]}</span>}
    </label>
  );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
      className="relative flex h-full flex-col"
    >
      <div data-sheet-handle className="flex shrink-0 touch-none items-center justify-between px-4 pt-4 pb-2">
        <button type="button" onClick={() => (written ? setAsking(true) : leave(false))} aria-label={t("Cancel", "Batal")} className="capsule grid size-11 place-items-center text-fg active:opacity-50">
          <I.x size={17} strokeWidth={2.4} />
        </button>
        <button type="submit" disabled={state === "sending" || !values.message.trim()} aria-label={t("Send", "Kirim")} className="grid size-11 place-items-center rounded-full bg-accent text-accent-ink transition active:opacity-60 disabled:bg-black/[.08] disabled:text-faint dark:disabled:bg-white/[.12]">
          {state === "sending" ? <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-label={t("Sending", "Mengirim")} /> : <I.arrowUp size={21} strokeWidth={2.4} />}
        </button>
      </div>

      <div className="os-scroll min-h-0 flex-1 px-5 pb-10">
        <h2 className="pb-1 text-[30px] font-bold tracking-tight text-fg">{t("New Message", "Pesan Baru")}</h2>
        {error && (
          <p role="alert" className="my-2 rounded-2xl bg-[#ff3b30]/10 px-4 py-3 text-[14.5px] leading-snug text-[#d70015] dark:text-[#ff6961]">
            {error}
          </p>
        )}
        <div className="flex min-h-12 items-center gap-2 border-b border-line">
          <span className="text-[16px] text-muted">To:</span>
          <span className="rounded-full bg-accent/12 px-2.5 py-0.5 text-[16px] text-accent">{profile.name}</span>
        </div>
        {row("name", t("Your name:", "Nama Anda:"), { autoComplete: "name", autoCapitalize: "words", enterKeyHint: "next" })}
        {row("email", t("Your email:", "Email Anda:"), { type: "email", inputMode: "email", autoComplete: "email", enterKeyHint: "next" })}
        {row("subject", t("Subject:", "Subjek:"), { enterKeyHint: "next" })}
        {fields.message && <p className="pt-3 text-[13px] text-[#ff3b30]">{fields.message}</p>}
        <textarea value={values.message} onChange={(e) => set("message", e.target.value)} aria-label={t("Message", "Pesan")} placeholder={t("The project, your question, the timing…", "Proyek, pertanyaan, dan timeline Anda…")} className="mt-3 min-h-64 w-full resize-none bg-transparent text-[17px] leading-relaxed text-fg outline-none placeholder:text-faint" />
        <input tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} name="company" className="hidden" aria-hidden />
      </div>

      <ActionSheet
        open={asking}
        onClose={() => setAsking(false)}
        actions={[
          { label: t("Delete Draft", "Hapus Draft"), danger: true, run: () => leave(false) },
          { label: t("Save Draft", "Simpan Draft"), run: () => leave(true) },
        ]}
      />
    </form>
  );
}

/** Choices that come up from the bottom edge. */
function ActionSheet({ open, onClose, actions }: { open: boolean; onClose: () => void; actions: { label: string; danger?: boolean; run: () => void }[] }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="absolute inset-0 z-40 flex flex-col justify-end bg-black/25 p-3 pb-[max(28px,calc(env(safe-area-inset-bottom)+14px))]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose}>
          <motion.div role="menu" initial={{ y: 240 }} animate={{ y: 0 }} exit={{ y: 240 }} transition={{ duration: 0.34, ease: IOS_EASE }} className="space-y-2 rounded-[30px] bg-(--cell) p-3 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {[...actions, { label: t("Cancel", "Batal"), danger: false, run: onClose }].map((a) => (
              <button type="button" role="menuitem" key={a.label} onClick={a.run} className={`h-12 w-full rounded-full bg-black/[.06] text-[17px] font-medium active:opacity-60 dark:bg-white/[.12] ${a.danger ? "text-[#ff3b30]" : "text-fg"}`}>
                {a.label}
              </button>
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
