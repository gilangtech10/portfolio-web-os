import Link from "next/link";
import { OS } from "@/os/OS";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { articles } from "@/content/journal";

export default function Home() {
  return (
    <main>
      {/* Crawlable summary for search engines and screen readers; the desktop below is the visual experience. */}
      <div className="sr-only">
        <h1>
          {profile.name}, {profile.role}
        </h1>
        <p>{profile.shortBio}</p>
        <nav aria-label="Pages">
          <Link href="/work">Selected work</Link> <Link href="/about">About</Link> <Link href="/resume">Résumé</Link> <Link href="/journal">Journal</Link>{" "}
          <Link href="/research">Research</Link> <Link href="/certificates">Certificates</Link> <Link href="/contact">Contact</Link>
        </nav>
        <ul>
          {projects.map((p) => (
            <li key={p.slug}>
              <Link href={`/work/${p.slug}`}>
                {p.name}: {p.tagline}
              </Link>
            </li>
          ))}
          {articles.map((a) => (
            <li key={a.slug}>
              <Link href={`/journal/${a.slug}`}>{a.title}</Link>
            </li>
          ))}
        </ul>
      </div>
      <OS />
    </main>
  );
}
