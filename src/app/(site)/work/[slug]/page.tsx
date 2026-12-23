import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/projects";
import { ProjectPageView } from "@/components/site/DetailViews";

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
  if (!getProject(slug)) notFound();
  return <ProjectPageView slug={slug} />;
}
