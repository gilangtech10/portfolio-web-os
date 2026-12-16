import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { skillGroups } from "@/content/resume";
import { Avatar } from "@/os/ui";
import { Kicker } from "./Rich";
import { t } from "@/lib/i18n";

export function AboutContent({ actions }: { actions?: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-10 page-top">
      <Kicker className="page-label">{t("About me", "Tentang saya")}</Kicker>
      <div className="mt-4 flex flex-col-reverse items-start gap-6 sm:flex-row sm:items-center">
        <h1 className="flex-1 text-4xl font-bold leading-[1.05] tracking-tight text-fg md:text-5xl">{profile.headline}</h1>
        <Avatar size={112} className="rotate-3 shadow-xl" />
      </div>

      <div className="selectable mt-6 space-y-4 text-[16px] leading-relaxed text-fg/80">
        {profile.bio.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      {actions && <div className="mt-6 flex flex-wrap gap-2">{actions}</div>}

      <section className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {profile.stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-win-2 p-4">
            <div className="text-2xl font-bold tracking-tight text-fg">{s.value}</div>
            <div className="mt-0.5 text-xs text-muted">{s.label}</div>
          </div>
        ))}
      </section>

      <section className="mt-12">
        <Kicker>{t("Working principles", "Prinsip kerja")}</Kicker>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {profile.principles.map((p, i) => (
            <div key={p.title} className="rounded-2xl border border-line p-5">
              <div className="font-mono text-[11px] uppercase tracking-widest text-accent">{String(i + 1).padStart(2, "0")} / Principle</div>
              <h3 className="mt-3 font-semibold text-fg">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-6 md:grid-cols-2">
        <div>
          <Kicker>{t("Right now", "Saat ini")}</Kicker>
          <dl className="mt-4 divide-y divide-line rounded-2xl border border-line">
            {profile.now.map((n) => (
              <div key={n.label} className="flex gap-4 px-4 py-3">
                <dt className="w-20 shrink-0 text-[12px] text-muted">{n.label}</dt>
                <dd className="text-[13.5px] text-fg">{n.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <Kicker>{t("By the numbers", "Dalam angka")}</Kicker>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {profile.funFacts.map((f) => (
              <div key={f.label} className="rounded-2xl bg-win-2 p-4">
                <div className="text-xl font-bold text-fg">{f.value}</div>
                <div className="text-[11.5px] text-muted">{f.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-12">
        <Kicker>{t("Daily toolbox", "Tools sehari-hari")}</Kicker>
        <p className="mt-3 text-[15px] leading-relaxed text-fg/80">
          {skillGroups
            .slice(0, 4)
            .map((g) => g.items.slice(0, 4).join(", "))
            .join(" · ")}
          .
        </p>
      </section>

      <section className="mt-12 rounded-2xl border border-line p-5">
        <h2 className="text-lg font-semibold text-fg">{t("How I work", "Cara saya bekerja")}</h2>
        <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
          {t(
            "I start with the people who will use the system: what they do today, where it breaks and what has to stay the same. That becomes a short written spec and a decision log, then a staging environment they can click through early. Features ship in small steps, each one checked against the real workflow before the next.",
            "Saya mulai dari orang-orang yang akan memakai sistemnya: apa yang mereka kerjakan sekarang, bagian mana yang sering terhambat, dan apa yang harus tetap sama. Dari situ saya menulis spec singkat dan decision log, lalu menyiapkan staging yang bisa mereka coba sejak awal. Fitur dirilis bertahap, dan setiap langkah dicek terhadap alur kerja yang sebenarnya sebelum lanjut.",
          )}
        </p>
      </section>
    </div>
  );
}
