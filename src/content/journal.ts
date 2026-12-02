import type { Article } from "./types";

export const articles: Article[] = [
  {
    slug: "idempotent-payment-apis",
    title: "Designing idempotent APIs for payments",
    excerpt:
      "Networks fail, users double-click and webhooks arrive twice. Here's how I make sure a retry never becomes a second charge.",
    category: "Backend",
    date: "2026-11-18",
    readTime: "7 min read",
    tags: ["API design", "Payments", "PostgreSQL"],
    blocks: [
      {
        type: "p",
        text: "Every payment system eventually meets the same bug: a customer is charged twice. Usually nobody wrote anything wrong — a mobile network dropped the response, the client retried, and the server happily did the work again. **Idempotency** is the property that makes that retry safe.",
      },
      { type: "h2", text: "The contract" },
      {
        type: "p",
        text: "The client generates a unique key for each *intent* — not each request — and sends it in an `Idempotency-Key` header. The server promises that the same key always produces the same result, no matter how many times it arrives.",
      },
      {
        type: "code",
        lang: "sql",
        caption: "A table that remembers what we already did",
        code: `create table idempotency_keys (
  key          text primary key,
  request_hash text not null,
  status       text not null default 'in_progress',
  response     jsonb,
  created_at   timestamptz not null default now()
);`,
      },
      { type: "h2", text: "Three cases to handle" },
      {
        type: "list",
        ordered: true,
        items: [
          "**New key** — insert the row as `in_progress`, do the work, store the response.",
          "**Completed key** — return the stored response without touching the payment provider.",
          "**Key still in progress** — return `409 Conflict` and let the client retry with back-off.",
        ],
      },
      {
        type: "callout",
        title: "Hash the request body",
        text: "If the same key arrives with a different body, reject it. Otherwise a buggy client can reuse a key and silently receive the response for a different order.",
      },
      { type: "h2", text: "Webhooks are retries too" },
      {
        type: "p",
        text: "Payment providers deliver webhooks at least once. Store the provider's event ID with a unique constraint and treat a duplicate insert as success. The handler should be a pure function of the event, not of the order in which events arrive.",
      },
      {
        type: "quote",
        text: "Assume every message will be delivered twice and some will arrive in the wrong order. Then design so that it doesn't matter.",
      },
      {
        type: "p",
        text: "None of this is glamorous, but it's the difference between a support queue full of refund requests and a system people trust with their money.",
      },
    ],
  },
  {
    slug: "postgres-rls-multi-tenant",
    title: "Row-level security for multi-tenant SaaS",
    excerpt:
      "Forgetting a WHERE clause shouldn't leak another customer's data. Let the database enforce tenant isolation for you.",
    category: "Databases",
    date: "2026-10-02",
    readTime: "8 min read",
    tags: ["PostgreSQL", "Security", "SaaS"],
    blocks: [
      {
        type: "p",
        text: "In a shared-schema SaaS, every table has a `tenant_id` and every query must filter by it. That's thousands of places to get it right — and one place to get it wrong is enough for a breach.",
      },
      { type: "h2", text: "Push the rule into the database" },
      {
        type: "code",
        lang: "sql",
        code: `alter table invoices enable row level security;

create policy tenant_isolation on invoices
  using (workspace_id = current_setting('app.workspace_id')::uuid);`,
      },
      {
        type: "p",
        text: "Now the application sets `app.workspace_id` at the start of each transaction, and PostgreSQL filters every read and write. Code that forgets to filter still returns only the current tenant's rows.",
      },
      { type: "h2", text: "Things that bite" },
      {
        type: "list",
        items: [
          "Table owners bypass RLS — connect as a separate, non-owner role.",
          "Use `set_config(..., true)` so the setting is scoped to the transaction and can't leak through a pooled connection.",
          "Background jobs need the tenant too; wrap them in the same helper.",
          "Index `workspace_id` first in composite indexes, or policies get slow.",
        ],
      },
      {
        type: "callout",
        title: "Test it like an attacker",
        text: "I run a nightly job that replays sampled production queries under a random different tenant. Any row returned is a failing test.",
      },
      {
        type: "p",
        text: "RLS isn't a silver bullet, but it turns tenant isolation from a convention into a guarantee — and guarantees are much easier to sleep on.",
      },
    ],
  },
  {
    slug: "boring-technology-2026",
    title: "The case for boring technology in 2026",
    excerpt:
      "New tools are fun. Shipping on time is more fun. How I decide when a shiny dependency earns its place.",
    category: "Engineering",
    date: "2026-08-21",
    readTime: "5 min read",
    tags: ["Architecture", "Decision making"],
    blocks: [
      {
        type: "p",
        text: "Every team has a limited number of innovation tokens. Spend one on a new database and you have fewer left for the product itself. My default stack is deliberately unexciting: PostgreSQL, a typed API layer, a server-rendered React front end and a single deploy target.",
      },
      { type: "h2", text: "My three questions" },
      {
        type: "list",
        ordered: true,
        items: [
          "What problem do we have **today** that the boring option can't solve?",
          "Who will debug this at 2 a.m., and have they used it before?",
          "How do we get out if it doesn't work?",
        ],
      },
      {
        type: "p",
        text: "If the answers are vague, the boring option wins. If they're specific — like Pulse needing columnar storage for billions of events — the new tool earns its token.",
      },
      {
        type: "quote",
        text: "Boring doesn't mean old. It means the failure modes are well known.",
      },
      {
        type: "p",
        text: "The goal isn't to avoid change. It's to make each change on purpose, with a clear reason and a way back.",
      },
    ],
  },
  {
    slug: "server-components-data-fetching",
    title: "Server Components changed how I fetch data",
    excerpt:
      "After two years with React Server Components in production, here's what stuck: colocated queries, streaming and fewer API endpoints.",
    category: "Frontend",
    date: "2026-06-12",
    readTime: "6 min read",
    tags: ["React", "Next.js", "Performance"],
    blocks: [
      {
        type: "p",
        text: "The biggest change wasn't speed — it was where the code lives. Data fetching moved next to the component that renders it, and a whole layer of 'BFF' endpoints disappeared.",
      },
      { type: "h2", text: "Stream the important part first" },
      {
        type: "code",
        lang: "tsx",
        code: `export default function Dashboard() {
  return (
    <>
      <Totals />            {/* fast, cached aggregate */}
      <Suspense fallback={<TableSkeleton />}>
        <RecentInvoices />  {/* slower, streams in */}
      </Suspense>
    </>
  );
}`,
      },
      {
        type: "p",
        text: "Users see the numbers they came for in a few hundred milliseconds while the long table streams in. No client-side waterfall, no loading spinner for the whole page.",
      },
      { type: "h2", text: "What I still keep on the client" },
      {
        type: "list",
        items: [
          "Anything that reacts to every keystroke or pointer move.",
          "Optimistic updates where the UI must feel instant.",
          "Browser-only APIs: storage, media, geolocation.",
        ],
      },
      {
        type: "callout",
        title: "Rule of thumb",
        text: "Start on the server. Move a component to the client only when it needs state, effects or the browser.",
      },
    ],
  },
  {
    slug: "observability-on-a-budget",
    title: "Observability on a startup budget",
    excerpt:
      "You don't need a platform team to know why production is slow. A minimal setup that covers 90% of incidents.",
    category: "DevOps",
    date: "2026-03-30",
    readTime: "6 min read",
    tags: ["Observability", "OpenTelemetry", "Ops"],
    blocks: [
      {
        type: "p",
        text: "Most early incidents fall into three buckets: something is slow, something is erroring, or something stopped running. You can catch all three with a surprisingly small toolkit.",
      },
      { type: "h2", text: "The minimal kit" },
      {
        type: "list",
        items: [
          "**Structured logs** with a request ID on every line.",
          "**RED metrics** per endpoint: rate, errors, duration (p50/p95/p99).",
          "**Traces** only for requests slower than a threshold — sampling keeps costs sane.",
          "**Heartbeats** for cron jobs, alerting when one doesn't check in.",
        ],
      },
      {
        type: "p",
        text: "OpenTelemetry gives you all of these with one SDK, and you can switch vendors later without touching application code.",
      },
      {
        type: "callout",
        title: "Alert on symptoms, not causes",
        text: "Page someone when users feel pain (error rate, latency SLO). CPU at 90% is a dashboard, not an alarm.",
      },
      {
        type: "p",
        text: "Start with one dashboard per service and one alert per SLO. Add more only after an incident proves you needed it.",
      },
    ],
  },
  {
    slug: "crdt-lessons",
    title: "Shipping a CRDT-based app: lessons learned",
    excerpt:
      "Local-first sounds magical until you have to delete something. Notes from building Taskflow's real-time sync.",
    category: "Open Source",
    date: "2025-12-08",
    readTime: "9 min read",
    tags: ["CRDT", "Local-first", "Realtime"],
    blocks: [
      {
        type: "p",
        text: "CRDTs promise that every replica converges without a central authority. In practice they do — but your product decisions still have to make sense when two people do conflicting things at once.",
      },
      { type: "h2", text: "Deletion is a product question" },
      {
        type: "p",
        text: "If Alice deletes a card while Bob edits its title offline, what should happen when they sync? The CRDT will happily keep Bob's edit on a deleted card. We chose to resurrect the card with a small notice — losing work felt worse than a surprise.",
      },
      { type: "h2", text: "Ordering without renumbering" },
      {
        type: "code",
        lang: "ts",
        code: `// Insert between two cards without touching the others
const position = generateKeyBetween(prev?.position ?? null, next?.position ?? null);`,
      },
      {
        type: "p",
        text: "Fractional indexing gives each card a sortable string. Concurrent moves create different keys, and ties are broken by client ID — deterministic on every device.",
      },
      {
        type: "list",
        items: [
          "Snapshot regularly; history grows faster than you think.",
          "Keep presence (cursors) out of the persisted document.",
          "Property-based tests are the only way to trust a merge function.",
        ],
      },
      {
        type: "quote",
        text: "The algorithm guarantees convergence. It doesn't guarantee the result makes sense to a human.",
      },
    ],
  },
];

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });
}
