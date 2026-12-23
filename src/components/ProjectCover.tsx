import type { Project } from "@/content/types";
import { statusLabel } from "@/content/projects";
import { t as tr } from "@/lib/i18n";
import { backdropOf, coverOf, shotSrc } from "@/content/gallery";

/* eslint-disable @next/next/no-img-element -- pre-compressed AVIF, see content/gallery.ts */

/** The screens alone, without the colour behind them. Fills a box of 16 by 10. */
export function ScreenArt({ project, thumb = false }: { project: Project; thumb?: boolean }) {
  const { desktop, phone } = coverOf(project.slug)!;
  return (
    <div className="@container absolute top-1/2 left-0 aspect-[16/10] w-full -translate-y-1/2">
      <div
        className="absolute overflow-hidden bg-white shadow-[0_1.5cqw_4cqw_rgba(0,0,0,.35)]"
        style={thumb ? { left: "7cqw", top: "6cqw", width: "86cqw", borderRadius: "1.6cqw" } : { left: "6cqw", top: "8.5cqw", width: "74cqw", borderRadius: "1.2cqw" }}
      >
        <div className="flex items-center bg-[#f1f1f3]" style={{ height: "2.6cqw", gap: "0.6cqw", paddingInline: "1.3cqw" }}>
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} className="rounded-full" style={{ background: c, width: "0.9cqw", height: "0.9cqw" }} />
          ))}
        </div>
        <img
          src={shotSrc(project.slug, desktop, true)}
          srcSet={thumb ? undefined : `${shotSrc(project.slug, desktop, true)} 720w, ${shotSrc(project.slug, desktop)} 1920w`}
          sizes={thumb ? undefined : "(max-width: 768px) 70vw, 380px"}
          alt=""
          width={1920}
          height={1080}
          loading="lazy"
          decoding="async"
          className="block aspect-[16/9] w-full object-cover object-top"
        />
      </div>
      {!thumb && (
        <div
          className="absolute overflow-hidden bg-white shadow-[0_2cqw_5cqw_rgba(0,0,0,.45)]"
          style={{ right: "6cqw", top: "22cqw", width: "20cqw", borderRadius: "3cqw", border: "0.8cqw solid #111" }}
        >
          <img src={shotSrc(project.slug, phone, true)} alt="" width={400} height={844} loading="lazy" decoding="async" className="block aspect-[9/19] w-full object-cover object-top" />
        </div>
      )}
    </div>
  );
}

/**
 * The cover of a project that has real screenshots: a desktop screen in a window and a phone screen beside it, on
 * the product's own colour. Drawn in container units (cqw), so it is the same picture at any size, from a
 * Finder icon to a store banner. In a box of another shape (`h-full`, a square in Photos) it stays whole, centred on the colour.
 */
