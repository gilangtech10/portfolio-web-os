import { Fragment, type ReactNode } from "react";
import type { Block } from "@/content/types";

/** Tiny inline formatter: **bold**, *italic* and `code`. */
export function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const t = m[0];
    if (t.startsWith("**")) parts.push(<strong key={k++} className="font-semibold text-fg">{t.slice(2, -2)}</strong>);
    else if (t.startsWith("`")) parts.push(<code key={k++} className="inline">{t.slice(1, -1)}</code>);
    else parts.push(<em key={k++}>{t.slice(1, -1)}</em>);
    last = m.index + t.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts.map((p, i) => <Fragment key={i}>{p}</Fragment>)}</>;
}

export function CodeBlock({ code, lang, caption, file }: { code: string; lang: string; caption?: string; file?: string }) {
  return (
    <figure className="my-6 overflow-hidden rounded-xl border border-line bg-code">
      <div className="flex items-center justify-between border-b border-line px-4 py-2 font-mono text-[11px] text-muted">
        <span className="flex items-center gap-2">
          <span className="flex gap-1.5">
            <i className="size-2.5 rounded-full bg-[#ff5f57]" />
            <i className="size-2.5 rounded-full bg-[#febc2e]" />
            <i className="size-2.5 rounded-full bg-[#28c840]" />
          </span>
          {file ?? caption ?? "snippet"}
        </span>
        <span className="uppercase tracking-wider">{lang}</span>
      </div>
      <pre className="os-scroll selectable overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-fg">
        <code>{code}</code>
      </pre>
      {caption && file && <figcaption className="border-t border-line px-4 py-2 text-xs text-muted">{caption}</figcaption>}
    </figure>
  );
}

export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose-os selectable text-[15.5px] text-fg/85">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "p":
            return <p key={i} className="my-4"><Inline text={b.text} /></p>;
          case "h2":
            return <h2 key={i} className="mt-10 mb-3 text-[22px] font-bold tracking-tight text-fg">{b.text}</h2>;
          case "h3":
            return <h3 key={i} className="mt-8 mb-2 text-lg font-semibold text-fg">{b.text}</h3>;
          case "list": {
            const Tag = b.ordered ? "ol" : "ul";
            return (
              <Tag key={i} className={`my-4 space-y-2 pl-5 ${b.ordered ? "list-decimal" : "list-disc"} marker:text-muted`}>
                {b.items.map((it, j) => <li key={j} className="pl-1 leading-relaxed"><Inline text={it} /></li>)}
              </Tag>
            );
          }
          case "code":
            return <CodeBlock key={i} code={b.code} lang={b.lang} caption={b.caption} />;
          case "quote":
            return (
              <blockquote key={i} className="my-8 border-l-2 border-accent pl-5 text-xl font-medium leading-snug tracking-tight text-fg">
                “{b.text}”{b.cite && <cite className="mt-2 block text-sm not-italic text-muted">{b.cite}</cite>}
              </blockquote>
            );
          case "callout":
            return (
              <aside key={i} className="my-6 rounded-xl border border-line bg-win-2 p-4">
                <div className="mb-1 font-mono text-[11px] uppercase tracking-widest text-accent">Note / {b.title}</div>
                <p className="text-[14.5px] leading-relaxed"><Inline text={b.text} /></p>
              </aside>
            );
        }
      })}
    </div>
  );
}

export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`kicker font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted ${className}`}>{children}</div>;
}
