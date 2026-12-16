"use client";

import type { ReactNode } from "react";
import { I } from "../icons";
import { FileIcon } from "./FileIcon";
import { Cover, Facts, Tags, factsOf } from "./Preview";
import { filesIn, getFile } from "./files";
import { t } from "@/lib/i18n";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details open className="group border-t border-line px-3 py-2">
      <summary className="flex cursor-default list-none items-center gap-1 text-[12px] font-bold text-fg outline-none focus-visible:text-accent [&::-webkit-details-marker]:hidden">
        <I.chevronRight size={12} strokeWidth={2.6} className="text-muted transition-transform group-open:rotate-90" /> {title}
      </summary>
      <div className="pt-1.5 pl-4">{children}</div>
    </details>
  );
}

/** Get Info: a small window with the facts about one file. */
export function InfoApp({ id }: { id: string }) {
  const item = getFile(id);
  if (!item) return <p className="p-6 text-[13px] text-muted">{t("This item can't be found.", "Item ini tidak ditemukan.")}</p>;
  const p = item.project;
  const tags = p?.stack ?? item.article?.tags;
  const inside = filesIn(item.id).length;
  const general: [string, ReactNode][] = [[t("Kind", "Jenis"), item.kind]];
  if (inside) general.push([t("Contains", "Berisi"), t(`${inside} items`, `${inside} item`)]);
  return (
    <div className="os-scroll h-full bg-win-2">
      <div className="flex items-center gap-3 p-3">
        <FileIcon item={item} size={44} />
        <div className="min-w-0">
          <div className="truncate text-[13px] font-bold text-fg">{item.name}</div>
          <div className="text-[11.5px] text-muted">{item.kind}</div>
        </div>
      </div>
      <Section title={t("General", "Umum")}>
        <Facts rows={[...general, ...factsOf(item)]} />
      </Section>
      {tags && (
        <Section title={t("Tags", "Tag")}>
          <Tags items={tags} />
        </Section>
      )}
      {p && (
        <Section title={t("Comments", "Keterangan")}>
          <p className="selectable text-[12px] leading-relaxed text-fg/85">{p.tagline}</p>
          {p.confidential && <p className="selectable mt-1.5 text-[12px] leading-relaxed text-muted">{p.confidential}</p>}
        </Section>
      )}
      {p && (item.type === "folder" || item.type === "case") && (
        <Section title="Preview">
          <div className="overflow-hidden rounded-md">
            <Cover project={p} />
          </div>
        </Section>
      )}
    </div>
  );
}
