import type { Article } from "./types";
import { dayFirstLocale } from "@/lib/i18n";

// Real notes from Gilang's projects. Facts come from the project changelogs, PRDs and the
// published thesis; keep them that way.
export const articles: Article[] = [
  {
    slug: "shipping-api-stopped-answering",
    title: "When a shipping API stops answering your key",
    excerpt:
      "Creating Biteship shipments from the iTECH admin started failing on every order. The culprit was a lookup I had added for safety.",
    category: "Integrations",
    date: "2026-12-11",
    readTime: "3 min read",
    tags: ["Biteship", "MedusaJS", "Third-party APIs"],
    blocks: [
      {
        type: "p",
        text: "On iTECH's commerce platform, admins create shipments through Biteship. One day every attempt failed with the same error: `Biteship 40301004: This endpoint is not available for API key authentication`. Nothing in our code had changed.",
      },
      { type: "h2", text: "What we were calling" },
      {
        type: "p",
        text: "Before creating a new draft order for a fulfillment, the backend searched for leftover drafts with `GET /v1/draft_orders?reference_id=…`. The idea was to reuse a draft left behind by an earlier, half-finished attempt. That search is exactly what Biteship now refuses for API-key authentication. Creating, reading, confirming and deleting a draft are still allowed; I checked each of them in the sandbox.",
      },
      { type: "h2", text: "The fix" },
      {
        type: "list",
        ordered: true,
        items: [
          "**Drop the search.** Every fulfillment creates its own draft.",
          "**Clean up on failure.** When confirming a draft fails, for example because no instant driver is available, the draft is deleted right away. The next attempt then isn't rejected with `Reference ID already taken`.",
          "**Say what to do next.** If a retry is still rejected, the error message sends the admin to the Biteship dashboard instead of a stack trace.",
        ],
      },
      {
        type: "callout",
        title: "What I took from it",
        text: "A lookup added \"just to be safe\" is still a dependency on someone else's API. Cleaning up after a failure is sturdier than searching for leftovers before every call.",
      },
      {
        type: "p",
        text: "The platform runs in staging, so this was caught before any real customer waited for a parcel. It shipped as version 0.231.1.",
      },
    ],
  },
  {
    slug: "safety-gates-trucking-erp",
    title: "Designing safety gates for a trucking ERP",
    excerpt:
      "In a logistics company, the most important button is Depart. Here's how the Julindo ERP decides when a truck may leave.",
    category: "Business systems",
    date: "2026-12-10",
    readTime: "5 min read",
    tags: ["ERP", "Workflow design", "RBAC"],
    blocks: [
      {
        type: "p",
        text: "PT Julindo hauls liquid, solid and ISO Tank cargo for business customers. Before the ERP, one order was typed three times: into the transport system, an Excel delivery report and the accounting software. Daily monitoring and route reports were rebuilt by hand from data that already existed somewhere.",
      },
      { type: "h2", text: "Principles first" },
      {
        type: "list",
        items: [
          "**Enter it once.** Order and trip data are typed one time and reused by every division.",
          "**Reports come from the work.** Delivery reports and route utility fall out of the driver's steps.",
          "**Safety gates.** A truck and driver can't leave until the conditions are met.",
          "**A phone is enough.** Drivers use mobile web: nothing to install, and it has to cope with weak signal.",
          "**In phases.** Each phase must be usable on its own before the next one starts.",
          "**Keep the accounting software.** The ERP exports to it instead of replacing it.",
        ],
      },
      { type: "h2", text: "When Depart unlocks" },
      {
        type: "p",
        text: "The Depart button stays disabled until all of these hold:",
      },
      {
        type: "list",
        items: [
          "The driver has accepted the assignment.",
          "Today's pre-trip inspection (P2H) for this truck and driver passed, with no open finding holding the truck.",
          "Today's health declaration is filled in.",
          "The travel allowance has been paid out.",
          "Vehicle and driver documents are not expired.",
          "The starting odometer is recorded.",
        ],
      },
      {
        type: "p",
        text: "Some gates can be overridden with a written exemption from someone who holds approval rights; an exemption for expired documents also leaves an audit trail. The travel allowance gate has no exemption at all: a truck doesn't leave without its money.",
      },
      { type: "h2", text: "Money with a code" },
      {
        type: "p",
        text: "The allowance is calculated from the route tariff when the trip is created. Finance approves it, and amounts above a threshold need a manager's approval. Handover happens against a six-digit code on the driver's phone, which ties the cash to the right trip and driver. Settling the allowance against toll and fuel receipts is the next phase.",
      },
      { type: "h2", text: "Roles as templates" },
      {
        type: "p",
        text: "A small company has people wearing several hats, so roles are permission templates over modules, with view, create, edit, delete and approve rights. One person can hold several roles. The difference between a manager and their staff is an approval right, not another role.",
      },
      {
        type: "callout",
        title: "Where it stands",
        text: "Core operations run in staging. Finance, invoicing, payroll and the workshop come in later phases.",
      },
    ],
  },
  {
    slug: "headless-commerce-thesis",
    title: "What my thesis on headless commerce measured, and what it didn't",
    excerpt:
      "My undergraduate thesis built a B2B2C store on MedusaJS for iTECH and tested it with 50 people. Here are the numbers and their limits.",
    category: "Research",
    date: "2026-10-20",
    readTime: "6 min read",
    tags: ["MedusaJS", "Research", "Testing"],
    blocks: [
      {
        type: "p",
        text: "iTECH sold to retail buyers through marketplaces and to resellers through manual orders and negotiated prices. For my thesis I designed and built a headless commerce platform that serves both from one system, and published it in the *Integrative Perspectives of Social and Science Journal* (IPSSJ).",
      },
      { type: "h2", text: "The build" },
      {
        type: "p",
        text: "The research version used MedusaJS v2 as the commerce core with a Next.js storefront, PostgreSQL, Redis and Meilisearch for search, Midtrans Snap for payments, RajaOngkir for shipping rates and Cloudflare R2 for files. It ran on an Ubuntu VPS behind Cloudflare Tunnel with PM2.",
      },
      {
        type: "p",
        text: "I followed a Waterfall process with use case, activity, sequence and deployment diagrams and an ERD. The requirements came to 23 functional requirements: 9 for B2C customers, 6 for resellers, 7 for administrators and 1 shared.",
      },
      { type: "h2", text: "Testing" },
      {
        type: "p",
        text: "Black-box testing covered 28 scenarios, from registration and checkout to vouchers, B2B ordering and admin tasks. All 28 were reported valid. Then 50 internal respondents used the system in the role they were given and filled in a questionnaire:",
      },
      {
        type: "list",
        items: [
          "**B2C**, 24 respondents: 88.0%",
          "**Reseller (B2B)**, 13 respondents: 86.7%",
          "**Administrator**, 13 respondents: 84.2%",
          "**Overall**: 86.3%, the plain average of the three",
        ],
      },
      { type: "h2", text: "What the numbers don't say" },
      {
        type: "list",
        items: [
          "The respondents were company staff simulating each role, not paying customers.",
          "It is one company, one catalog and one deployment.",
          "28 of 28 means the written scenarios passed. It says nothing about code coverage or security.",
          "The overall score treats the three groups equally even though they differ in size.",
        ],
      },
      {
        type: "quote",
        text: "A test result is only as wide as the test.",
      },
      { type: "h2", text: "What happened next" },
      {
        type: "p",
        text: "The thesis version became the starting point for iTECH's platform. Since then it has grown into four apps (storefront, admin, sales and delivery), moved shipping to Biteship, and gained dealer pricing, digital warranty and realtime updates. It runs in staging today.",
      },
    ],
  },
];

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString(dayFirstLocale(), { ...opts, timeZone: "UTC" });
}
