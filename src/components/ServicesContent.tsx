"use client";

import { useState } from "react";
import { services, process, faqs } from "@/content/services";
import { Segmented } from "@/os/ui";
import { I } from "@/os/icons";
import { Kicker } from "./Rich";

export function ServicesContent({ onCta, ctaHref }: { onCta?: (serviceName: string) => void; ctaHref?: string }) {
  const [id, setId] = useState(services[0].id);
  const [open, setOpen] = useState<number | null>(0);
  const s = services.find((x) => x.id === id)!;

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-10">
      <Kicker>Services / Engagements</Kicker>
      <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-[1.05] tracking-tight text-fg md:text-5xl">Let&apos;s build the thing — properly.</h1>
      <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-muted">
        Three ways to work together. Every engagement starts with a clear question, an agreed scope and a concrete next step.
      </p>

      <div className="mt-8">
        <Segmented value={id} onChange={setId} options={services.map((x) => ({ value: x.id, label: x.name }))} />
      </div>

      <section className="mt-5 grid overflow-hidden rounded-3xl border border-line md:grid-cols-2">
        <div className="relative flex flex-col justify-between gap-10 bg-[#1c1c1e] p-7 text-white">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/60">
            {s.index} / {s.kicker}
          </div>
          <div>
            <h2 className="text-3xl font-bold leading-tight tracking-tight">{s.headline}</h2>
            <p className="mt-3 text-[14px] leading-relaxed text-white/70">{s.description}</p>
            <div className="mt-6 flex gap-6 text-sm">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-white/50">Investment</div>
                <div className="mt-1 text-lg font-semibold">{s.price}</div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-white/50">Timeline</div>
                <div className="mt-1 text-lg font-semibold">{s.timeline}</div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-win p-7">
          <Kicker>What you get</Kicker>
          <ol className="mt-4 divide-y divide-line">
            {s.deliverables.map((d, i) => (
              <li key={d.title} className="flex gap-4 py-3.5">
                <span className="font-mono text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <div className="font-semibold text-fg">{d.title}</div>
                  <div className="text-[13px] text-muted">{d.detail}</div>
                </div>
              </li>
            ))}
          </ol>
          <Kicker className="mt-5">Ideal for</Kicker>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {s.idealFor.map((x) => (
              <span key={x} className="rounded-full bg-black/[.05] px-2.5 py-1 text-[12px] text-fg/80 dark:bg-white/[.07]">
                {x}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-14">
        <Kicker>Project rhythm</Kicker>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-fg">From first call to launch</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((p) => (
            <div key={p.step} className="rounded-2xl border border-line p-4">
              <div className="font-mono text-xs text-accent">{p.step} / Step</div>
              <div className="mt-2 font-semibold text-fg">{p.title}</div>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">{p.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <Kicker>FAQ</Kicker>
        <div className="mt-4 divide-y divide-line rounded-2xl border border-line">
          {faqs.map((f, i) => (
            <div key={f.q}>
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left" aria-expanded={open === i}>
                <span className="font-medium text-fg">{f.q}</span>
                <I.chevronDown size={16} className={`shrink-0 text-muted transition ${open === i ? "rotate-180" : ""}`} />
              </button>
              {open === i && <p className="-mt-1 px-5 pb-4 text-[14px] leading-relaxed text-muted">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>

      <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
        <p className="max-w-md text-[13px] text-muted">Prices are starting points in USD. Final scope, timing and fees are agreed together — no surprises.</p>
        {onCta ? (
          <button onClick={() => onCta(s.name)} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:opacity-90">
            Discuss a project <I.arrowUpRight size={15} />
          </button>
        ) : ctaHref ? (
          <a href={ctaHref} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:opacity-90">
            Discuss a project <I.arrowUpRight size={15} />
          </a>
        ) : null}
      </div>
    </div>
  );
}
