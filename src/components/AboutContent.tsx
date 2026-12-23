import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { Avatar } from "@/os/ui";
import { t } from "@/lib/i18n";

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-11">
      <h2 className="text-[19px] font-bold tracking-tight text-fg">{title}</h2>
      {children}
    </section>
  );
}

/** Who Gilang is, for someone who has a minute: the person, the career so far, how he works and what he is on now. */
export function AboutContent({ actions }: { actions?: ReactNode }) {
  return (
    // Sized by its container, not the screen: it also lives in a window.
    <div className="page-top @container mx-auto w-full max-w-4xl px-6 py-9">
      <header className="flex flex-col gap-6 @xl:flex-row @xl:items-center @xl:gap-8">
        <Avatar size={156} className="border border-line" />
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[13px] font-medium text-[#1f8f37] dark:text-[#30d158]">
            <span className="size-2 rounded-full bg-[#28c840]" />
            {profile.availability}
          </p>
          <h1 className="mt-1.5 text-[34px] leading-tight font-bold tracking-tight text-fg @xl:text-[42px]">{profile.name}</h1>
          <p className="mt-0.5 text-[16px] text-muted">
            {profile.role} · {profile.location}
          </p>
          {actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}
        </div>
      </header>

      <div className="selectable mt-8 max-w-[68ch] space-y-4 text-[16px] leading-relaxed text-fg/80">
        <p className="text-[21px] leading-snug font-semibold tracking-tight text-balance text-fg">{profile.headline}</p>
        {profile.bio.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <dl className="mt-9 grid grid-cols-2 gap-y-6 border-y border-line py-5 @xl:grid-cols-4 @xl:divide-x @xl:divide-line">
        {profile.stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse justify-end pr-4 @xl:pl-5 @xl:first:pl-0">
            <dt className="mt-0.5 text-[12.5px] leading-snug text-muted">{s.label}</dt>
            <dd className="text-[26px] leading-tight font-bold tracking-tight text-fg tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>

      <Part title={t("Career", "Perjalanan karier")}>
        {/* Down the page on a phone, left to right where there is room; the line runs through the dots. */}
        <ol className="mt-5 grid @2xl:grid-cols-4">
          {profile.path.map((x, i) => {
            const now = i === profile.path.length - 1;
            return (
              <li key={x.role} className="relative pb-7 pl-7 last:pb-0 @2xl:pt-7 @2xl:pr-5 @2xl:pb-0 @2xl:pl-0">
                {!now && <span aria-hidden className="absolute top-[7px] bottom-[-7px] left-[5px] w-px bg-line-strong @2xl:top-[5px] @2xl:right-0 @2xl:bottom-auto @2xl:left-0 @2xl:h-px @2xl:w-full" />}
                <span aria-hidden className={`absolute top-[5px] left-0 size-[11px] rounded-full @2xl:top-0 ${now ? "bg-accent" : "border-2 border-faint bg-win"}`} />
                <p className={`text-[12.5px] font-medium tabular-nums ${now ? "text-accent" : "text-muted"}`}>{x.period}</p>
                <h3 className="mt-0.5 text-[15px] leading-snug font-semibold text-fg">{x.role}</h3>
                <p className="text-[13px] text-muted">{x.place}</p>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-fg/75">{x.body}</p>
              </li>
            );
          })}
        </ol>
      </Part>

      <Part title={t("Working approach", "Cara kerja")}>
        <div className="mt-4 grid gap-x-8 gap-y-5 @2xl:grid-cols-3">
          {profile.principles.map((p) => (
            <div key={p.title}>
              <h3 className="text-[15px] font-semibold text-fg">{p.title}</h3>
              <p className="mt-1 text-[14px] leading-relaxed text-muted">{p.body}</p>
            </div>
          ))}
        </div>
      </Part>

      <Part title={t("Current work", "Pekerjaan saat ini")}>
        <dl className="mt-3 divide-y divide-line border-y border-line">
          {/* The last one is where he lives, which the top of the page already says. */}
          {profile.now.slice(0, -1).map((n) => (
            <div key={n.label} className="grid gap-x-6 py-3 @lg:grid-cols-[150px_1fr]">
              <dt className="text-[14px] text-muted">{n.label}</dt>
              <dd className="text-[14.5px] text-fg">{n.value}</dd>
            </div>
          ))}
        </dl>
      </Part>
    </div>
  );
}
