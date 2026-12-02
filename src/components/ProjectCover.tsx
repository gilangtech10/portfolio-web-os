import type { Project } from "@/content/types";

/**
 * Code-drawn cover art so the portfolio needs no stock imagery.
 * Three compositions rotate by project index; `thumb` is a simplified version that stays legible at icon size.
 */
export function ProjectCover({
  project,
  index,
  className = "",
  variant = "full",
  fit = "meet",
}: {
  project: Project;
  index?: number;
  className?: string;
  variant?: "full" | "thumb";
  fit?: "meet" | "slice";
}) {
  const { theme } = project;
  const title = project.name.split(" ")[0].toUpperCase();
  const id = `g-${project.slug}-${variant}`;
  const n = index ?? 1;
  const layout = (n - 1) % 3; // 0 split · 1 centred card + watermark · 2 card left, text right

  const defs = (
    <defs>
      <pattern id={`${id}-dots`} width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.1" fill={theme.ink} opacity=".09" />
      </pattern>
      <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity=".14" />
        <stop offset=".6" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#000" floodOpacity=".28" />
      </filter>
    </defs>
  );
  const bg = (
    <>
      <rect width="640" height="400" fill={theme.bg} />
      <rect width="640" height="400" fill={`url(#${id}-dots)`} />
      <rect width="640" height="400" fill={`url(#${id}-shine)`} />
    </>
  );
  const svgProps = {
    viewBox: "0 0 640 400",
    preserveAspectRatio: fit === "slice" ? "xMidYMid slice" : "xMidYMid meet",
    className: `block h-auto w-full ${className}`,
    role: "img" as const,
    "aria-label": `${project.name} cover`,
  };
  const card = (x: number, y: number, rotate = 0, scale = 1) => (
    <g transform={`translate(${x} ${y}) rotate(${rotate} 125 156) scale(${scale})`}>
      <g filter={`url(#${id}-shadow)`}>
        <rect width="250" height="312" rx="18" fill="#fff" />
      </g>
      <CoverUI project={project} />
    </g>
  );

  if (variant === "thumb") {
    return (
      <svg {...svgProps}>
        {defs}
        {bg}
        <text x="44" y="250" fill={theme.ink} fontFamily="var(--font-inter)" fontWeight="800" fontSize={Math.min(104, Math.floor(400 / (title.length * 0.7)))} letterSpacing="-3">
          {title}
        </text>
        <rect x="46" y="292" width="120" height="14" rx="7" fill={theme.accent} />
        <rect x="508" y="44" width="96" height="150" rx="14" fill="#fff" opacity=".92" />
        <rect x="522" y="62" width="68" height="12" rx="6" fill={theme.soft} />
        <rect x="522" y="84" width="52" height="9" rx="4.5" fill="#d1d1d6" />
        <rect x="522" y="156" width="68" height="24" rx="8" fill={theme.bg} />
      </svg>
    );
  }

  const kicker = `${project.category.toUpperCase()} / ${String(n).padStart(2, "0")}`;
  const stackLine = project.stack.slice(0, 3).join(" / ").toUpperCase();

  if (layout === 1) {
    return (
      <svg {...svgProps}>
        {defs}
        {bg}
        <text x="320" y="300" textAnchor="middle" fill={theme.ink} opacity=".1" fontFamily="var(--font-inter)" fontWeight="900" fontSize={title.length > 7 ? 150 : 190} letterSpacing="-6">
          {title}
        </text>
        <text x="40" y="56" fill={theme.ink} opacity=".75" fontFamily="var(--font-jetbrains)" fontSize="12" letterSpacing="2.4">
          {kicker}
        </text>
        <text x="600" y="56" textAnchor="end" fill={theme.ink} fontFamily="var(--font-inter)" fontWeight="800" fontSize="22">
          {project.name}
        </text>
        {card(207, 66, -3, 0.9)}
        <text x="40" y="372" fill={theme.ink} opacity=".6" fontFamily="var(--font-jetbrains)" fontSize="11" letterSpacing="1.6">
          {stackLine}
        </text>
      </svg>
    );
  }

  if (layout === 2) {
    return (
      <svg {...svgProps}>
        {defs}
        {bg}
        <circle cx="560" cy="360" r="160" fill={theme.accent} opacity=".14" />
        {card(40, 44)}
        <text x="600" y="62" textAnchor="end" fill={theme.ink} opacity=".75" fontFamily="var(--font-jetbrains)" fontSize="12" letterSpacing="2.4">
          {kicker}
        </text>
        <text x="602" y="250" textAnchor="end" fill={theme.ink} fontFamily="var(--font-inter)" fontWeight="800" fontSize={title.length > 7 ? 44 : 54} letterSpacing="-1.5">
          {title}
        </text>
        <text x="600" y="282" textAnchor="end" fill={theme.ink} opacity=".82" fontFamily="var(--font-inter)" fontSize="15">
          {project.year} · {project.status}
        </text>
        <rect x="536" y="304" width="64" height="4" rx="2" fill={theme.accent} />
        <text x="600" y="360" textAnchor="end" fill={theme.ink} opacity=".6" fontFamily="var(--font-jetbrains)" fontSize="11" letterSpacing="1.6">
          {stackLine}
        </text>
      </svg>
    );
  }

  return (
    <svg {...svgProps}>
      {defs}
      {bg}
      <text x="40" y="62" fill={theme.ink} opacity=".7" fontFamily="var(--font-jetbrains)" fontSize="12" letterSpacing="2.4">
        {kicker}
      </text>
      <text x="38" y="128" fill={theme.ink} fontFamily="var(--font-inter)" fontWeight="800" fontSize={title.length > 7 ? 46 : 54} letterSpacing="-1.5">
        {title}
      </text>
      <text x="40" y="160" fill={theme.ink} opacity=".82" fontFamily="var(--font-inter)" fontSize="15">
        {project.year} · {project.status}
      </text>
      <rect x="40" y="186" width="64" height="4" rx="2" fill={theme.accent} />
      <text x="40" y="356" fill={theme.ink} opacity=".6" fontFamily="var(--font-jetbrains)" fontSize="11" letterSpacing="1.6">
        {stackLine}
      </text>
      {card(352, 44)}
    </svg>
  );
}

