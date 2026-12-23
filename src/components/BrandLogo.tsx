import { logos, type Logo, type LogoId } from "@/content/logos";

/** A site's own logo on a tile, as on a phone. `size` in pixels. */
export function BrandLogo({ id, size, className = "" }: { id: LogoId; size: number; className?: string }) {
  const logo: Logo = logos[id];
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden shadow-[inset_0_0_0_.5px_rgba(0,0,0,.12)] ${className}`} style={{ width: size, height: size, borderRadius: size * 0.25, background: logo.tile }} aria-hidden>
      <svg viewBox="0 0 24 24" fill={logo.color} style={{ width: logo.fills ? "100%" : "58%" }}>
        <path d={logo.path} />
      </svg>
    </span>
  );
}
