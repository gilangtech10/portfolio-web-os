import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/projects";
import { ProjectDetail } from "@/components/ProjectDetail";

export async function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return { title: "Project not found" };
  return { title: `${p.name} · Case Study`, description: p.summary, openGraph: { title: `${p.name} · Case Study`, description: p.tagline } };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const i = projects.indexOf(project);
  const next = projects[(i + 1) % projects.length];

  return (
    <>
      <div className="mx-auto max-w-4xl px-6 pt-10">
        <Link href="/work" className="text-[13px] font-medium text-muted hover:text-fg">
          ← All projects
        </Link>
      </div>
      <ProjectDetail
        project={project}
        footer={
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Link href="/contact" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-white/85">
              Contact me
            </Link>
            <Link href={`/work/${next.slug}`} className="group text-right">
              <div className="text-[12.5px] text-muted">Next project</div>
              <div className="text-xl font-bold tracking-tight">
                {next.name} <span className="inline-block transition group-hover:translate-x-1">→</span>
              </div>
            </Link>
          </div>
        }
      />
    </>
  );
}
