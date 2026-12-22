"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type ReactNode } from "react";
import { I } from "../icons";
import { IOS_EASE } from "./gesture";
import { t } from "@/lib/i18n";

/* The building blocks of an iOS list: a large heading, a search field and rounded groups of rows. */

export const LargeTitle = ({ children, sub }: { children: ReactNode; sub?: ReactNode }) => (
  <div className="px-1 pb-2">
    <h2 className="text-[34px] leading-tight font-bold tracking-tight text-fg">{children}</h2>
    {sub && <p className="text-[14px] text-muted">{sub}</p>}
  </div>
);

export function SearchField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <label className="mb-5 flex h-11 items-center gap-2 rounded-full bg-black/[.06] px-3.5 text-muted dark:bg-white/[.12]">
      <I.search size={17} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t("Search", "Cari")}
        aria-label={label}
        enterKeyHint="search"
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent text-[17px] text-fg outline-none placeholder:text-muted"
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label={t("Clear search", "Hapus pencarian")} className="grid size-[18px] place-items-center rounded-full bg-faint text-win">
          <I.x size={10} strokeWidth={3.4} />
        </button>
      )}
    </label>
  );
}

/** Rows that belong together. The lines between them start where the text does. */
export const ListGroup = ({ children, footer }: { children: ReactNode; footer?: ReactNode }) => (
  <section className="mb-6">
    <div className="overflow-hidden rounded-[22px] bg-(--cell)">{children}</div>
    {footer && <p className="px-4 pt-2 text-[13px] leading-snug text-muted">{footer}</p>}
  </section>
);

/** A row that opens to show more under it. `start`: open from the beginning. */
export function Fold({ title, sub, start = false, children }: { title: ReactNode; sub?: ReactNode; start?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(start);
  return (
    <div className="group pl-4">
      <div className="border-b border-line group-last:border-0">
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 py-3 pr-4 text-left active:opacity-60">
          <span className="min-w-0 flex-1">
            <span className="block text-[17px] leading-snug font-semibold text-fg">{title}</span>
            {sub && <span className="mt-0.5 block text-[14px] leading-snug text-muted">{sub}</span>}
          </span>
          <I.chevronRight size={16} strokeWidth={2.4} className={`shrink-0 text-faint transition-transform duration-300 ${open ? "rotate-90" : ""}`} />
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: IOS_EASE }} className="overflow-hidden">
              <div className="selectable pr-4 pb-4 text-[15px] leading-relaxed text-fg/80">{children}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** The coloured square in front of a row in Settings. */
export const RowIcon = ({ color, children }: { color: string; children: ReactNode }) => (
  <span className="grid size-[30px] shrink-0 place-items-center rounded-[8px] text-white" style={{ background: color }}>
    {children}
  </span>
);

export function ListRow({ icon, title, sub, value, onClick, danger }: { icon?: ReactNode; title: ReactNode; sub?: ReactNode; value?: ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick} className="group flex w-full items-center gap-3.5 pl-4 text-left active:bg-hover">
      {icon}
      <span className="flex min-h-[52px] min-w-0 flex-1 items-center gap-2 border-b border-line py-2 pr-3.5 group-last:border-0">
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-[17px] leading-snug ${danger ? "text-[#ff3b30]" : "text-fg"}`}>{title}</span>
          {sub && <span className="block truncate text-[13px] text-muted">{sub}</span>}
        </span>
        {value && <span className="shrink-0 text-[16px] text-muted">{value}</span>}
        {!danger && <I.chevronRight size={15} strokeWidth={2.4} className="shrink-0 text-faint" />}
      </span>
    </button>
  );
}