function ScreenCover({ project, className, variant }: { project: Project; className: string; variant: "full" | "thumb" }) {
  return (
    <div role="img" aria-label={`${project.name} cover`} className={`relative block aspect-[16/10] w-full overflow-hidden ${className}`} style={{ background: backdropOf(project.slug, project.theme.bg) }}>
      <ScreenArt project={project} thumb={variant === "thumb"} />
    </div>
  );
}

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
  /** `art` leaves out the words, for where the name stands under it. */
  variant?: "full" | "thumb" | "art";
  fit?: "meet" | "slice";
}) {
  if (coverOf(project.slug)) return <ScreenCover project={project} className={className} variant={variant === "thumb" ? "thumb" : "full"} />;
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

  if (variant === "art") {
    return (
      <svg {...svgProps}>
        {defs}
        {bg}
        <circle cx="560" cy="360" r="190" fill={theme.accent} opacity=".14" />
        {card(195, 44)}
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
        <text x="320" y="300" textAnchor="middle" fill={theme.ink} opacity=".1" fontFamily="var(--font-inter)" fontWeight="900" fontSize={Math.min(190, Math.floor(600 / (title.length * 0.66)))} letterSpacing="-4">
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
          {project.year} · {statusLabel(project.status)}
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
        {project.year} · {statusLabel(project.status)}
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

  // Mock interface art per project domain. Labels are illustrative, never real figures.
  switch (project.cover) {
    case "invoice":
      return (
        <>
          {header(tr("Encrypt · AES-256", "Enkripsi · AES-256"))}
          <text x="18" y="74" fontFamily={font} fontSize="10" fill={muted}>{tr("Plaintext", "Teks asli")}</text>
          {[0, 1].map((i) => (
            <rect key={i} x="18" y={84 + i * 14} width={i ? 150 : 210} height="7" rx="3.5" fill="#e5e5ea" />
          ))}
          <text x="18" y="134" fontFamily={font} fontSize="10" fill={muted}>{tr("Key", "Kunci")}</text>
          <rect x="18" y="142" width="214" height="22" rx="7" fill={soft} />
          <text x="28" y="157" fontFamily="var(--font-jetbrains)" fontSize="10" fill={ink}>••••••••••</text>
          <line x1="18" x2="232" y1="182" y2="182" stroke="#e5e5ea" />
          <text x="18" y="204" fontFamily={font} fontSize="10" fill={muted}>{tr("Ciphertext", "Teks rahasia")}</text>
          <text x="18" y="226" fontFamily="var(--font-jetbrains)" fontSize="11" fontWeight="600" fill={ink}>U2FsdGVkX1+q8vN…</text>
          <rect x="18" y="260" width="214" height="34" rx="10" fill={bg} />
          <text x="125" y="282" textAnchor="middle" fontFamily={font} fontSize="12" fontWeight="700" fill="#fff">{tr("Copy result", "Salin hasil")}</text>
        </>
      );
    case "chart":
      return (
        <>
          {header(tr("Price watch", "Pantau harga"))}
          <text x="18" y="76" fontFamily={font} fontSize="10" fill={muted}>{tr("Price history", "Riwayat harga")}</text>
          <text x="18" y="100" fontFamily={font} fontSize="18" fontWeight="800" fill={ink}>{tr("Real drop?", "Benar turun?")}</text>
          <polyline
            points="18,150 46,150 72,128 98,128 124,128 150,170 176,170 202,182 232,182"
            fill="none"
            stroke={bg}
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <line x1="18" x2="232" y1="196" y2="196" stroke={accent} strokeWidth="2" strokeDasharray="4 5" />
          <text x="232" y="212" textAnchor="end" fontFamily={font} fontSize="9" fill={muted}>{tr("lowest seen", "terendah")}</text>
          {[tr("Drops", "Turun"), tr("Rises", "Naik"), tr("Discounts", "Diskon"), "Restock"].map((label, i) => (
            <g key={label} transform={`translate(18 ${226 + (i % 2) * 34}) translate(${i > 1 ? 110 : 0} 0)`}>
              <rect width="104" height="26" rx="8" fill={i === 0 ? bg : soft} />
              <text x="52" y="17" textAnchor="middle" fontFamily={font} fontSize="10" fontWeight="700" fill={i === 0 ? "#fff" : ink}>
                {label}
              </text>
            </g>
          ))}
        </>
      );
    case "map":
      return (
        <>
          {header(tr("Trip · ISO Tank", "Trip · ISO Tank"))}
          <rect x="14" y="56" width="222" height="130" rx="10" fill={soft} />
          {[0, 1, 2].map((i) => (
            <line key={i} x1="14" x2="236" y1={84 + i * 38} y2={84 + i * 38} stroke="#fff" strokeWidth="3" />
          ))}
          {[0, 1, 2].map((i) => (
            <line key={i} x1={70 + i * 62} x2={70 + i * 62} y1="56" y2="186" stroke="#fff" strokeWidth="3" />
          ))}
          <path d="M36 166 C 70 156, 80 118, 120 112 S 180 86, 210 74" fill="none" stroke={bg} strokeWidth="4" strokeDasharray="2 7" strokeLinecap="round" />
          <circle cx="36" cy="166" r="7" fill={bg} />
          <circle cx="210" cy="74" r="8" fill={accent} stroke="#fff" strokeWidth="3" />
          {[tr("Pre-trip check", "Cek P2H"), tr("Loading", "Muat barang"), tr("Proof of delivery", "Bukti kirim")].map((step, i) => (
            <g key={step} transform={`translate(18 ${204 + i * 30})`}>
              <circle cx="7" cy="7" r="7" fill={i < 2 ? bg : "#e5e5ea"} />
              {i < 2 && <path d="M3.5 7.2l2.3 2.3 4.4-4.6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />}
              <text x="22" y="11" fontFamily={font} fontSize="11" fontWeight={i === 2 ? 700 : 500} fill={i < 2 ? muted : ink}>
                {step}
              </text>
            </g>
          ))}
        </>
      );
    case "shop":
      return (
        <>
          <rect x="14" y="14" width="222" height="130" rx="12" fill={soft} />
          <ellipse cx="125" cy="124" rx="50" ry="7" fill="#000" opacity=".08" />
          <rect x="82" y="58" width="86" height="56" rx="10" fill={bg} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={92 + i * 18} y="102" width="10" height="6" rx="2" fill={accent} />
          ))}
          <text x="18" y="168" fontFamily={font} fontSize="13" fontWeight="700" fill={ink}>USB-C Hub 7-in-1</text>
          {["Retail", "Dealer", "Master Dealer"].map((tier, i) => (
            <g key={tier} transform={`translate(18 ${180 + i * 20})`}>
              <text y="10" fontFamily={font} fontSize="10" fill={i === 1 ? ink : muted} fontWeight={i === 1 ? 700 : 400}>
                {tier}
              </text>
              <rect x="140" y="2" width={74 - i * 12} height="8" rx="4" fill={i === 1 ? bg : "#e5e5ea"} />
            </g>
          ))}
          <rect x="18" y="248" width="102" height="44" rx="10" fill={ink} />
          <text x="69" y="274" textAnchor="middle" fontFamily={font} fontSize="11" fontWeight="700" fill="#fff">{tr("Add to cart", "+ Keranjang")}</text>
          <rect x="128" y="248" width="104" height="44" rx="10" fill={soft} />
          <text x="180" y="274" textAnchor="middle" fontFamily={font} fontSize="11" fontWeight="700" fill={bg}>{tr("Scan warranty", "Scan garansi")}</text>
        </>
      );
    case "kanban":
      return (
        <>
          {header(tr("Orders · Table 07", "Pesanan · Meja 07"))}
          {[tr("New", "Baru"), tr("Preparing", "Disiapkan"), tr("Ready", "Siap")].map((col, c) => (
            <g key={col} transform={`translate(${14 + c * 75} 58)`}>
              <rect width="70" height="236" rx="9" fill={soft} />
              <text x="8" y="18" fontFamily={font} fontSize="9" fontWeight="700" fill={muted}>{col.toUpperCase()}</text>
              {Array.from({ length: [3, 2, 2][c] }).map((_, i) => (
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
          {header(tr("Choose your dates", "Pilih tanggal"))}
          {Array.from({ length: 28 }).map((_, i) => {
            const x = 18 + (i % 7) * 31;
            const y = 62 + Math.floor(i / 7) * 30;
            const picked = i >= 10 && i <= 13;
            return (
              <g key={i}>
                <rect x={x} y={y} width="26" height="24" rx="6" fill={picked ? bg : i % 5 === 0 ? soft : "#f2f2f7"} />
                <text x={x + 13} y={y + 16} textAnchor="middle" fontFamily={font} fontSize="9" fontWeight="600" fill={picked ? "#fff" : muted}>
                  {i + 1}
                </text>
              </g>
            );
          })}
          <rect x="18" y="194" width="214" height="54" rx="10" fill={soft} />
          <rect x="18" y="194" width="5" height="54" rx="2.5" fill={bg} />
          <text x="32" y="216" fontFamily={font} fontSize="10" fill={muted}>{tr("Tour package", "Paket tur")}</text>
          <text x="32" y="236" fontFamily={font} fontSize="13" fontWeight="700" fill={ink}>{tr("Labuan Bajo · 4 days", "Labuan Bajo · 4 hari")}</text>
          <rect x="18" y="260" width="214" height="34" rx="10" fill={bg} />
          <text x="125" y="282" textAnchor="middle" fontFamily={font} fontSize="12" fontWeight="700" fill="#fff">{tr("Book now", "Pesan sekarang")}</text>
        </>
      );
  }
}
