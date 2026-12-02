import type { Project } from "./types";

// Fictional case studies. Names, clients and numbers are illustrative.
export const projects: Project[] = [
  {
    slug: "ledgerly",
    name: "Ledgerly",
    tagline: "Multi-tenant invoicing and bookkeeping for small agencies",
    summary:
      "Ledgerly is a SaaS platform that lets small agencies send invoices, reconcile bank feeds and close the month in an afternoon. I led the product from an empty repository to 3,000 paying workspaces.",
    category: "SaaS",
    year: 2026,
    client: "Ledgerly Inc. (seed-stage startup)",
    role: "Lead full stack engineer",
    duration: "14 months",
    team: "4 engineers, 1 designer, 1 PM",
    status: "Live",
    stack: ["Next.js", "TypeScript", "tRPC", "PostgreSQL", "Drizzle", "Redis", "Stripe", "AWS"],
    links: { live: "https://example.com", repo: "https://github.com/" },
    theme: { bg: "#1F3A5F", ink: "#FFFFFF", accent: "#7CC4FF", soft: "#E8F2FF" },
    cover: "invoice",
    metrics: [
      { value: "3,000+", label: "Paying workspaces" },
      { value: "$14M", label: "Invoiced per month" },
      { value: "180ms", label: "p95 API latency" },
      { value: "0", label: "Cross-tenant leaks" },
    ],
    architecture: [
      { layer: "Client", items: ["Next.js App Router", "React Server Components", "Tailwind UI kit"] },
      { layer: "API", items: ["tRPC routers", "Zod contracts", "Row-level security"] },
      { layer: "Workers", items: ["BullMQ queues", "Bank-feed sync", "PDF rendering"] },
      { layer: "Data", items: ["PostgreSQL 16", "Redis cache", "S3 document store"] },
    ],
    sections: [
      {
        heading: "The problem",
        body: "Agencies were juggling spreadsheets, a generic invoicing tool and their bank portal. Reconciliation took days, and nobody trusted the numbers until the accountant touched them. Ledgerly needed to feel as simple as a spreadsheet while being strict enough for an audit.",
      },
      {
        heading: "Designing the ledger",
        body: "Everything is a double-entry journal underneath. Invoices, payments and fees are projections over immutable entries, which made features like partial payments, credit notes and multi-currency fall out of the model instead of becoming special cases. The UI never shows the word 'debit' — but the database always balances.",
      },
      {
        heading: "Tenant isolation by default",
        body: "Every query runs inside a transaction that sets the current workspace, and PostgreSQL row-level security policies do the filtering. Application code cannot forget a WHERE clause because it never writes one. A nightly job replays a sample of queries as a different tenant to prove the policies hold.",
      },
      {
        heading: "Fast where it matters",
        body: "Dashboards are React Server Components that stream totals first and tables second. Expensive aggregates are materialised per month and invalidated by triggers, so the home screen renders in under 300ms even for workspaces with 40,000 invoices.",
      },
    ],
    challenges: [
      {
        title: "Bank feeds are chaos",
        body: "Six providers, six date formats and duplicated transactions. A normalisation layer with idempotency keys per provider transaction reduced duplicate matches from 4% to effectively zero.",
      },
      {
        title: "PDFs at scale",
        body: "Invoice PDFs moved from on-request Puppeteer rendering to a queue with cached templates, cutting render cost by 70% and removing timeouts during month-end spikes.",
      },
      {
        title: "Migrations without downtime",
        body: "Expand–migrate–contract migrations, enforced by a CI check that blocks destructive DDL in the same release as the code that stops using a column.",
      },
    ],
    snippet: {
      lang: "ts",
      file: "server/db/with-tenant.ts",
      code: `export async function withTenant<T>(
  workspaceId: string,
  run: (tx: Tx) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    // RLS policies read this setting — app code never filters by tenant.
    await tx.execute(
      sql\`select set_config('app.workspace_id', \${workspaceId}, true)\`,
    );
    return run(tx);
  });
}`,
    },
  },
  {
    slug: "pulse",
    name: "Pulse",
    tagline: "Real-time observability for teams without a platform team",
    summary:
      "Pulse ingests logs, metrics and traces from small engineering teams and turns them into dashboards that update live. I built the ingestion pipeline and the streaming dashboard front end.",
    category: "Realtime",
    year: 2025,
    client: "Pulse Analytics",
    role: "Full stack engineer (ingestion + dashboards)",
    duration: "10 months",
    team: "3 engineers",
    status: "Live",
    stack: ["Go", "ClickHouse", "Kafka", "WebSockets", "React", "Vite", "uPlot", "Kubernetes"],
    links: { live: "https://example.com" },
    theme: { bg: "#123B36", ink: "#FFFFFF", accent: "#5EEAD4", soft: "#E3F6F2" },
    cover: "chart",
    metrics: [
      { value: "2.1B", label: "Events / day" },
      { value: "<1s", label: "Ingest-to-chart" },
      { value: "11×", label: "Cheaper than v1" },
      { value: "60fps", label: "Live chart rendering" },
    ],
    architecture: [
      { layer: "Edge", items: ["Go collectors", "OTLP + HTTP intake", "Per-key rate limits"] },
      { layer: "Stream", items: ["Kafka topics", "Schema registry", "Back-pressure"] },
      { layer: "Storage", items: ["ClickHouse cluster", "TTL tiers", "Materialised views"] },
      { layer: "Client", items: ["React + uPlot", "WebSocket fan-out", "Query builder"] },
    ],
    sections: [
      {
        heading: "The problem",
        body: "Small teams either pay enterprise observability prices or run a fragile self-hosted stack. Pulse's first version stored everything in PostgreSQL, which was simple until a single noisy customer could slow down every dashboard.",
      },
      {
        heading: "Moving to columnar storage",
        body: "I led the migration to ClickHouse with materialised views for the common roll-ups (per-minute, per-service, per-endpoint). Queries that took 9 seconds on PostgreSQL returned in 80ms, and storage dropped by 11× thanks to compression.",
      },
      {
        heading: "Live without melting the browser",
        body: "Dashboards subscribe to topics over a single WebSocket. The server batches updates into 250ms frames and the client draws with uPlot on a canvas, keeping 60fps with 30 live series on a mid-range laptop.",
      },
      {
        heading: "Fair by design",
        body: "Every API key has a token bucket at the edge and its own Kafka partition key, so one customer's incident can't become everyone's incident.",
      },
    ],
    challenges: [
      {
        title: "Exactly-once is a lie",
        body: "We accepted at-least-once delivery and made inserts idempotent with ReplacingMergeTree and deterministic event IDs.",
      },
      {
        title: "Cardinality explosions",
        body: "A guardrail rejects new label combinations above a per-tenant budget and surfaces the offending label in the UI instead of silently dropping data.",
      },
      {
        title: "Cold queries",
        body: "Older partitions moved to object storage with a query planner that warns before scanning more than 30 days.",
      },
    ],
    snippet: {
      lang: "go",
      file: "ingest/batcher.go",
      code: `func (b *Batcher) Run(ctx context.Context) {
\tticker := time.NewTicker(250 * time.Millisecond)
\tdefer ticker.Stop()
\tfor {
\t\tselect {
\t\tcase ev := <-b.in:
\t\t\tb.buf = append(b.buf, ev)
\t\t\tif len(b.buf) >= b.max { b.flush(ctx) }
\t\tcase <-ticker.C:
\t\t\tb.flush(ctx)
\t\tcase <-ctx.Done():
\t\t\tb.flush(context.Background())
\t\t\treturn
\t\t}
\t}
}`,
    },
  },
  {
    slug: "kirim",
    name: "Kirim",
    tagline: "Last-mile delivery tracking with a driver app that works offline",
    summary:
      "Kirim connects merchants, dispatchers and drivers for same-day deliveries across Greater Jakarta. I built the routing API and the offline-first driver app.",
    category: "Mobile",
    year: 2024,
    client: "Kirim Logistics",
    role: "Backend & mobile engineer",
    duration: "18 months",
    team: "7 engineers",
    status: "Acquired",
    stack: ["NestJS", "PostgreSQL", "PostGIS", "React Native", "Expo", "SQLite", "Redis", "GCP"],
    links: { live: "https://example.com" },
    theme: { bg: "#7A3B1E", ink: "#FFFFFF", accent: "#FDBA74", soft: "#FFF1E6" },
    cover: "map",
    metrics: [
      { value: "38k", label: "Deliveries / day" },
      { value: "2M", label: "GPS pings / day" },
      { value: "−23%", label: "Avg. route distance" },
      { value: "99.2%", label: "Proof-of-delivery sync" },
    ],
    architecture: [
      { layer: "Driver app", items: ["React Native + Expo", "SQLite outbox", "Background location"] },
      { layer: "API", items: ["NestJS modules", "REST + webhooks", "JWT device auth"] },
      { layer: "Routing", items: ["PostGIS clustering", "VRP solver worker", "ETA model"] },
      { layer: "Data", items: ["PostgreSQL + PostGIS", "Redis geo index", "BigQuery export"] },
    ],
    sections: [
      {
        heading: "The problem",
        body: "Drivers lose signal in parking basements and narrow alleys, exactly where deliveries happen. The old app failed silently, so proof-of-delivery photos vanished and customers called support asking where their package was.",
      },
      {
        heading: "Offline first, not offline maybe",
        body: "Every action in the driver app writes to a local SQLite outbox first and syncs in order when the network returns. The UI never waits on the server; it shows a small sync badge instead. Conflicts are resolved by the server using vector clocks per delivery.",
      },
      {
        heading: "Smarter batches",
        body: "Dispatch used to be a spreadsheet. A PostGIS clustering step groups nearby drops, then a vehicle-routing worker orders stops by time window. Average route distance fell by 23% in the first quarter.",
      },
      {
        heading: "Tracking customers can trust",
        body: "Live tracking pages read from a Redis geo index updated every 5 seconds and fall back to the ETA model when a driver goes quiet, so customers see a reasonable estimate instead of a frozen dot.",
      },
    ],
    challenges: [
      {
        title: "Battery vs. accuracy",
        body: "Adaptive GPS sampling — frequent while moving, sparse while parked — cut battery drain by 40% without hurting ETA accuracy.",
      },
      {
        title: "Old Android devices",
        body: "Image compression moved on-device with a size budget per photo so uploads succeed on 3G.",
      },
      {
        title: "Due diligence",
        body: "Clean module boundaries and an up-to-date OpenAPI spec made the acquisition's technical review take two weeks instead of two months.",
      },
    ],
    snippet: {
      lang: "ts",
      file: "app/sync/outbox.ts",
      code: `export async function enqueue(action: DriverAction) {
  await db.runAsync(
    "insert into outbox (id, type, payload, created_at) values (?, ?, ?, ?)",
    [action.id, action.type, JSON.stringify(action.payload), Date.now()],
  );
  scheduleSync(); // drains in order once the network is back
}`,
    },
  },
  {
    slug: "lumen",
    name: "Lumen Commerce",
    tagline: "A headless storefront that loads before you blink",
    summary:
      "Lumen is a headless commerce storefront for an independent homeware brand. I rebuilt it on a modern stack, focusing on speed, search, and a checkout that never surprises the buyer.",
    category: "E-commerce",
    year: 2025,
    client: "Lumen Home Goods",
    role: "Solo full stack developer",
    duration: "5 months",
    team: "Me + 1 designer",
    status: "Live",
    stack: ["Next.js", "Medusa", "PostgreSQL", "Meilisearch", "Stripe", "Cloudinary", "Vercel"],
    links: { live: "https://example.com", repo: "https://github.com/" },
    theme: { bg: "#8A4F45", ink: "#FFFFFF", accent: "#F8C9B8", soft: "#FBEFEA" },
    cover: "shop",
    metrics: [
      { value: "+31%", label: "Conversion rate" },
      { value: "0.9s", label: "LCP on 4G" },
      { value: "40ms", label: "Search response" },
      { value: "100", label: "Accessibility score" },
    ],
    architecture: [
      { layer: "Storefront", items: ["Next.js + RSC", "Edge caching", "Image CDN"] },
      { layer: "Commerce", items: ["Medusa modules", "Inventory sync", "Promotions engine"] },
      { layer: "Search", items: ["Meilisearch", "Typo tolerance", "Faceted filters"] },
      { layer: "Payments", items: ["Stripe Payment Element", "Webhooks", "Idempotent orders"] },
    ],
    sections: [
      {
        heading: "The problem",
        body: "The old theme-based store took six seconds to show a product on mobile, search returned nothing for small typos, and shipping costs appeared only at the last step — the moment most buyers left.",
      },
      {
        heading: "Static where possible, dynamic where needed",
        body: "Product pages are prerendered and revalidated on inventory webhooks; only price and stock stream in dynamically. The result is a page that feels instant while staying accurate.",
      },
      {
        heading: "Search people can actually use",
        body: "Meilisearch with synonyms ('couch' ↔ 'sofa') and typo tolerance replaced the default search. Zero-result searches dropped by 68%, and those that remain are logged for merchandising.",
      },
      {
        heading: "A checkout without surprises",
        body: "Delivery ranges and the full total appear on the product page. Payment failures keep the basket and explain what to do next. Orders are created with idempotency keys so double-clicks never double-charge.",
      },
    ],
    challenges: [
      {
        title: "Inventory drift",
        body: "Warehouse counts and web stock disagreed weekly. A reconciliation job with an audit log made the source of truth explicit.",
      },
      {
        title: "Heavy imagery",
        body: "Art-directed images with AVIF and blur placeholders kept the brand's photography while cutting page weight by 62%.",
      },
      {
        title: "SEO migration",
        body: "Over 900 redirects mapped and tested in CI so the relaunch kept organic traffic intact.",
      },
    ],
    snippet: {
      lang: "ts",
      file: "app/api/checkout/route.ts",
      code: `export async function POST(req: Request) {
  const body = CheckoutSchema.parse(await req.json());
  const key = req.headers.get("Idempotency-Key") ?? crypto.randomUUID();
  const order = await commerce.orders.createFromCart(body.cartId, {
    idempotencyKey: key,
  });
  return Response.json({ orderId: order.id });
}`,
    },
  },
  {
    slug: "taskflow",
    name: "Taskflow",
    tagline: "An open-source, local-first kanban board with real-time collaboration",
    summary:
      "Taskflow is an open-source project board that works offline and syncs instantly when collaborators are online. It started as a weekend experiment with CRDTs and grew into a community project.",
    category: "Open Source",
    year: 2025,
    client: "Open-source community",
    role: "Creator & maintainer",
    duration: "Ongoing since 2024",
    team: "Me + 23 contributors",
    status: "Open source",
    stack: ["React", "Yjs", "Hono", "Cloudflare Workers", "Durable Objects", "SQLite", "Vitest"],
    links: { repo: "https://github.com/", live: "https://example.com" },
    theme: { bg: "#3B2A6B", ink: "#FFFFFF", accent: "#C4B5FD", soft: "#F1ECFF" },
    cover: "kanban",
    metrics: [
      { value: "6.4k", label: "GitHub stars" },
      { value: "23", label: "Contributors" },
      { value: "<50ms", label: "Sync latency (same region)" },
      { value: "100%", label: "Usable offline" },
    ],
    architecture: [
      { layer: "Client", items: ["React", "Yjs document", "IndexedDB persistence"] },
      { layer: "Sync", items: ["WebSocket provider", "Awareness (cursors)", "Snapshots"] },
      { layer: "Edge", items: ["Hono on Workers", "Durable Object per board", "Auth tokens"] },
      { layer: "Storage", items: ["D1 / SQLite", "R2 attachments", "Version history"] },
    ],
    sections: [
      {
        heading: "Why another kanban board?",
        body: "Most boards stop working the moment Wi-Fi drops, and the self-hosted ones are heavy. Taskflow aims to be the board you can run on a free tier and still use on a plane.",
      },
      {
        heading: "Local-first with CRDTs",
        body: "Each board is a Yjs document persisted to IndexedDB. Edits apply locally and merge automatically when peers reconnect — no 'someone else edited this card' dialogs.",
      },
      {
        heading: "One Durable Object per board",
        body: "A Cloudflare Durable Object holds each board's live session, relays updates and snapshots state to SQLite every few seconds. It scales to zero when nobody is looking.",
      },
      {
        heading: "Community",
        body: "Clear contribution guides, good-first-issue labels and a 24-hour review promise helped grow the project to 23 contributors. Releases are automated with changesets.",
      },
    ],
    challenges: [
      {
        title: "Ordering cards",
        body: "Fractional indexing keeps card order stable under concurrent moves without renumbering the whole column.",
      },
      {
        title: "Document growth",
        body: "Periodic snapshots and garbage collection keep long-lived boards under 200KB.",
      },
      {
        title: "Testing merges",
        body: "Property-based tests simulate thousands of random concurrent edits to prove every replica converges.",
      },
    ],
    snippet: {
      lang: "ts",
      file: "worker/board.ts",
      code: `export class Board extends DurableObject {
  doc = new Y.Doc();

  async webSocketMessage(ws: WebSocket, msg: ArrayBuffer) {
    Y.applyUpdate(this.doc, new Uint8Array(msg));
    for (const peer of this.ctx.getWebSockets()) {
      if (peer !== ws) peer.send(msg);
    }
    this.scheduleSnapshot();
  }
}`,
    },
  },
  {
    slug: "klinikplus",
    name: "Klinik+",
    tagline: "Appointments, queues and patient records for neighbourhood clinics",
    summary:
      "Klinik+ helps small clinics replace paper queues with online booking, a live waiting-room display and secure patient records. I designed the data model and built most of the platform.",
    category: "HealthTech",
    year: 2023,
    client: "Klinik+ (bootstrapped)",
    role: "Full stack engineer",
    duration: "9 months",
    team: "2 engineers, 1 designer",
    status: "Live",
    stack: ["NestJS", "GraphQL", "React", "PostgreSQL", "Prisma", "Redis", "Docker", "WhatsApp API"],
    links: { live: "https://example.com" },
    theme: { bg: "#0F4C5C", ink: "#FFFFFF", accent: "#99F6E4", soft: "#E6FAF7" },
    cover: "calendar",
    metrics: [
      { value: "120", label: "Clinics onboarded" },
      { value: "−46%", label: "Average wait time" },
      { value: "85k", label: "Bookings / month" },
      { value: "AES-256", label: "Records encrypted" },
    ],
    architecture: [
      { layer: "Web", items: ["React booking flow", "Waiting-room display", "Admin console"] },
      { layer: "API", items: ["NestJS + GraphQL", "Role-based access", "Audit trail"] },
      { layer: "Messaging", items: ["WhatsApp reminders", "Queue notifications", "Retry policies"] },
      { layer: "Data", items: ["PostgreSQL", "Field-level encryption", "Daily encrypted backups"] },
    ],
    sections: [
      {
        heading: "The problem",
        body: "Patients queued outside before opening hours to get a number. Clinics had no idea how busy the day would be, and paper records made follow-ups unreliable.",
      },
      {
        heading: "A queue you can watch from home",
        body: "Bookings create a slot; arrivals join a live queue. Patients get a WhatsApp message when they are three people away, so they can wait at home instead of in a crowded room.",
      },
      {
        heading: "Privacy as a feature",
        body: "Medical notes are encrypted at the field level with per-clinic keys, every read is written to an append-only audit log, and staff roles limit who can see what.",
      },
      {
        heading: "Works on clinic hardware",
        body: "The waiting-room display runs on a cheap Android TV stick and recovers automatically after power cuts — a surprisingly common requirement.",
      },
    ],
    challenges: [
      {
        title: "No-shows",
        body: "Smart reminders and one-tap rescheduling reduced no-shows from 22% to 9%.",
      },
      {
        title: "Unreliable internet",
        body: "Reception can keep checking patients in offline; the queue reconciles when the connection returns.",
      },
      {
        title: "Onboarding",
        body: "A CSV importer with validation previews let clinics migrate years of records in an afternoon.",
      },
    ],
    snippet: {
      lang: "ts",
      file: "queue/queue.resolver.ts",
      code: `@Subscription(() => QueueState, {
  filter: (payload, vars) => payload.clinicId === vars.clinicId,
})
queueUpdated(@Args("clinicId") clinicId: string) {
  return this.pubSub.asyncIterableIterator(\`queue:\${clinicId}\`);
}`,
    },
  },
];

export const projectCategories = ["All", ...Array.from(new Set(projects.map((p) => p.category)))];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
