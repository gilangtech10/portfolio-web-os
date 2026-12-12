"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { prefersLessMotion } from "./hooks";
import { profile } from "@/content/profile";

/**
 * Something that drops down from the menu bar. As on a Mac it is there at once and fades when it closes;
 * `swap`: another one opens in its place, so it goes at once too.
 */
export function Drop({ show, swap, className, children }: { show: boolean; swap?: boolean; className?: string; children: ReactNode }) {
  return (
    <AnimatePresence custom={swap}>
      {show && (
        <motion.div
          className={className}
          variants={{ here: { opacity: 1, pointerEvents: "auto", transition: { duration: 0 } }, gone: (now?: boolean) => ({ opacity: 0, pointerEvents: "none", transition: { duration: now ? 0 : 0.2 } }) }}
          initial="here"
          animate="here"
          exit="gone"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Blinks the chosen menu item once, then does what it says. */
export function confirmPick(item: HTMLElement, then: () => void) {
  if (prefersLessMotion()) return then();
  if (item.getAnimations().length) return;
  const off = { backgroundColor: "transparent", color: "var(--fg)" };
  const on = { backgroundColor: "var(--accent)", color: "var(--accent-ink)" };
  item.animate([{ ...off, offset: 0, easing: "steps(1)" }, { ...on, offset: 0.5 }, { ...on, offset: 1 }], { duration: 130 }).onfinish = then;
}

/** Floats inside the window, a little away from its edge. */
export function Sidebar({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <aside className={`os-scroll floating flex w-52 shrink-0 flex-col gap-4 px-2 py-3 ${className}`}>{children}</aside>;
}

export function SidebarSection({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div>
      {title && <div className="mb-1 px-2 text-[11px] font-semibold text-faint">{title}</div>}
      <div className="flex flex-col gap-px">{children}</div>
    </div>
  );
}

export function SidebarItem({ active, onClick, icon, label, count }: { active?: boolean; onClick?: () => void; icon?: ReactNode; label: string; count?: number | string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 rounded-lg px-2 py-[5px] text-left text-[13px] transition ${active ? "bg-black/[.08] font-medium text-fg dark:bg-white/[.1]" : "text-fg/85 hover:bg-hover"}`}
    >
      {icon && <span className={active ? "text-accent" : "text-accent/90"}>{icon}</span>}
      <span className="flex-1 truncate">{label}</span>
      {count !== undefined && <span className="text-[11px] text-faint">{count}</span>}
    </button>
  );
}

export function Segmented<T extends string>({ value, options, onChange, size = "md" }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; size?: "sm" | "md" }) {
  return (
    <div className="inline-flex rounded-full bg-black/[.06] p-0.5 dark:bg-white/[.08]" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-full font-medium whitespace-nowrap transition ${size === "sm" ? "px-2 py-0.5 text-[12px]" : "px-3 py-1 text-[13px]"} ${
            value === o.value ? "bg-win text-fg shadow-[0_1px_2px_rgba(0,0,0,.15),0_0_0_.5px_rgba(0,0,0,.06)]" : "text-muted hover:text-fg"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Btn({ children, onClick, variant = "default", className = "", type = "button" }: { children: ReactNode; onClick?: () => void; variant?: "default" | "primary" | "ghost"; className?: string; type?: "button" | "submit" }) {
  const styles = {
    primary: "bg-accent text-accent-ink shadow-sm hover:opacity-90",
    default: "border border-line-strong bg-win text-fg shadow-[0_1px_1px_rgba(0,0,0,.04)] hover:bg-hover",
    ghost: "text-fg hover:bg-hover",
  }[variant];
  return (
    <button type={type} onClick={onClick} className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${styles} ${className}`}>
      {children}
    </button>
  );
}

export function Chip({ children, active, onClick }: { children: ReactNode; active?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-[12px] font-medium transition ${active ? "border-accent bg-accent text-accent-ink" : "border-line-strong text-fg/80 hover:bg-hover"}`}
    >
      {children}
    </button>
  );
}

export function Avatar({ size = 64, className = "" }: { size?: number; className?: string }) {
  const radius = size * 0.26;
  if (profile.photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profile.photo}
        alt={profile.name}
        width={size}
        height={size}
        className={`shrink-0 object-cover ${className}`}
        style={{ width: size, height: size, borderRadius: radius }}
      />
    );
  }
  // Black-and-white studio-portrait placeholder until a real photo is set in profile.photo.
  return (
    <div
      className={`relative shrink-0 overflow-hidden ${className}`}
      style={{ width: size, height: size, borderRadius: radius, background: "radial-gradient(90% 80% at 35% 25%, #8a8a8e 0%, #4a4a4e 45%, #1c1c1e 100%)" }}
      aria-label={`${profile.name}, portrait placeholder`}
      role="img"
    >
      <svg viewBox="14 16 72 72" width={size} height={size} className="absolute inset-0" aria-hidden>
        <defs>
          <linearGradient id="pf-skin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#d6d6d8" />
            <stop offset="1" stopColor="#8e8e93" />
          </linearGradient>
          <linearGradient id="pf-coat" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a3a3c" />
            <stop offset="1" stopColor="#0b0b0c" />
          </linearGradient>
        </defs>
        <path d="M10 100c1-20 16-33 40-33s39 13 40 33z" fill="url(#pf-coat)" />
        <path d="M43 60h14v10c-2 3-12 3-14 0z" fill="#8e8e93" />
        <ellipse cx="50" cy="42" rx="14.5" ry="17" fill="url(#pf-skin)" />
        <path d="M35.5 40c-1-13 6-20 15-20 10 0 16 7 14.5 19-2-6-7-9-14.5-9-8 0-13 4-15 10z" fill="#1c1c1e" />
        <path d="M30 76c6 4 13 6 20 6s14-2 20-6" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth="1.5" />
      </svg>
      <div className="noise absolute inset-0" />
    </div>
  );
}
