import type { Metadata } from "next";
import Link from "next/link";
import { projects } from "@/content/projects";
import { ProjectCover } from "@/components/ProjectCover";
import { Kicker } from "@/components/Rich";

export const metadata: Metadata = {
  title: "Projects",
  description: "Case studies of a B2B2C commerce platform, a logistics ERP, a booking app demo, a price monitoring tool and a published cryptography app.",
};

export default function WorkPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <Kicker>Projects / Case studies</Kicker>
      <h1 className="mt-3 max-w-3xl text-5xl font-bold tracking-tight md:text-6xl">Selected projects</h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
        A commerce platform, a logistics ERP, a booking app demo, a price monitoring tool and an academic research project. Each case study describes the background, my responsibilities, the technology used and the current status.
      </p>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {projects.map((p, i) => (
          <Link key={p.slug} href={`/work/${p.slug}`} className="group rounded-3xl border border-line bg-win-2/40 p-3 transition hover:border-line-strong hover:bg-win-2">
            <div className="overflow-hidden rounded-2xl">
              <ProjectCover project={p} index={i + 1} className="transition duration-500 group-hover:scale-[1.02]" />
            </div>
            <div className="flex items-start justify-between gap-4 px-2 pt-4 pb-2">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">{p.category}</div>
                <h2 className="mt-1 text-2xl font-bold tracking-tight">{p.name}</h2>
                <p className="mt-1 text-[14.5px] text-muted">{p.tagline}</p>
              </div>
              <span className="mt-1 shrink-0 font-mono text-sm text-faint">{p.year}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
