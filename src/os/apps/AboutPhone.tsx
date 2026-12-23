"use client";

import type { ReactNode } from "react";
import { github } from "@/content/activity";
import { profile } from "@/content/profile";
import { useOS } from "../store";
import { I } from "../icons";
import { Fold, ListGroup } from "../mobile/List";
import { useLift } from "../mobile/Lift";
import { copyText } from "../mobile/share";
import { openUrl } from "./browser/store";
import { t } from "@/lib/i18n";

const linkedin = profile.socials.find((s) => s.label === "LinkedIn");

function Action({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-[18px] bg-(--cell) py-3 text-accent transition active:scale-95 active:opacity-70">
      <span className="grid h-6 place-items-center">{icon}</span>
      <span className="max-w-full truncate px-1 text-[12px] leading-none font-medium">{label}</span>
    </button>
  );
}

/** A way to reach him, as in a contact: tap to use it, hold to copy it. */
function Field({ label, value, copy, onClick }: { label: string; value: string; copy?: string; onClick?: () => void }) {
  const hold = useLift(() => [
    ...(onClick ? [{ label: t("Open", "Buka"), icon: <I.arrowUpRight size={18} />, run: onClick }] : []),
    { label: t("Copy", "Salin"), icon: <I.copy size={18} />, run: () => copyText(copy ?? value) },
  ]);
  return (
    <button {...hold} onClick={onClick} className="no-callout group block w-full bg-(--cell) pl-4 text-left active:bg-hover">
      <span className="block border-b border-line py-2.5 pr-4 group-last:border-0">
        <span className="block text-[13px] text-fg">{label}</span>
        <span className={`block truncate text-[17px] leading-snug ${onClick ? "text-accent" : "text-fg"}`}>{value}</span>
      </span>
    </button>
  );
}

const Head = ({ children }: { children: ReactNode }) => <h2 className="px-1 pb-2 text-[20px] font-bold tracking-tight text-fg">{children}</h2>;

/** About Me on the phone: a contact, with the poster on top and the ways to reach him right under the name. */
export function AboutPhone() {
  const { open } = useOS.getState();
  return (
    <div className="os-scroll h-full">
      {/* Stays while the page slides up over it. */}
      <div data-hero className="profile-poster sticky top-0 h-[104vw] max-h-[470px] overflow-hidden">
        {profile.photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.photo} alt={profile.name} width={640} height={640} draggable={false} className="absolute bottom-0 left-1/2 h-[88%] w-auto max-w-none -translate-x-1/2 brightness-[1.02] mix-blend-multiply select-none" />
        )}
      </div>
      <div className="relative -mt-8 rounded-t-[30px] bg-(--group) px-4 pt-6 pb-16 shadow-[0_-10px_30px_rgba(10,30,70,.12)]">
        <header className="text-center">
          <h1 className="text-[32px] leading-tight font-bold tracking-tight text-fg">{profile.name}</h1>
          <p className="mt-0.5 text-[16px] text-muted">{profile.role}</p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1f8f37] dark:text-[#30d158]">
            <span className="size-2 rounded-full bg-[#28c840]" /> {profile.availability}
          </p>
        </header>

        <div className="mt-5 mb-6 flex gap-2">
          <Action icon={<I.bubble size={23} />} label={t("message", "pesan")} onClick={() => open("messages")} />
          <Action icon={<I.mail size={23} />} label="mail" onClick={() => open("mail", "compose:")} />
          {linkedin && <Action icon={<span className="text-[21px] leading-none font-extrabold">in</span>} label="LinkedIn" onClick={() => openUrl(linkedin.url, "LinkedIn")} />}
          <Action icon={<I.file size={22} />} label={t("resume", "CV")} onClick={() => open("resume")} />
        </div>

        <section className="selectable mb-6 rounded-[22px] bg-(--cell) p-4">
          <p className="text-[19px] leading-snug font-semibold tracking-tight text-fg">{profile.headline}</p>
          {profile.bio.map((p) => (
            <p key={p} className="mt-3 text-[15.5px] leading-relaxed text-fg/80">
              {p}
            </p>
          ))}
        </section>

        <dl className="mb-6 grid grid-cols-2 gap-2">
          {profile.stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end rounded-[20px] bg-(--cell) px-4 py-3">
              <dt className="text-[13px] leading-snug text-muted">{s.label}</dt>
              <dd className="text-[28px] leading-tight font-bold tracking-tight text-fg tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>

        <ListGroup>
          <Field label="email" value={profile.email} onClick={() => open("mail", "compose:")} />
          <Field label="GitHub" value={`@${github.username}`} copy={github.url} onClick={() => openUrl(github.url, "GitHub")} />
          {linkedin && <Field label="LinkedIn" value={linkedin.handle} copy={linkedin.url} onClick={() => openUrl(linkedin.url, "LinkedIn")} />}
          <Field label={t("based in", "domisili")} value={profile.location} onClick={() => open("maps")} />
        </ListGroup>

        <Head>{t("Career", "Perjalanan karier")}</Head>
        <ListGroup>
          {[...profile.path].reverse().map((x, i) => (
            <Fold key={x.role + x.period} title={x.role} sub={`${x.place} · ${x.period}`} start={i === 0}>
              {x.body}
            </Fold>
          ))}
        </ListGroup>

        <Head>{t("Working approach", "Cara kerja")}</Head>
        <ListGroup>
          {profile.principles.map((p) => (
            <Fold key={p.title} title={p.title}>
              {p.body}
            </Fold>
          ))}
        </ListGroup>

        <Head>{t("Current work", "Pekerjaan saat ini")}</Head>
        <ListGroup>
          {profile.now.slice(0, -1).map((n) => (
            <Field key={n.label} label={n.label} value={n.value} />
          ))}
        </ListGroup>
        <button onClick={() => open("projects")} className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-accent text-[17px] font-semibold text-accent-ink active:opacity-80">
          {t("View projects", "Lihat proyek")}
        </button>
      </div>
    </div>
  );
}
