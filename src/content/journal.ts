import type { Article } from "./types";
import { dayFirstLocale, localized, merge } from "@/lib/i18n";
import { articlesId } from "./id/journal";

// Real notes from Gilang's projects. Facts come from the project changelogs, PRDs and the
// published thesis; keep them that way. Indonesian: id/journal.ts.
const articlesEn: Article[] = [
  {
    slug: "shipping-api-stopped-answering",
    title: "Handling a breaking change in a third-party shipping API",
    excerpt:
      "In December 2026, creating Biteship shipments from the iTECH admin dashboard began to fail for every order. This article explains the cause and the solution.",
    category: "Integrations",
    date: "2026-12-11",
    readTime: "3 min read",
    tags: ["Biteship", "MedusaJS", "Third-party APIs"],
    cover: { project: "itech-commerce", shot: "admin-preorder" },
    blocks: [
      {
        type: "p",
        text: "On iTECH's commerce platform, administrators create shipments through Biteship. In December 2026 every attempt began to fail with the same error: `Biteship 40301004: This endpoint is not available for API key authentication`. The platform code had not changed.",
      },
      { type: "h2", text: "Cause" },
      {
        type: "p",
        text: "Before creating a new draft order for a fulfillment, the backend searched for leftover drafts with `GET /v1/draft_orders?reference_id=…`. This made it possible to reuse a draft from an earlier incomplete attempt. Biteship no longer allows this search with API key authentication. I tested the remaining operations in the sandbox and confirmed that creating, reading, confirming and deleting a draft are still supported.",
      },
      { type: "h2", text: "Solution" },
      {
        type: "list",
        ordered: true,
        items: [
          "**Remove the search.** Every fulfillment now creates its own draft.",
          "**Delete failed drafts.** When a draft cannot be confirmed, for example because no instant driver is available, it is deleted immediately. The next attempt is then not rejected with `Reference ID already taken`.",
          "**Provide a clear error message.** If a retry is still rejected, the message directs the administrator to the Biteship dashboard.",
        ],
      },
      {
        type: "callout",
        title: "Lesson learned",
        text: "Every additional API call is a dependency on the provider. Deleting a failed draft immediately requires fewer calls than searching for old drafts before each shipment.",
      },
      {
        type: "p",
        text: "The platform is in staging, so the issue was resolved before it could affect customers. The change was released in version 0.231.1.",
      },
    ],
  },
  {
    slug: "safety-gates-trucking-erp",
    title: "Designing departure safety checks for a logistics ERP",
    excerpt:
      "How the Julindo ERP verifies the vehicle, driver, documents and travel allowance before a truck is allowed to depart.",
    category: "Business systems",
    date: "2026-12-10",
    readTime: "5 min read",
    tags: ["ERP", "Workflow design", "RBAC"],
    cover: { project: "julindo-erp", shot: "inspection" },
    blocks: [
      {
        type: "p",
        text: "PT Julindo transports liquid, solid and ISO Tank cargo for business customers. Before the ERP, staff entered each order three times: in the transport system, an Excel delivery report and the accounting software. Daily monitoring and route reports were compiled manually from the same data.",
      },
      { type: "h2", text: "Design principles" },
      {
        type: "list",
        items: [
          "**Single data entry.** Order and trip data are entered once and used by every division.",
          "**Automatic reporting.** Delivery and route reports are generated from the steps the driver records.",
          "**Safety checks.** A truck and driver cannot depart until all requirements are met.",
          "**Mobile access.** Drivers use a mobile website that requires no installation and must work with a weak signal.",
          "**Phased development.** Each phase must be usable on its own before the next one starts.",
          "**Compatibility with existing software.** The company keeps its accounting software, and the ERP exports data to it.",
        ],
      },
      { type: "h2", text: "Requirements before departure" },
      {
        type: "p",
        text: "The Depart button is available only when all of the following requirements are met:",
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
        text: "An authorised approver can grant a written exemption for some requirements, and exemptions for expired documents are recorded in an audit trail. No exemption is available for the travel allowance.",
      },
      { type: "h2", text: "Travel allowance" },
      {
        type: "p",
        text: "The allowance is calculated from the route tariff when the trip is created. Finance approves it, and amounts above a threshold need a manager's approval. The allowance is handed over using a six-digit code on the driver's phone, which links the payment to the correct trip and driver. Settlement against toll and fuel receipts is planned for the next phase.",
      },
      { type: "h2", text: "User roles" },
      {
        type: "p",
        text: "Some employees are responsible for more than one function. Each role is therefore a set of permissions per module: view, create, edit, delete and approve. One person can hold several roles, and managers are distinguished from staff by their approval rights.",
      },
      {
        type: "callout",
        title: "Current status",
        text: "Core operations run in staging. The finance, invoicing, payroll and workshop modules are planned for later phases.",
      },
    ],
  },
  {
    slug: "headless-commerce-thesis",
    title: "Thesis summary: headless commerce for B2B2C transactions",
    excerpt:
      "A summary of my undergraduate thesis, which developed a B2B2C commerce platform for iTECH with MedusaJS and tested it with 50 internal respondents.",
    category: "Research",
    date: "2026-10-20",
    readTime: "6 min read",
    tags: ["MedusaJS", "Research", "Testing"],
    cover: { project: "itech-commerce", shot: "store-home" },
    blocks: [
      {
        type: "p",
        text: "iTECH sold to retail buyers through marketplaces and to resellers through manual orders and negotiated prices. For my thesis I designed and developed a headless commerce platform that serves both from one system, and published it in the *Integrative Perspectives of Social and Science Journal* (IPSSJ).",
      },
      { type: "h2", text: "System development" },
      {
        type: "p",
        text: "The research version used MedusaJS v2 as the commerce core with a Next.js storefront, PostgreSQL, Redis and Meilisearch for search, Midtrans Snap for payments, RajaOngkir for shipping rates and Cloudflare R2 for files. It ran on an Ubuntu VPS behind Cloudflare Tunnel with PM2.",
      },
      {
        type: "p",
        text: "I followed a Waterfall process with use case, activity, sequence and deployment diagrams and an ERD. The analysis produced 23 functional requirements: 9 for B2C customers, 6 for resellers, 7 for administrators and 1 shared.",
      },
      { type: "h2", text: "Testing" },
      {
        type: "p",
        text: "Black-box testing covered 28 scenarios, from registration and checkout to vouchers, B2B ordering and admin tasks. All 28 were reported valid. After that, 50 internal respondents used the system in an assigned role and completed a questionnaire:",
      },
      {
        type: "list",
        items: [
          "**B2C**, 24 respondents: 88.0%",
          "**Reseller (B2B)**, 13 respondents: 86.7%",
          "**Administrator**, 13 respondents: 84.2%",
          "**Overall**: 86.3%, the unweighted average of the three groups",
        ],
      },
      { type: "h2", text: "Limitations" },
      {
        type: "list",
        items: [
          "The respondents were company staff who simulated each role. Paying customers were not involved.",
          "The study covered one company, one catalog and one deployment.",
          "The test result applies to the 28 written scenarios. Code coverage and security were not measured.",
          "The overall score gives the three groups equal weight, although they differ in size.",
        ],
      },
      { type: "h2", text: "Further development" },
      {
        type: "p",
        text: "The thesis version became the basis for iTECH's commerce platform. It now consists of four apps (storefront, admin, sales and delivery), uses Biteship for shipping, and includes dealer pricing, digital warranty registration and real-time updates. The platform currently runs in staging.",
      },
    ],
  },
];

export const articles: Article[] = localized(
  articlesEn,
  articlesEn.map((a) => merge(a, articlesId[a.slug])),
);

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString(dayFirstLocale(), { ...opts, timeZone: "UTC" });
}
