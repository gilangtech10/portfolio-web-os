import { ProjectCover, ScreenArt } from "@/components/ProjectCover";
import { backdropOf, coverOf } from "@/content/gallery";
import { STATUS_COLOR, projects, statusLabel } from "@/content/projects";
import type { Project } from "@/content/types";

/**
 * A project as a card in the App Store's Today: its screens on its own colour, and what it is below them. It is both
 * the card in the list and the top of the case study, so the one can grow into the other. Everything is measured in
 * its own width (cqw), which keeps the two the same picture at any size.
 */
export function ProjectPoster({ project: p }: { project: Project }) {
  return (
    <span className="@container block w-full" style={{ background: backdropOf(p.slug, p.theme.bg), color: p.theme.ink }}>
      <span className="relative block h-[122cqw]">
        <span className="absolute inset-x-0 top-[13cqw] block">
          {coverOf(p.slug) ? (
            <span className="relative block aspect-[16/10] w-full">
              <ScreenArt project={p} />
            </span>
          ) : (
            <span className="mx-[6cqw] block overflow-hidden rounded-[4cqw]">
              <ProjectCover project={p} index={projects.indexOf(p) + 1} />
            </span>
          )}
        </span>
        <span className="absolute inset-x-0 bottom-0 block p-[5.5cqw]">
          <span className="flex items-center gap-[1.8cqw] text-[3.5cqw] leading-none font-semibold opacity-85">
            <span className="size-[2.1cqw] rounded-full ring-[.4cqw] ring-white/60" style={{ background: STATUS_COLOR[p.status] }} />
            {p.category} · {statusLabel(p.status)} · {p.year}
          </span>
          <span className="mt-[2.4cqw] block text-[8.4cqw] leading-[1.06] font-bold tracking-[-0.025em]">{p.name}</span>
          <span className="mt-[2cqw] line-clamp-2 block text-[4.1cqw] leading-[1.35] opacity-85">{p.tagline}</span>
        </span>
      </span>
    </span>
  );
}
