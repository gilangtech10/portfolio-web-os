import type { ReactNode } from "react";
import { projects } from "@/content/projects";
import type { Project } from "@/content/types";
import { ProjectCover } from "@/components/ProjectCover";
import { AppIcon } from "../icons";
import type { FileItem } from "./files";

/** What is pressed into the front of a project's folder, and on its icon, on a 24px grid. */
const EMBLEMS: Record<string, ReactNode> = {
  "itech-commerce": (
    <>
      <path d="M3 5h2.5l2 10h9.5l2-7H6.4" />
      <path d="M9 19.2h.01M16 19.2h.01" strokeWidth="3" />
    </>
  ),
  "julindo-erp": (
    <>
      <path d="M2.5 6.5h11v10h-11zM13.5 10h4l3.5 3.5v3h-7.5z" />
      <path d="M7 18h.01M17 18h.01" strokeWidth="3.4" />
    </>
  ),
  "relax-travel": <path d="M3 13.5 21 4l-6.5 16-3.2-6.8zM11.3 13.2 21 4" />,
  "price-monitor": <path d="M3.5 17.5 9 11l4 3.5L20.5 6M15.5 6h5v5" />,
  "cryptography-app": (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3M12 14.5v2" />
    </>
  ),
};

/** A project as an app: its emblem on its own colour. */
export function ProjectIcon({ project, size, className = "" }: { project: Project; size: number; className?: string }) {
  const { bg } = project.theme;
  const shade = (light: number) => `oklch(from ${bg} ${light} min(c * 1.45, .16) h)`;
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.25,
        background: `linear-gradient(180deg, ${shade(0.7)}, ${shade(0.48)})`,
        boxShadow: `inset 0 0 0 0.5px rgba(255,255,255,.35), inset 0 1px 0 rgba(255,255,255,.35), 0 ${size * 0.04}px ${size * 0.12}px rgba(0,0,0,.22)`,
      }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {EMBLEMS[project.slug]}
      </svg>
    </span>
  );
}

/** A folder in the project's own colour. */
function Folder({ item, size }: { item: FileItem; size: number }) {
  const { bg, accent } = item.project!.theme;
  // The covers' colours are too dark for an icon: same hue, but lighter and a little stronger.
  const shade = (light: number) => ({ fill: `oklch(from ${bg} ${light} min(c * 1.45, .16) h)` });
  return (
    <svg viewBox="0 0 64 54" width={size} height={size * 0.84} className="block" aria-hidden>
      <path d="M3 9a6 6 0 0 1 6-6h13.5a6 6 0 0 1 4.2 1.8L30 8h25a6 6 0 0 1 6 6v28H3z" fill={accent} style={shade(0.55)} />
      <rect x="7" y="11" width="50" height="20" rx="3" fill="#fff" opacity=".82" />
      <rect x="3" y="15" width="58" height="36" rx="6" fill={accent} style={shade(0.72)} />
      <path d="M9 15.5h46a5.5 5.5 0 0 1 5.5 5.5" fill="none" stroke="#fff" strokeOpacity=".4" />
      <path d="M3 41v4a6 6 0 0 0 6 6h46a6 6 0 0 0 6-6v-4c0 5-2.5 7-6 7H9c-3.5 0-6-2-6-7z" fill={accent} style={shade(0.62)} opacity=".6" />
      {size >= 32 && (
        <g transform="translate(22 22.5) scale(.84)" fill="none" stroke={bg} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" opacity=".62">
          {EMBLEMS[item.project!.slug]}
        </g>
      )}
    </svg>
  );
}

/** A folder of apps: what is in it, small, behind glass. Up to four are drawn larger. */
function AppsFolder({ item, size }: { item: FileItem; size: number }) {
  const few = item.apps!.length <= 4;
  return (
    <span
      className={`grid content-start ${size >= 32 ? "glass bg-white/35" : "bg-fg/12"} ${few ? "grid-cols-2" : "grid-cols-3"} shadow-[inset_0_0_0_.5px_rgba(255,255,255,.5),inset_0_1px_1px_rgba(255,255,255,.4)]`}
      style={{ width: size, height: size, borderRadius: size * 0.25, padding: size * (few ? 0.13 : 0.12), gap: size * 0.05 }}
      aria-hidden
    >
      {item.apps!.slice(0, 9).map((app) => (
        <AppIcon key={app} app={app} size={size * (few ? 0.345 : 0.22)} />
      ))}
    </span>
  );
}

const BADGE: Partial<Record<FileItem["type"], { text: string; color: string }>> = {
  code: { text: "PY", color: "#2f6f9f" },
  pdf: { text: "PDF", color: "#e6452e" },
};

function Page({ item, size }: { item: FileItem; size: number }) {
  const badge = BADGE[item.type];
  return (
    <svg viewBox="0 0 44 54" width={size * 0.69} height={size * 0.84} className="block" aria-hidden>
      <path d="M4 1h25l14 14v34a4 4 0 0 1-4 4H4a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3z" fill="#fff" stroke="#000" strokeOpacity=".16" />
      <path d="M29 1v10a4 4 0 0 0 4 4h10z" fill="#e2e3e8" />
      {item.type === "link" ? (
        <g fill="none" stroke="#0a84ff" strokeWidth="2.2">
          <circle cx="22" cy="32" r="11" />
          <path d="M11 32h22M22 21c-6 6-6 16 0 22M22 21c6 6 6 16 0 22" />
        </g>
      ) : (
        <>
          <path d="M8 20h24M8 26h28M8 32h20" stroke="#c7c7cc" strokeWidth="2.4" strokeLinecap="round" />
          {badge && (
            <>
              <rect x="8" y="39" width={badge.text.length * 6 + 7} height="10" rx="2.5" fill={badge.color} />
              <text x={8 + (badge.text.length * 6 + 7) / 2} y="46.6" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#fff" fontFamily="var(--font-inter)">
                {badge.text}
              </text>
            </>
          )}
        </>
      )}
    </svg>
  );
}

/** The icon of a file: `size` is the width of a folder, and everything else is drawn to match. */
export function FileIcon({ item, size }: { item: FileItem; size: number }) {
  if (item.type === "apps") {
    // On the desktop as wide as the other folders; in a list as tall as they are.
    const side = size >= 48 ? size : size * 0.84;
    return (
      <span className="grid shrink-0 place-items-center" style={{ width: size, height: side }}>
        <AppsFolder item={item} size={side} />
      </span>
    );
  }
  const shadow = size >= 32 ? "drop-shadow-[0_3px_5px_rgba(0,0,0,.28)]" : "";
  return (
    <span className={`grid shrink-0 place-items-center ${shadow}`} style={{ width: size, height: size * 0.84 }}>
      {item.type === "folder" ? (
        <Folder item={item} size={size} />
      ) : item.type === "case" ? (
        <span className="block w-full overflow-hidden rounded-[2px] border-white" style={{ borderWidth: size >= 32 ? 2 : 1 }}>
          <ProjectCover project={item.project!} index={projects.indexOf(item.project!) + 1} variant="thumb" />
        </span>
      ) : item.type === "app" ? (
        <AppIcon app={item.app!} size={size * 0.84} />
      ) : (
        <Page item={item} size={size} />
      )}
    </span>
  );
}