function CoverUI({ project }: { project: Project }) {
  const { accent, bg, soft } = project.theme;
  const ink = "#1d1d1f";
  const muted = "#8e8e93";
  const font = "var(--font-inter)";
  const header = (label: string) => (
    <>
      <rect x="14" y="14" width="222" height="30" rx="9" fill={soft} />
      <circle cx="30" cy="29" r="4" fill={bg} />
      <text x="42" y="33" fontFamily={font} fontSize="11" fontWeight="600" fill={ink}>
        {label}
      </text>
    </>
  );

  switch (project.cover) {
    case "invoice":
      return (
        <>
          {header("Invoice #1042")}
          <text x="18" y="74" fontFamily={font} fontSize="10" fill={muted}>Billed to</text>
          <text x="18" y="90" fontFamily={font} fontSize="12" fontWeight="600" fill={ink}>Northwind Studio</text>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(18 ${112 + i * 30})`}>
              <rect width="120" height="7" rx="3.5" fill="#e5e5ea" />
              <rect x="170" width="44" height="7" rx="3.5" fill="#d1d1d6" />
            </g>
          ))}
          <line x1="18" x2="232" y1="208" y2="208" stroke="#e5e5ea" />
          <text x="18" y="236" fontFamily={font} fontSize="11" fill={muted}>Total due</text>
          <text x="232" y="238" textAnchor="end" fontFamily={font} fontSize="20" fontWeight="800" fill={ink}>$4,820.00</text>
          <rect x="18" y="260" width="214" height="34" rx="10" fill={bg} />
          <text x="125" y="282" textAnchor="middle" fontFamily={font} fontSize="12" fontWeight="700" fill="#fff">Paid · Reconciled</text>
        </>
      );
    case "chart":
      return (
        <>
          {header("Live · api-gateway")}
          <text x="18" y="76" fontFamily={font} fontSize="10" fill={muted}>p95 latency</text>
          <text x="18" y="100" fontFamily={font} fontSize="22" fontWeight="800" fill={ink}>182ms</text>
          <polyline
            points="18,190 46,170 72,178 98,140 124,150 150,118 176,128 202,96 232,104"
            fill="none"
            stroke={bg}
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <polyline points="18,200 46,196 72,186 98,190 124,176 150,180 176,166 202,170 232,160" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={22 + i * 36} y={280 - [30, 46, 24, 58, 38, 50][i]} width="22" height={[30, 46, 24, 58, 38, 50][i]} rx="4" fill={i === 3 ? bg : soft} />
          ))}
        </>
      );
    case "map":
      return (
        <>
          {header("Route · 12 stops")}
          <rect x="14" y="56" width="222" height="170" rx="10" fill={soft} />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1="14" x2="236" y1={84 + i * 38} y2={84 + i * 38} stroke="#fff" strokeWidth="3" />
          ))}
          {[0, 1, 2].map((i) => (
            <line key={i} x1={70 + i * 62} x2={70 + i * 62} y1="56" y2="226" stroke="#fff" strokeWidth="3" />
          ))}
          <path d="M36 200 C 70 190, 80 140, 120 132 S 180 100, 210 78" fill="none" stroke={bg} strokeWidth="4" strokeDasharray="2 7" strokeLinecap="round" />
          <circle cx="36" cy="200" r="7" fill={bg} />
          <circle cx="120" cy="132" r="5" fill={accent} stroke={bg} strokeWidth="2" />
          <circle cx="210" cy="78" r="8" fill={accent} stroke="#fff" strokeWidth="3" />
          <text x="18" y="256" fontFamily={font} fontSize="10" fill={muted}>Next drop · Kemang</text>
          <text x="18" y="278" fontFamily={font} fontSize="16" fontWeight="800" fill={ink}>ETA 14 min</text>
          <rect x="168" y="262" width="64" height="24" rx="12" fill={bg} />
          <text x="200" y="278" textAnchor="middle" fontFamily={font} fontSize="10" fontWeight="700" fill="#fff">Synced</text>
        </>
      );
    case "shop":
      return (
        <>
          <rect x="14" y="14" width="222" height="160" rx="12" fill={soft} />
          <ellipse cx="125" cy="150" rx="46" ry="8" fill="#000" opacity=".08" />
          <path d="M100 70 h50 l-6 18 c14 10 16 36 6 58 h-50 c-10-22-8-48 6-58z" fill={bg} />
          <rect x="98" y="62" width="54" height="10" rx="5" fill={accent} />
          <text x="18" y="202" fontFamily={font} fontSize="13" fontWeight="700" fill={ink}>Studio Vessel</text>
          <text x="18" y="220" fontFamily={font} fontSize="10" fill={muted}>Sand · Stoneware</text>
          <text x="232" y="204" textAnchor="end" fontFamily={font} fontSize="15" fontWeight="800" fill={ink}>$48</text>
          <text x="18" y="244" fontFamily={font} fontSize="10" fill={muted}>Ships in 2–4 days · Free returns</text>
          <rect x="18" y="260" width="214" height="34" rx="10" fill={ink} />
          <text x="125" y="282" textAnchor="middle" fontFamily={font} fontSize="12" fontWeight="700" fill="#fff">Add to bag</text>
        </>
      );
    case "kanban":
      return (
        <>
          {header("Sprint 24 · 3 online")}
          {["Todo", "Doing", "Done"].map((col, c) => (
            <g key={col} transform={`translate(${14 + c * 75} 58)`}>
              <rect width="70" height="236" rx="9" fill={soft} />
              <text x="8" y="18" fontFamily={font} fontSize="9" fontWeight="700" fill={muted}>{col.toUpperCase()}</text>
              {Array.from({ length: [3, 2, 4][c] }).map((_, i) => (
                <g key={i} transform={`translate(6 ${28 + i * 48})`}>
                  <rect width="58" height="40" rx="6" fill="#fff" stroke="#e5e5ea" />
                  <rect x="6" y="8" width={i % 2 ? 30 : 42} height="5" rx="2.5" fill={c === 1 && i === 0 ? bg : "#d1d1d6"} />
                  <rect x="6" y="18" width="26" height="4" rx="2" fill="#e5e5ea" />
                  <circle cx="50" cy="31" r="4" fill={[accent, bg, "#fbbf24"][(i + c) % 3]} />
                </g>
              ))}
            </g>
          ))}
        </>
      );
    case "calendar":
    default:
      return (
        <>
          {header("Today · 18 bookings")}
          {Array.from({ length: 28 }).map((_, i) => {
            const x = 18 + (i % 7) * 31;
            const y = 62 + Math.floor(i / 7) * 30;
            const hot = i === 10;
            return (
              <g key={i}>
                <rect x={x} y={y} width="26" height="24" rx="6" fill={hot ? bg : i % 5 === 0 ? soft : "#f2f2f7"} />
                <text x={x + 13} y={y + 16} textAnchor="middle" fontFamily={font} fontSize="9" fontWeight="600" fill={hot ? "#fff" : muted}>
                  {i + 1}
                </text>
              </g>
            );
          })}
          <rect x="18" y="194" width="214" height="54" rx="10" fill={soft} />
          <rect x="18" y="194" width="5" height="54" rx="2.5" fill={bg} />
          <text x="32" y="216" fontFamily={font} fontSize="10" fill={muted}>Next · 10:30</text>
          <text x="32" y="236" fontFamily={font} fontSize="13" fontWeight="700" fill={ink}>dr. Sari — General check-up</text>
          <text x="18" y="282" fontFamily={font} fontSize="11" fontWeight="700" fill={bg}>Queue: 3 people ahead</text>
        </>
      );
  }
}
