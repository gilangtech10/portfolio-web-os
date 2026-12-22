import type { ReactNode, SVGProps } from "react";
import type { AppId } from "./meta";
import { profile } from "@/content/profile";
import { locale, t } from "@/lib/i18n";

/* ───────────────────────── App icons (macOS-style squircles) ───────────────────────── */

/** Calendar's icon shows today, like the real one. Icons only render on the client, after mount. */
function CalendarGlyph() {
  const now = new Date();
  return (
    <>
      <text x="50" y="35" textAnchor="middle" fontSize="15" fontWeight="700" fill="#FF3B30" fontFamily="var(--font-inter)">
        {now.toLocaleDateString(locale(), { weekday: "short" }).toUpperCase()}
      </text>
      <text x="50" y="79" textAnchor="middle" fontSize="44" fontWeight="300" fill="#1C1C1E" fontFamily="var(--font-inter)">
        {now.getDate()}
      </text>
    </>
  );
}

const iconStyles: Record<AppId, { bg: string; glyph: ReactNode }> = {
  projects: {
    bg: "linear-gradient(180deg,#5AB4FF 0%,#1F6FEB 100%)",
    glyph: (
      <>
        <path d="M18 34a6 6 0 0 1 6-6h16l6 7h30a6 6 0 0 1 6 6v29a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill="#D7ECFF" />
        <path d="M18 42a6 6 0 0 1 6-6h52a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill="#fff" />
        <rect x="30" y="50" width="26" height="4" rx="2" fill="#1F6FEB" />
        <rect x="30" y="59" width="40" height="4" rx="2" fill="#9CC9FF" />
      </>
    ),
  },
  about: {
    bg: "linear-gradient(180deg,#B48CFF 0%,#6D3BE8 100%)",
    glyph: (
      <>
        <rect x="22" y="20" width="56" height="60" rx="14" fill="#fff" />
        <circle cx="50" cy="42" r="10" fill="#6D3BE8" />
        <path d="M32 70c2-10 9-15 18-15s16 5 18 15z" fill="#6D3BE8" />
        <circle cx="72" cy="26" r="6" fill="#FF6FB1" stroke="#fff" strokeWidth="3" />
      </>
    ),
  },
  resume: {
    bg: "linear-gradient(180deg,#FF8A65 0%,#E6452E 100%)",
    glyph: (
      <>
        <rect x="26" y="18" width="48" height="64" rx="7" fill="#fff" />
        <circle cx="40" cy="34" r="6" fill="#E6452E" />
        <rect x="50" y="30" width="16" height="4" rx="2" fill="#E6452E" />
        <rect x="50" y="37" width="12" height="3" rx="1.5" fill="#F7B4A7" />
        <rect x="34" y="50" width="32" height="3.5" rx="1.75" fill="#F7B4A7" />
        <rect x="34" y="58" width="32" height="3.5" rx="1.75" fill="#F7B4A7" />
        <rect x="34" y="66" width="22" height="3.5" rx="1.75" fill="#F7B4A7" />
      </>
    ),
  },
  journal: {
    bg: "linear-gradient(180deg,#6FDCA0 0%,#17945A 100%)",
    glyph: (
      <>
        <path d="M50 30c-8-7-20-9-32-7v48c12-2 24 0 32 7 8-7 20-9 32-7V23c-12-2-24 0-32 7z" fill="#fff" />
        <path d="M50 30v48" stroke="#17945A" strokeOpacity=".35" strokeWidth="2.5" />
        <path d="M26 35c6-.6 11 .2 16 2.6M26 45c6-.6 11 .2 16 2.6M26 55c6-.6 11 .2 16 2.6M58 47.6c5-2.4 10-3.2 16-2.6M58 57.6c5-2.4 10-3.2 16-2.6" fill="none" stroke="#17945A" strokeOpacity=".45" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M62 24.5c3.6-1.2 7.3-1.8 11-1.9V40l-5.5-4.5L62 41z" fill="#FF6B57" />
      </>
    ),
  },
  notes: {
    bg: "linear-gradient(180deg,#FFFFFF 0%,#F1F0EC 100%)",
    glyph: (
      <>
        <path d="M0 0h100v27H0z" fill="#FFCB2E" />
        <path d="M0 27h100v3H0z" fill="#E9AE0B" />
        {[12, 24, 36, 48, 60, 72, 84].map((x) => (
          <circle key={x} cx={x + 2} cy="35.5" r="1.5" fill="#B9B6AE" />
        ))}
        {[50, 64, 78].map((y) => (
          <rect key={y} x="17" y={y} width={y === 78 ? 38 : 66} height="3.2" rx="1.6" fill="#C9C6BE" />
        ))}
      </>
    ),
  },
  research: {
    bg: "linear-gradient(180deg,#8E8CFF 0%,#4B3FD6 100%)",
    glyph: (
      <>
        <rect x="26" y="16" width="44" height="58" rx="6" fill="#fff" />
        {[28, 36, 44].map((y) => (
          <rect key={y} x="33" y={y} width={y === 44 ? 18 : 30} height="3.5" rx="1.75" fill="#4B3FD6" opacity=".45" />
        ))}
        <circle cx="62" cy="64" r="13" fill="none" stroke="#FFD24A" strokeWidth="6" />
        <path d="m71 73 9 9" stroke="#FFD24A" strokeWidth="7" strokeLinecap="round" />
      </>
    ),
  },
  certificates: {
    bg: "linear-gradient(180deg,#FFC46B 0%,#E8781A 100%)",
    glyph: (
      <>
        <path d="M38 58 32 84l11-6 7 9 5-27zM62 58l6 26-11-6-7 9-5-27z" fill="#C8410A" />
        <circle cx="50" cy="44" r="24" fill="#fff" />
        <circle cx="50" cy="44" r="16" fill="none" stroke="#E8781A" strokeWidth="4" />
        <path d="m42 44 5.5 5.5L59 38" fill="none" stroke="#E8781A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  mail: {
    bg: "linear-gradient(180deg,#FF7AB6 0%,#E02478 100%)",
    glyph: (
      <>
        <rect x="18" y="28" width="64" height="44" rx="7" fill="#fff" />
        <path d="m21 32 29 22 29-22" fill="none" stroke="#E02478" strokeWidth="5" strokeLinejoin="round" />
        <circle cx="78" cy="28" r="7" fill="#FFD84D" stroke="#fff" strokeWidth="3" />
      </>
    ),
  },
  messages: {
    bg: "linear-gradient(180deg,#6BE28A 0%,#1FB855 100%)",
    glyph: <path d="M50 23c-18.2 0-33 11.2-33 25 0 8 5 15.2 12.8 19.7-.5 4.3-2.6 7.8-5.6 10.4 5.8-.2 11-2.3 14.9-6 3.4.6 7.1.9 10.9.9 18.2 0 33-11.2 33-25S68.2 23 50 23z" fill="#fff" />,
  },
  browser: {
    bg: "linear-gradient(180deg,#4FD6C8 0%,#0B7C8F 100%)",
    glyph: (
      <>
        <circle cx="50" cy="50" r="31" fill="#fff" />
        <g fill="none" stroke="#0B7C8F" strokeWidth="3.5" opacity=".55">
          <ellipse cx="50" cy="50" rx="13" ry="29" />
          <path d="M21 50h58M25 35h50M25 65h50" />
        </g>
        <path d="m54 52 29 11-12.5 5.5L65 81z" fill="#FF6A3D" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" />
      </>
    ),
  },
  terminal: {
    bg: "linear-gradient(180deg,#3A3A3C 0%,#0B0B0C 100%)",
    glyph: (
      <>
        <rect x="16" y="20" width="68" height="60" rx="8" fill="#141416" stroke="#4A4A4E" strokeWidth="2" />
        <path d="m28 40 12 9-12 9" fill="none" stroke="#3EF08A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="46" y="56" width="20" height="5" rx="2.5" fill="#E5E5E7" />
      </>
    ),
  },
  crypto: {
    bg: "linear-gradient(180deg,#4A4E75 0%,#1F2136 100%)",
    glyph: (
      <>
        <g fontFamily="var(--font-jetbrains)" fontSize="13" fontWeight="700" fill="#fff" opacity=".2">
          <text x="10" y="24">K7$X</text>
          <text x="62" y="24">Q#4</text>
          <text x="8" y="92">9ZB</text>
          <text x="58" y="92">M%2H</text>
        </g>
        <path d="M36 46V36a14 14 0 0 1 28 0v10" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
        <rect x="26" y="44" width="48" height="36" rx="9" fill="#EF8354" />
        <circle cx="50" cy="59" r="5" fill="#1F2136" />
        <rect x="47.5" y="60" width="5" height="11" rx="2.5" fill="#1F2136" />
      </>
    ),
  },
  sketch: {
    bg: "linear-gradient(180deg,#FFFFFF 0%,#E9E9EE 100%)",
    glyph: (
      <>
        {[30, 44, 58, 72].map((v) => (
          <g key={v} fill="#C9CBD3">
            {[30, 44, 58, 72].map((h) => (
              <circle key={h} cx={h} cy={v} r="1.6" />
            ))}
          </g>
        ))}
        <rect x="20" y="24" width="34" height="24" rx="3" fill="#BFE0FF" stroke="#1F6FEB" strokeWidth="3.5" transform="rotate(-4 37 36)" />
        <ellipse cx="66" cy="66" rx="15" ry="11" fill="#FFE27A" stroke="#F59E0B" strokeWidth="3.5" />
        <path d="M30 70c8-14 18-20 26-22" fill="none" stroke="#FF453A" strokeWidth="4" strokeLinecap="round" />
        <path d="m51 41 9 6-10 4" fill="none" stroke="#FF453A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" transform="translate(-1 6)" />
      </>
    ),
  },
  settings: {
    bg: "linear-gradient(180deg,#B8BCC4 0%,#6B7079 100%)",
    glyph: (
      <g transform="translate(50 50)">
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x="-4.5" y="-33" width="9" height="13" rx="2.5" fill="#EDEEF0" transform={`rotate(${i * 30})`} />
        ))}
        <circle r="24" fill="#EDEEF0" />
        <circle r="15" fill="#5E636B" />
        <circle r="7" fill="#EDEEF0" />
      </g>
    ),
  },
  calculator: {
    bg: "linear-gradient(180deg,#4A4A4E 0%,#1C1C1E 100%)",
    glyph: (
      <>
        <rect x="22" y="16" width="56" height="14" rx="4" fill="#0B0B0C" />
        <rect x="52" y="21" width="20" height="4" rx="2" fill="#F2F2F7" />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <circle key={`${r}${c}`} cx={30 + c * 20} cy={44 + r * 18} r="7.5" fill={c === 2 ? "#FF9F0A" : r === 0 ? "#A5A5AA" : "#5A5A5E"} />
          )),
        )}
      </>
    ),
  },
  clock: {
    bg: "linear-gradient(180deg,#2C2C2E 0%,#000 100%)",
    glyph: (
      <>
        <circle cx="50" cy="50" r="33" fill="#fff" />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x="49" y="20" width="2" height={i % 3 === 0 ? 7 : 4} rx="1" fill="#1C1C1E" transform={`rotate(${i * 30} 50 50)`} />
        ))}
        <rect x="48" y="32" width="4" height="20" rx="2" fill="#1C1C1E" transform="rotate(-50 50 50)" />
        <rect x="48.5" y="25" width="3" height="27" rx="1.5" fill="#1C1C1E" transform="rotate(62 50 50)" />
        <rect x="49.3" y="24" width="1.4" height="32" rx=".7" fill="#FF9F0A" transform="rotate(160 50 50)" />
        <circle cx="50" cy="50" r="3" fill="#FF9F0A" />
      </>
    ),
  },
  weather: {
    bg: "linear-gradient(180deg,#5BC0FF 0%,#1E6FE0 100%)",
    glyph: (
      <>
        <circle cx="40" cy="40" r="15" fill="#FFD23F" />
        <path d="M34 74a13 13 0 0 1 1.5-25.9A17 17 0 0 1 68 52a11 11 0 0 1-1 22z" fill="#fff" />
      </>
    ),
  },
  calendar: {
    bg: "linear-gradient(180deg,#FFFFFF 0%,#ECECEF 100%)",
    glyph: <CalendarGlyph />,
  },
  photos: {
    bg: "linear-gradient(180deg,#FFFFFF 0%,#EDEDF0 100%)",
    glyph: (
      <>
        <rect x="26" y="22" width="50" height="40" rx="6" fill="#FFB547" transform="rotate(-9 51 42)" />
        <rect x="22" y="32" width="56" height="46" rx="6" fill="#fff" stroke="#D1D1D6" strokeWidth="1.5" />
        <rect x="27" y="37" width="46" height="36" rx="3" fill="#8FD3FF" />
        <circle cx="61" cy="47" r="5" fill="#FFCC00" />
        <path d="M27 73V63l12-12 10 10 7-6 17 15v3z" fill="#2FB36D" />
        <path d="M27 73v-5l9-8 14 13z" fill="#1E8A52" />
      </>
    ),
  },
  music: {
    bg: "linear-gradient(180deg,#FF6A88 0%,#F5223F 100%)",
    glyph: (
      <path
        d="M66 22v38.5a9.5 8 0 1 1-5-7V35.6L42 40v27.5a9.5 8 0 1 1-5-7V30.4a3 3 0 0 1 2.3-2.9l23-5.4A3 3 0 0 1 66 25z"
        fill="#fff"
      />
    ),
  },
  reminders: {
    bg: "linear-gradient(180deg,#FFFFFF 0%,#EDEDF0 100%)",
    glyph: (
      <>
        {[
          { y: 32, c: "#0A84FF" },
          { y: 50, c: "#FF453A" },
          { y: 68, c: "#FF9F0A" },
        ].map(({ y, c }) => (
          <g key={y}>
            <circle cx="30" cy={y} r="6.5" fill="none" stroke={c} strokeWidth="3" />
            {y === 32 && <circle cx="30" cy={y} r="3.2" fill={c} />}
            <rect x="43" y={y - 2} width={y === 68 ? 24 : 34} height="4" rx="2" fill="#C7C7CC" />
          </g>
        ))}
      </>
    ),
  },
  maps: {
    bg: "#F1EDE3",
    glyph: (
      <>
        <path d="M0 64 38 100H0z" fill="#9FD3F7" />
        <path d="M60 0h40v34c-14 2-26-4-40-34z" fill="#B9E4A8" />
        <path d="M-4 40 104 70" stroke="#fff" strokeWidth="9" />
        <path d="M30 -4 64 104" stroke="#FFD15C" strokeWidth="8" />
        <path d="M70 -4 46 104" stroke="#fff" strokeWidth="5" />
        <path d="M50 26a13 13 0 0 1 13 13c0 10-13 23-13 23S37 49 37 39a13 13 0 0 1 13-13z" fill="#FF3B30" stroke="#fff" strokeWidth="2.5" />
        <circle cx="50" cy="39" r="4.5" fill="#fff" />
      </>
    ),
  },
  project: {
    bg: "linear-gradient(180deg,#F2F2F4 0%,#D4D6DB 100%)",
    glyph: (
      <>
        <rect x="22" y="26" width="56" height="44" rx="6" fill="#1F3A5F" />
        <rect x="28" y="33" width="22" height="4" rx="2" fill="#7CC4FF" />
        <rect x="56" y="33" width="16" height="28" rx="3" fill="#fff" />
        <path d="m30 58 8-8 6 5 6-9" fill="none" stroke="#7CC4FF" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  article: {
    bg: "linear-gradient(180deg,#FFFFFF 0%,#E6E7EA 100%)",
    glyph: (
      <>
        <path d="M30 18h28l14 14v44a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V24a6 6 0 0 1 6-6z" fill="#fff" stroke="#C9CBD1" strokeWidth="2" />
        <path d="M58 18v14h14" fill="#EEF0F3" stroke="#C9CBD1" strokeWidth="2" />
        {[42, 50, 58, 66].map((y) => (
          <rect key={y} x="33" y={y} width={y === 66 ? 18 : 30} height="3" rx="1.5" fill="#9DA1AA" />
        ))}
      </>
    ),
  },
  store: {
    bg: "linear-gradient(180deg,#4FC3FF 0%,#1B6DF3 100%)",
    glyph: (
      <>
        <path d="M37 38v-5a13 13 0 0 1 26 0v5" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M27.5 36h45a5 5 0 0 1 5 4.6l2.7 34a7 7 0 0 1-7 7.4H26.800a7 7 0 0 1-7-7.4l2.7-34a5 5 0 0 1 5-4.6z" fill="#fff" />
        <path d="M50 47v20M41 59l9 9 9-9" fill="none" stroke="#1B6DF3" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  product: {
    bg: "linear-gradient(180deg,#4FC3FF 0%,#1B6DF3 100%)",
    glyph: <path d="M50 28v36M33 49l17 17 17-17" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />,
  },
  message: {
    bg: "linear-gradient(180deg,#FF7AB6 0%,#E02478 100%)",
    glyph: <path d="m22 34 28 22 28-22v34a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5z" fill="#fff" />,
  },
  compose: {
    bg: "linear-gradient(180deg,#FF7AB6 0%,#E02478 100%)",
    glyph: <path d="m24 76 5-19 34-34 14 14-34 34z" fill="#fff" />,
  },
  cipher: {
    bg: "linear-gradient(180deg,#4A4E75 0%,#1F2136 100%)",
    glyph: <path d="M36 46V36a14 14 0 0 1 28 0v10M26 46h48v34H26z" fill="#EF8354" />,
  },
  setting: {
    bg: "linear-gradient(180deg,#B8BCC4 0%,#6B7079 100%)",
    glyph: <circle cx="50" cy="50" r="20" fill="none" stroke="#fff" strokeWidth="12" />,
  },
  note: {
    bg: "linear-gradient(180deg,#FFF6CF 0%,#FFE48A 100%)",
    glyph: (
      <>
        {[30, 44, 58, 72].map((y) => (
          <rect key={y} x="20" y={y - 2} width={y === 72 ? 34 : 60} height="4" rx="2" fill="#C99A00" opacity=".5" />
        ))}
      </>
    ),
  },
  info: {
    bg: "linear-gradient(180deg,#F2F2F4 0%,#D4D6DB 100%)",
    glyph: (
      <>
        <circle cx="50" cy="50" r="30" fill="#0A84FF" />
        <circle cx="50" cy="36" r="4.5" fill="#fff" />
        <rect x="46" y="45" width="8" height="22" rx="4" fill="#fff" />
      </>
    ),
  },
  system: {
    bg: "linear-gradient(180deg,#2C2C30 0%,#0E0E10 100%)",
    glyph: (
      <text x="50" y="62" textAnchor="middle" fontSize="34" fontWeight="800" fill="#fff" fontFamily="var(--font-inter)">
        {profile.initials}
      </text>
    ),
  },
};

export function AppIcon({ app, size = 56, className = "" }: { app: AppId; size?: number; className?: string }) {
  const s = iconStyles[app];
  return (
    <div
      className={`relative shrink-0 overflow-hidden ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.25,
        background: s.bg,
        boxShadow: `inset 0 0 0 0.5px rgba(255,255,255,.35), inset 0 1px 0 rgba(255,255,255,.35), 0 ${size * 0.04}px ${size * 0.12}px rgba(0,0,0,.28)`,
      }}
      aria-hidden
    >
      <svg viewBox="0 0 100 100" width={size} height={size} className="absolute inset-0">
        {s.glyph}
      </svg>
    </div>
  );
}

/** The red "1" in the corner of an icon that is `size` wide. */
export function Badge({ size }: { size: number }) {
  const d = size * 0.36;
  return (
    <span className="absolute grid place-items-center rounded-full bg-[#ff3b30] leading-none font-semibold text-white shadow-[0_1px_3px_rgba(0,0,0,.3)]" style={{ width: d, height: d, top: -d * 0.28, right: -d * 0.28, fontSize: d * 0.62 }}>
      1<span className="sr-only"> new message</span>
    </span>
  );
}

/* ───────────────────────── Glyph icons ───────────────────────── */

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function make(path: ReactNode, opts: { fill?: boolean } = {}) {
  return function Icon({ size = 16, ...rest }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={opts.fill ? "currentColor" : "none"}
        stroke={opts.fill ? "none" : "currentColor"}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        {...rest}
      >
        {path}
      </svg>
    );
  };
}

export const I = {
  search: make(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>),
  wifi: make(<><path d="M2 8.5a15 15 0 0 1 20 0" /><path d="M5 12a10.5 10.5 0 0 1 14 0" /><path d="M8.5 15.5a5.5 5.5 0 0 1 7 0" /><circle cx="12" cy="19" r="1" fill="currentColor" /></>),
  battery: make(<><rect x="2" y="7" width="18" height="10" rx="2.5" /><rect x="4" y="9" width="12" height="6" rx="1" fill="currentColor" stroke="none" /><path d="M22 11v2" /></>),
  toggles: make(<><rect x="3" y="4" width="18" height="7" rx="3.5" /><circle cx="16.5" cy="7.5" r="2" fill="currentColor" /><rect x="3" y="13" width="18" height="7" rx="3.5" /><circle cx="7.5" cy="16.5" r="2" fill="currentColor" /></>),
  x: make(<path d="M6 6l12 12M18 6 6 18" />),
  minus: make(<path d="M6 12h12" />),
  plus: make(<path d="M12 6v12M6 12h12" />),
  expand: make(<><path d="M14 4h6v6" /><path d="M10 20H4v-6" /></>),
  shrink: make(<><path d="M20 10h-6V4" /><path d="M4 14h6v6" /></>),
  arrowUpRight: make(<><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>),
  arrowLeft: make(<><path d="M19 12H5" /><path d="m11 18-6-6 6-6" /></>),
  arrowRight: make(<><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>),
  chevronLeft: make(<path d="m15 18-6-6 6-6" />),
  chevronRight: make(<path d="m9 18 6-6-6-6" />),
  chevronDown: make(<path d="m6 9 6 6 6-6" />),
  grid: make(<><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>),
  list: make(<><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" fill="currentColor" /><circle cx="4.5" cy="12" r="1" fill="currentColor" /><circle cx="4.5" cy="18" r="1" fill="currentColor" /></>),
  columns: make(<><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16M15 4v16" /></>),
  eye: make(<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" /></>),
  info: make(<><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.8h.01" /></>),
  copy: make(<><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.5" /><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" /></>),
  play: make(<path d="M7 4.5v15l12.5-7.5z" />, { fill: true }),
  pause: make(<path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z" />, { fill: true }),
  compose: make(<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></>),
  inbox: make(<><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z" /></>),
  send: make(<><path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4z" /></>),
  file: make(<><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></>),
  star: make(<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" />),
  folder: make(<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />),
  tag: make(<><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" /><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" /></>),
  github: make(<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />),
  globe: make(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>),
  lock: make(<><rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>),
  reload: make(<><path d="M20 12a8 8 0 1 1-2.3-5.6L20 8.5" /><path d="M20 3.5v5h-5" /></>),
  photo: make(<><rect x="3" y="4.5" width="18" height="15" rx="3" /><circle cx="8.5" cy="9.7" r="1.6" /><path d="m4 17 4.8-4.4 3.4 3 3.3-3.6L20.5 17" /></>),
  bubble: make(<path d="M12 3.8c-5 0-9 3.3-9 7.5 0 2.4 1.3 4.5 3.4 5.9-.1 1.2-.7 2.3-1.6 3.1 1.7-.1 3.2-.7 4.4-1.6.9.2 1.8.3 2.8.3 5 0 9-3.4 9-7.7s-4-7.5-9-7.5z" />),
  mail: make(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>),
  gear: make(<><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" /><circle cx="12" cy="12" r="6.2" /></>),
  tabs: make(<><rect x="8" y="8" width="12" height="12" rx="3" /><path d="M4 15.5V7a3 3 0 0 1 3-3h8.5" /></>),
  share: make(<><path d="M12 15V3.5M8 7l4-4 4 4" /><path d="M8 10.5H6.5A1.5 1.5 0 0 0 5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7a1.5 1.5 0 0 0-1.5-1.5H16" /></>),
  arrowUp: make(<path d="M12 19V5.5M6 11l6-6 6 6" />),
  pushpin: make(<><path d="M9 4h6l-.8 6 3.3 3.5h-11L9.8 10z" /><path d="M12 13.5V20" /></>),
  checklist: make(<><circle cx="6" cy="7" r="2.6" /><circle cx="6" cy="17" r="2.6" /><path d="M4.9 17l.9.9 1.5-1.8M12 7h8M12 17h8" /></>),
  pin: make(<><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>),
  download: make(<><path d="M12 4v11" /><path d="m7 10 5 5 5-5" /><path d="M5 20h14" /></>),
  check: make(<path d="m5 12 5 5 9-10" />),
  sun: make(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>),
  moon: make(<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />),
  monitor: make(<><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>),
  cloud: make(<path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18z" />),
  cloudSun: make(<><path d="M12 3v1.5M5.6 5.6l1 1M3 12h1.5M18.4 5.6l-1 1" /><path d="M8.5 10.5a4 4 0 0 1 7.3-1.6" /><path d="M9 20h8a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.6 1.4A2.8 2.8 0 0 0 9 20z" /></>),
  rain: make(<><path d="M7 15h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 15z" /><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3" /></>),
  storm: make(<><path d="M7 15h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 15z" /><path d="m12 15-2 4h4l-2 4" /></>),
  snow: make(<><path d="M7 14h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 14z" /><path d="M8 18h.01M12 18h.01M16 18h.01M10 21h.01M14 21h.01" /></>),
  fog: make(<><path d="M4 10h16M3 14h18M6 18h12" /></>),
  terminal: make(<><path d="m5 8 4 4-4 4" /><path d="M12 17h7" /></>),
  sidebar: make(<><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></>),
  trash: make(<><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></>),
  reply: make(<><path d="m9 14-5-5 5-5" /><path d="M4 9h10a6 6 0 0 1 6 6v4" /></>),
  sparkle: make(<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />),
  person: make(<><circle cx="12" cy="4.5" r="1.8" /><path d="M4.5 9l5 1.2v4L7.5 21M19.5 9l-5 1.2v4l2 6.8M9.5 14.2h5" /></>),
  clock: make(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
};

export function WeatherIcon({ code, size = 16 }: { code: number | null | undefined; size?: number }) {
  if (code == null) return <I.cloud size={size} />;
  if (code === 0) return <I.sun size={size} />;
  if (code <= 2) return <I.cloudSun size={size} />;
  if (code === 3) return <I.cloud size={size} />;
  if (code === 45 || code === 48) return <I.fog size={size} />;
  if (code >= 71 && code <= 77) return <I.snow size={size} />;
  if (code >= 95) return <I.storm size={size} />;
  return <I.rain size={size} />;
}

export function weatherLabel(code: number | null | undefined) {
  if (code == null) return t("Unavailable", "Tidak tersedia");
  if (code === 0) return t("Clear sky", "Cerah");
  if (code === 1) return t("Mostly clear", "Cerah berawan");
  if (code === 2) return t("Partly cloudy", "Berawan sebagian");
  if (code === 3) return t("Overcast", "Mendung");
  if (code === 45 || code === 48) return t("Fog", "Berkabut");
  if (code >= 51 && code <= 57) return t("Drizzle", "Gerimis");
  if (code >= 61 && code <= 67) return t("Rain", "Hujan");
  if (code >= 71 && code <= 77) return t("Snow", "Salju");
  if (code >= 80 && code <= 82) return t("Showers", "Hujan lokal");
  if (code >= 95) return t("Thunderstorms", "Badai petir");
  return t("Cloudy", "Berawan");
}
