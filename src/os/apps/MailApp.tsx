"use client";

import { useRef, useState } from "react";
import { inbox } from "@/content/mail";
import { profile } from "@/content/profile";
import { ContactForm } from "@/components/ContactForm";
import { useOS, useSettings, type Win } from "../store";
import { useMediaQuery } from "../hooks";
import { I } from "../icons";
import { PhoneMail } from "./MailPhone";
import { Sidebar, SidebarItem, SidebarSection } from "../ui";
import { dayFirstLocale, t } from "@/lib/i18n";

type Box = "inbox" | "drafts" | "sent";

export function MailApp({ win }: { win: Win }) {
  const phone = useMediaQuery("(max-width: 767px)");
  return phone ? <PhoneMail /> : <DesktopMail win={win} />;
}

function DesktopMail({ win }: { win: Win }) {
  const [box, setBox] = useState<Box>("inbox");
  const [selected, setSelected] = useState<string>(inbox[0].id);
  const [composing, setComposing] = useState<{ subject: string; key: number } | null>(() =>
    win.payload?.startsWith("compose") ? { subject: win.payload.split(":").slice(1).join(":"), key: -1 } : null,
  );
  const [seenNonce, setSeenNonce] = useState(win.nonce);
  const draft = useSettings((s) => s.draft);
  const sent = useSettings((s) => s.sent);
  const update = useSettings((s) => s.update);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Opened again with "compose:<subject>" (Dock, Terminal, Calendar…): start a fresh message.
  if (seenNonce !== win.nonce) {
    setSeenNonce(win.nonce);
    if (win.payload?.startsWith("compose")) setComposing({ subject: win.payload.split(":").slice(1).join(":"), key: -2 - win.nonce });
  }

  function runCta(action: string) {
    const os = useOS.getState();
    if (action === "compose") setComposing({ subject: "", key: Date.now() });
    if (action === "projects") os.open("projects");
    if (action === "resume") os.open("resume");
  }

  const message = inbox.find((m) => m.id === selected);
  const sentItem = sent.find((m) => m.id === selected);

  return (
    <div className="@container flex h-full">
      {/* In half a screen the message needs the room more. */}
      <Sidebar className="w-48 @max-3xl:hidden">
        <SidebarSection title={t("Favorites", "Favorit")}>
          <SidebarItem active={box === "inbox"} onClick={() => { setBox("inbox"); setSelected(inbox[0].id); setComposing(null); }} icon={<I.inbox size={15} />} label={t("Inbox", "Inbox")} count={inbox.length} />
          <SidebarItem active={box === "drafts"} onClick={() => { setBox("drafts"); setComposing(draft ? { subject: draft.subject, key: Date.now() } : null); }} icon={<I.file size={15} />} label={t("Drafts", "Draft")} count={draft ? 1 : 0} />
          <SidebarItem active={box === "sent"} onClick={() => { setBox("sent"); setSelected(sent[0]?.id ?? ""); setComposing(null); }} icon={<I.send size={15} />} label={t("Sent", "Terkirim")} count={sent.length} />
        </SidebarSection>
        <SidebarSection title={t("Smart Mailboxes", "Smart Mailbox")}>
          <SidebarItem icon={<I.star size={15} />} label={t("Pinned", "Disematkan")} count={inbox.filter((m) => m.label === "Pinned").length} onClick={() => setBox("inbox")} />
        </SidebarSection>
        <div className="mt-auto px-2 text-[11px] leading-relaxed text-faint">
          {t("Messages you send go through this site's API. Sent items are kept only on this device.", "Pesan dikirim lewat API situs ini. Salinannya hanya disimpan di perangkat Anda.")}
        </div>
      </Sidebar>

      <div className="flex w-72 shrink-0 flex-col border-r border-line">
        <div className="flex h-12 items-center justify-between border-b border-line px-4">
          <div>
            <div className="text-[14px] font-bold text-fg">{box === "inbox" ? t("Inbox", "Inbox") : box === "drafts" ? t("Drafts", "Draft") : t("Sent", "Terkirim")}</div>
            <div className="text-[11px] text-muted">
              {box === "inbox" ? t(`${inbox.length} messages`, `${inbox.length} pesan`) : box === "drafts" ? (draft ? t("1 draft", "1 draft") : t("No drafts", "Belum ada draft")) : t(`${sent.length} sent`, `${sent.length} terkirim`)}
            </div>
          </div>
          <button onClick={() => setComposing({ subject: "", key: Date.now() })} className="rounded-md p-1.5 text-muted hover:bg-hover hover:text-accent" title={t("New message", "Pesan baru")}>
            <I.compose size={17} />
          </button>
        </div>
        <div className="os-scroll flex-1">
          {box === "inbox" &&
            inbox.map((m) => (
              <button
                key={m.id}
                onClick={() => { setSelected(m.id); setComposing(null); }}
                className={`block w-full border-b border-line px-4 py-3 text-left transition ${selected === m.id && !composing ? "bg-accent text-accent-ink" : "hover:bg-hover"}`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[13px] font-semibold">{m.from}</span>
                  <span className={`shrink-0 text-[11px] ${selected === m.id && !composing ? "opacity-80" : "text-faint"}`}>{m.date}</span>
                </div>
                <div className="truncate text-[12.5px]">{m.subject}</div>
                <div className={`line-clamp-2 text-[12px] leading-snug ${selected === m.id && !composing ? "opacity-80" : "text-muted"}`}>{m.preview}</div>
              </button>
            ))}
          {box === "drafts" &&
            (draft ? (
              <button onClick={() => setComposing({ subject: draft.subject, key: Date.now() })} className="block w-full border-b border-line px-4 py-3 text-left hover:bg-hover">
                <div className="text-[13px] font-semibold text-[#ff453a]">{t("Draft", "Draft")}</div>
                <div className="truncate text-[12.5px] text-fg">{draft.subject || "(No subject)"}</div>
                <div className="line-clamp-2 text-[12px] text-muted">{draft.message || t("Empty message", "Pesan kosong")}</div>
              </button>
            ) : (
              <p className="p-6 text-center text-xs text-muted">{t("No drafts. Anything you start writing is saved here automatically.", "Belum ada draft. Apa pun yang Anda tulis otomatis tersimpan di sini.")}</p>
            ))}
          {box === "sent" &&
            (sent.length ? (
              sent.map((m) => (
                <button key={m.id} onClick={() => { setSelected(m.id); setComposing(null); }} className={`block w-full border-b border-line px-4 py-3 text-left ${selected === m.id ? "bg-accent text-accent-ink" : "hover:bg-hover"}`}>
                  <div className="flex justify-between gap-2 text-[13px] font-semibold">
                    <span>{t("To", "Kepada")}: {profile.firstName}</span>
                    <span className="text-[11px] font-normal opacity-70">{new Date(m.sentAt).toLocaleDateString(dayFirstLocale())}</span>
                  </div>
                  <div className="truncate text-[12.5px]">{m.subject || t("(No subject)", "(Tanpa subjek)")}</div>
                </button>
              ))
            ) : (
              <p className="p-6 text-center text-xs text-muted">{t("Nothing sent yet.", "Belum ada yang terkirim.")}</p>
            ))}
        </div>
        <div className="border-t border-line px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-faint">{t("Demo mailbox · live sending", "Mailbox demo · email benar-benar terkirim")}</div>
      </div>

      <div className="os-scroll min-w-0 flex-1 bg-win">
        <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-win/90 px-3 py-2 backdrop-blur sm:hidden">
          <select
            value={composing ? "" : selected}
            onChange={(e) => {
              setBox("inbox");
              setSelected(e.target.value);
              setComposing(null);
            }}
            className="min-w-0 flex-1 rounded-md bg-win-2 px-2 py-1.5 text-[13px] text-fg"
            aria-label={t("Choose a message", "Pilih pesan")}
          >
            {composing && <option value="">{t("New message", "Pesan baru")}</option>}
            {inbox.map((m) => (
              <option key={m.id} value={m.id}>
                {m.from} · {m.subject}
              </option>
            ))}
          </select>
          <button onClick={() => setComposing({ subject: "", key: Date.now() })} className="flex items-center gap-1 rounded-md bg-accent px-2.5 py-1.5 text-[13px] font-semibold text-accent-ink">
            <I.compose size={14} /> {t("New", "Baru")}
          </button>
        </div>
        {composing ? (
          <div className="mx-auto max-w-2xl px-6 py-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-fg">{t("New Message", "Pesan Baru")}</h2>
              <button onClick={() => { setComposing(null); update({ draft: null }); }} className="flex items-center gap-1 rounded-md px-2 py-1 text-[12px] text-muted hover:bg-hover hover:text-[#ff453a]">
                <I.trash size={14} /> {t("Discard", "Buang")}
              </button>
            </div>
            <div className="mb-4 divide-y divide-line rounded-lg border border-line text-[13px]">
              <div className="flex gap-3 px-3 py-2"><span className="w-14 text-muted">{t("To", "Kepada")}:</span><span className="rounded-full bg-accent/12 px-2 text-accent">{profile.name} &lt;{profile.email}&gt;</span></div>
            </div>
            <ContactForm
              key={composing.key}
              dense
              initial={{ ...(draft ?? {}), ...(composing.subject ? { subject: composing.subject } : {}) }}
              onChange={(v) => {
                if (saveTimer.current) clearTimeout(saveTimer.current);
                saveTimer.current = setTimeout(() => update({ draft: { ...v, updatedAt: new Date().toISOString() } }), 400);
              }}
              onSent={(v, id) => {
                if (saveTimer.current) clearTimeout(saveTimer.current);
                update({ draft: null, sent: [{ id, ...v, sentAt: new Date().toISOString() }, ...useSettings.getState().sent] });
              }}
            />
            <p className="mt-6 text-xs text-muted">
              {t("Prefer your own email app?", "Lebih suka app email sendiri?")}{" "}
              <a className="text-accent hover:underline" href={`mailto:${profile.email}?subject=${encodeURIComponent(composing.subject || t("Project inquiry", "Pertanyaan tentang proyek"))}`}>
                {t("Open a new email ↗", "Buka email baru ↗")}
              </a>
            </p>
          </div>
        ) : box === "sent" && sentItem ? (
          <div className="px-8 py-6">
            <h2 className="text-2xl font-bold text-fg">{sentItem.subject || t("(No subject)", "(Tanpa subjek)")}</h2>
            <div className="mt-2 text-[13px] text-muted">{t("From", "Dari")} {sentItem.name} &lt;{sentItem.email}&gt; · {new Date(sentItem.sentAt).toLocaleString(dayFirstLocale())}</div>
            <p className="selectable mt-6 whitespace-pre-wrap text-[14.5px] leading-relaxed text-fg/85">{sentItem.message}</p>
          </div>
        ) : message && box === "inbox" ? (
          <div className="px-8 py-6">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-2xl font-bold tracking-tight text-fg">{message.subject}</h2>
              <button onClick={() => setComposing({ subject: `Re: ${message.subject}`, key: Date.now() })} className="flex shrink-0 items-center gap-1 capsule px-3 py-1 text-[12px] text-fg">
                <I.reply size={14} /> {t("Reply", "Balas")}
              </button>
            </div>
            <div className="mt-3 flex items-center gap-3 border-b border-line pb-4">
              <div className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-[#8e8e93] to-[#48484a] text-[13px] font-semibold text-white">
                {message.from.split(" ").map((w) => w[0]).join("").slice(0, 2)}
              </div>
              <div className="text-[13px]">
                <div className="font-semibold text-fg">{message.from}</div>
                <div className="text-muted">
                  {message.fromEmail} → {t("you", "Anda")} · {message.date}
                </div>
              </div>
            </div>
            <div className="selectable mt-5 max-w-2xl space-y-4 text-[14.5px] leading-relaxed text-fg/85">
              {message.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {message.cta && (
              <button onClick={() => runCta(message.cta!.action)} className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-[13px] font-semibold text-accent-ink hover:opacity-90">
                {message.cta.label} <I.arrowRight size={14} />
              </button>
            )}
          </div>
        ) : (
          <div className="grid h-full place-items-center text-sm text-muted">{t("No message selected", "Tidak ada pesan dipilih")}</div>
        )}
      </div>
    </div>
  );
}
