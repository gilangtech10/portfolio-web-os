import type { Project, ProjectStatus } from "./types";
import { localized, merge, t } from "@/lib/i18n";
import { projectsId } from "./id/projects";

// Real projects. Facts come from the private resume master and the project repositories.
// Rules: honest status, scope facts instead of invented impact numbers, and no source code
// from company or client projects. Indonesian: id/projects.ts.
const projectsEn: Project[] = [
  {
    slug: "itech-commerce",
    name: "iTECH Commerce",
    tagline: "A B2B2C headless commerce platform with four apps for customers, admins, sales and delivery",
    summary:
      "iTECH sells computer accessories to retail buyers and to resellers on different terms. I'm building its own commerce channel on MedusaJS and Next.js: a storefront, an admin dashboard, a sales app and a delivery app, connected to the company's existing ERP. It started as my undergraduate thesis and now runs in staging.",
    category: "E-commerce",
    year: 2026,
    client: "PT Inovasi Teknologi Cemerlang (my employer)",
    role: "Full-stack developer",
    duration: "Ongoing",
    team: "Solo developer",
    status: "Staging",
    stack: ["MedusaJS", "Next.js", "TypeScript", "PostgreSQL", "Redis", "Centrifugo", "Cloudflare R2", "Nginx", "PM2"],
    links: { live: "https://itech-dev.store/", liveLabel: "Staging storefront", paper: "https://ipssj.com/index.php/ojs/article/view/2173" },
    confidential: "Source code is private: this is a company system.",
    theme: { bg: "#0A5FC8", ink: "#FFFFFF", accent: "#BFE3FF", soft: "#E6F1FF" },
    cover: "shop",
    brief: {
      overview: "iTECH sold through marketplaces and handled reseller orders by hand, so prices, orders and customer data were spread across tools. This platform gives the company its own sales channel, where retail buyers and dealers each see their own prices.",
      did: [
        "Built four web apps on one backend: customer store, admin dashboard, sales app and delivery app.",
        "Set up pricing for three types of customer, including negotiated prices, cashback and promotions.",
        "Replaced one-by-one warranty entry with scanning serial numbers by phone camera, several products at a time.",
        "Connected the platform to the company's existing ERP, to payments (Midtrans) and to shipping (Biteship).",
        "Set up the Linux server it runs on, with automated checks on the code.",
      ],
      result: "Running in staging with real product data, not in production yet. The thesis version passed all 28 test scenarios and scored 86.3% in user acceptance testing with 50 internal respondents.",
    },
    metrics: [
      { value: "4", label: "Progressive web apps" },
      { value: "3", label: "Customer segments with their own pricing" },
      { value: "963", label: "Commits, Aug to Dec 2026" },
      { value: "28/28", label: "Black-box scenarios passed (thesis version)" },
    ],
    architecture: [
      { layer: "Apps", items: ["Customer storefront", "Admin dashboard", "Sales app", "Delivery app"] },
      { layer: "Commerce core", items: ["MedusaJS modules", "REST APIs", "Role-based access"] },
      { layer: "Data", items: ["PostgreSQL", "Redis", "Centrifugo realtime", "Cloudflare R2 files"] },
      { layer: "Integrations", items: ["Java desktop ERP", "Ginee product data", "Midtrans, Biteship", "Resend, Google login"] },
    ],
    sections: [
      {
        heading: "The problem",
        body: "Retail customers bought through marketplaces, while resellers ordered and negotiated prices by hand. The company depended on third-party channels, and pricing, order tracking and customer data were spread across tools. The goal was one commerce channel the company owns, that treats a walk-in buyer and a long-time dealer differently without two separate systems.",
      },
      {
        heading: "One catalog, three kinds of customer",
        body: "Customers are B2C buyers, Dealers or Master Dealers. Prices depend on who is asking: role-based prices, customer-specific negotiated prices, dealer levels and Master Dealer cashback, on top of promotions, flash sales, bundles, free gifts and pre-orders. All of it lives in the commerce core, so every app shows the same price for the same customer.",
      },
      {
        heading: "Warranty without the typing",
        body: "The old warranty page needed one manual entry per product. The new flow scans the serial number with the phone camera and registers several products in one go. It also checks whether a serial was registered before. Complaints now run inside the platform too, including product exchanges after the warehouse checks a returned item.",
      },
      {
        heading: "Sales and delivery in the field",
        body: "The sales app covers targets, commissions, KPIs, store visits with photos, store proposals, referral codes and product recommendations straight into a customer's cart. The delivery app records photos before delivery and at handover, proof of delivery, customer chat and location, with area-based delivery fees for B2C orders.",
      },
      {
        heading: "Where it stands",
        body: "The platform runs on a Linux VPS with Nginx, PM2 and Cloudflare R2, deployed manually with GitHub CI checks. It is in staging with real product data, dummy customers and sandbox payment and shipping. It is not in production yet, so there are no sales or usage numbers to report.",
      },
    ],
    challenges: [
      {
        title: "Two systems of record",
        body: "The company's Java desktop ERP already runs orders and warranty for its marketplace channels. Instead of replacing it, I built warranty and order APIs between the two, so the ERP stays the source of truth while the web channel grows.",
      },
      {
        title: "Prices that depend on who's asking",
        body: "Segment prices, negotiated prices, cashback and promotions can all apply at once. Keeping that logic in one place in the backend, rather than in each app, is what keeps four apps consistent.",
      },
      {
        title: "Third-party APIs change under you",
        body: "In December 2026 Biteship started rejecting the draft-order lookup the shipping flow used with an API key. I reworked how shipments are created and cleaned up failed drafts so a retry is not blocked by a reference ID that is already taken.",
      },
    ],
  },
  {
    slug: "julindo-erp",
    name: "Julindo ERP",
    tagline: "Operations ERP for a transport and logistics company: orders, dispatch, drivers and GPS",
    summary:
      "PT Julindo hauls liquid, solid and ISO Tank cargo for business customers. Its team typed every order three times and built daily reports by hand in Excel. I'm building an ERP where an order is entered once and drives everything after it: dispatch, the driver's trip, safety checks, travel allowance and reports.",
    category: "Business systems",
    year: 2026,
    client: "PT Julindo (transport & logistics, Serang, Banten)",
    role: "Freelance full-stack developer",
    duration: "Since June, ongoing",
    team: "Solo developer",
    status: "Staging",
    stack: ["Next.js", "React", "TypeScript", "PostgreSQL", "Prisma", "Better Auth", "Cloudflare R2", "SeeGPS API", "WebSockets"],
    links: {},
    confidential: "Source code and the staging environment are private: this is a client system.",
    theme: { bg: "#2C2676", ink: "#FFFFFF", accent: "#FFC83D", soft: "#EEEDFA" },
    cover: "map",
    brief: {
      overview: "PT Julindo hauls liquid, solid and ISO Tank cargo for business customers. Each order was typed into three places and daily reports were put together by hand. In this ERP an order is entered once and feeds every step after it.",
      did: [
        "Mapped how the company works into a written product plan (PRD), then rebuilt the system from it in phases.",
        "Built the flow from customer order to dispatch, the driver's trip and proof of delivery.",
        "Built the driver's pages for the phone: assignment, vehicle inspection, health declaration and trip steps.",
        "Designed safety checks that hold a departure until the inspection, documents and travel allowance are in order.",
        "Designed access rights for eight roles, including who may approve what.",
      ],
      result: "Core operations run in staging with sample data. The remaining modules are being built in phases.",
    },
    metrics: [
      { value: "8", label: "Roles over one permission matrix" },
      { value: "3", label: "Reports generated from trip data" },
      { value: "7", label: "Delivery phases in the plan" },
      { value: "150+", label: "Commits across two versions" },
    ],
    architecture: [
      { layer: "People", items: ["Operations desk", "Driver on mobile web", "Customer portal", "Finance & HSE"] },
      { layer: "App", items: ["Next.js 16, React 19", "Better Auth", "Permission matrix"] },
      { layer: "Data", items: ["PostgreSQL + Prisma", "Cloudflare R2 photos", "Excel export"] },
      { layer: "Live", items: ["SeeGPS fleet API", "Realtime notifications", "Chat"] },
    ],
    sections: [
      {
        heading: "The problem",
        body: "Marketing typed one order into three places: the transport system, an Excel delivery report and the accounting software. Daily monitoring and route reports were assembled by hand from data that already existed. Travel allowance and petty cash lived in separate spreadsheets, and HR cross-checked everything manually before payroll.",
      },
      {
        heading: "Enter it once",
        body: "A customer or operator creates the order. The operator assigns a truck, a driver and the travel allowance. The driver runs the trip from a phone: accept the assignment, pre-trip vehicle inspection (P2H), health declaration, odometer, loading, proof of delivery. The customer follows the timeline, photos, live map and chat. Reports are a by-product of those steps.",
      },
      {
        heading: "Safety gates before departure",
        body: "The PRD sets hard gates: the Depart button only unlocks when the driver has accepted the job, today's inspection passed with no open findings, the health declaration is in, the travel allowance has been paid out and vehicle and driver documents are valid. Some gates allow a written exemption by someone with approval rights; the allowance gate has none.",
      },
      {
        heading: "Money with a paper trail",
        body: "Travel allowance is calculated from the route tariff, approved by Finance and handed over against a six-digit code from the driver's phone. Settling it against toll and fuel receipts after the trip is the next phase. The accounting software stays; the ERP is designed to export to it, not replace it.",
      },
      {
        heading: "Where it stands",
        body: "The first version (June to September 2026) proved the flow. I then rebuilt it in phases from a written PRD and decision log, using the old version as reference only. Core operations run in staging; finance, invoicing, payroll and workshop modules are next.",
      },
    ],
    challenges: [
      {
        title: "Eight roles, one small company",
        body: "People wear several hats, so a role is a permission template over modules (view, create, edit, delete, approve) and one user can hold several. Manager versus staff is an approval right, not a new role.",
      },
      {
        title: "Vendor GPS quirks",
        body: "The fleet GPS vendor returns positions per device IMEI and reports times in UTC. Matching devices to trucks and reading vendor timestamps correctly was needed before the live map and trip trails could be trusted.",
      },
      {
        title: "Rebuild or patch",
        body: "Version 2 worked but had grown around early guesses. Writing the PRD first and rebuilding phase by phase made each phase usable on its own before the next one started.",
      },
    ],
  },
  {
    slug: "relax-travel",
    name: "Relax Travel",
    tagline: "UI/UX and a frontend PWA demo for a tour and travel agency",
    summary:
      "For a travel agency client I designed the brand and interface, then built a frontend demo that feels like a native app on a phone and becomes a full website on desktop. All data is dummy: there are no real bookings or payments.",
    category: "UI/UX & frontend",
    year: 2026,
    client: "Relax Travel (travel agency)",
    role: "UI/UX designer & frontend developer",
    duration: "December",
    team: "Solo",
    status: "Demo",
    stack: ["React", "Vite", "TypeScript", "Tailwind CSS", "Zustand", "React Router", "Motion", "PWA"],
    links: { live: "https://relax-travel-demo.vercel.app/", liveLabel: "Live demo" },
    theme: { bg: "#0B6E8A", ink: "#FFFFFF", accent: "#FFD166", soft: "#E3F4FA" },
    cover: "calendar",
    brief: {
      overview: "A design and a clickable demo for a travel agency: one product that feels like an app on a phone and becomes a full website on desktop.",
      did: [
        "Designed the logo, the icons and the interface for phone and desktop, and produced the destination illustrations.",
        "Built the demo as an installable web app with packages, destinations, flights, hotels and services.",
        "Built the booking flow: date and guests, checkout with a promo code, payment countdown and e-voucher.",
        "Reduced the images from about 100 MB to 8.7 MB to keep the pages light.",
      ],
      result: "Online as a demo that anyone can try. All data is made up: there are no real bookings or payments.",
    },
    metrics: [
      { value: "36", label: "Destination illustrations" },
      { value: "2", label: "Layouts: phone app and desktop site" },
      { value: "~100 → 8.7 MB", label: "Images after WebP compression" },
      { value: "0", label: "Backend: all data is dummy" },
    ],
    architecture: [
      { layer: "Screens", items: ["Onboarding, sign-in", "Tour packages", "Flights, hotels, services"] },
      { layer: "Booking flow", items: ["Schedule & guests", "Checkout & promo code", "E-voucher with QR"] },
      { layer: "State", items: ["Zustand + persist", "Favourites, orders"] },
      { layer: "Delivery", items: ["vite-plugin-pwa", "WebP images", "Lazy-loaded routes"] },
    ],
    sections: [
      {
        heading: "Design first",
        body: "I designed the logo and a landscape variant, the mobile app and desktop landing page, tour category and navigation icons, and an illustration series for Indonesian and international destinations.",
      },
      {
        heading: "A demo you can hold",
        body: "On a phone it opens with a splash and onboarding, then a home screen with bottom navigation. On desktop the same routes become a website with a top navigation. The booking flow goes from a package to schedule and guests, checkout with a promo code, a payment countdown and an e-voucher with a QR code.",
      },
      {
        heading: "What it is not",
        body: "There is no backend, no real availability and no payment provider. It is a clickable demo of the experience, nothing more.",
      },
    ],
    challenges: [
      {
        title: "Heavy images",
        body: "The original destination images were about 2.8 MB each. Two WebP sizes plus blurred placeholders brought the set from roughly 100 MB to 8.7 MB.",
      },
      {
        title: "App on phone, site on desktop",
        body: "One set of routes and components serves both: bottom navigation and sheets on small screens, a top navigation and wider layouts on large ones.",
      },
      {
        title: "Believable without a server",
        body: "Sign-in, favourites and orders persist in local storage, so the demo behaves like a real app across reloads while staying obviously dummy data.",
      },
    ],
  },
  {
    slug: "price-monitor",
    name: "Price Monitor",
    tagline: "Personal tools that track marketplace prices, discounts and stock over time",
    summary:
      "I wanted to know whether a marketplace discount is real or the price was just raised first. These personal tools record the catalogs of stores I choose, keep every change in PostgreSQL and show it on a dashboard: price drops and rises, discounts starting and ending, items going out of stock and coming back.",
    category: "Data & automation",
    year: 2026,
    client: "Personal project",
    role: "Developer",
    duration: "September to October",
    team: "Solo",
    status: "Personal tool",
    stack: ["Python", "PostgreSQL", "React", "Vite", "shadcn/ui", "Chrome extension (MV3)"],
    links: {},
    theme: { bg: "#1E5631", ink: "#FFFFFF", accent: "#9BE15D", soft: "#EAF7E3" },
    cover: "chart",
    brief: {
      overview: "A crossed-out price does not say whether a discount is real. These tools keep the price history of the stores I follow, so a real drop can be told apart from a price that was raised first.",
      did: [
        "Built a Python service that reads a store's full catalog and records every change in price, discount and stock.",
        "Built a dashboard with filters, price history and CSV export.",
        "Built a Chrome extension that shows the price trend of each product while I browse.",
      ],
      result: "In personal use on my own computer. It collects data only when I start it.",
    },
    metrics: [
      { value: "8", label: "Kinds of change recorded" },
      { value: "2", label: "Marketplaces covered" },
      { value: "1", label: "Local server per tool" },
      { value: "On demand", label: "Syncs run only when I press sync" },
    ],
    architecture: [
      { layer: "Collect", items: ["Catalog sync per store", "Browser extension (passive)"] },
      { layer: "Detect", items: ["Compare with last sync", "Record change events"] },
      { layer: "Store", items: ["PostgreSQL", "Price history", "Lowest / highest seen"] },
      { layer: "Show", items: ["React dashboard", "Filters, CSV export"] },
    ],
    sections: [
      {
        heading: "Why",
        body: "Strike-through prices don't tell you much on their own. A history does: if the price went up a week before the discount, the discount isn't real. I built these tools for my own research and to practise data collection, change detection and dashboards.",
      },
      {
        heading: "Store catalog monitor",
        body: "A local Python server syncs the full catalog of stores I add. Large stores are split into price-range segments so each request stays small. Every sync compares each product with the last one and records an event when something changed, plus a history row for charts.",
      },
      {
        heading: "Browser extension",
        body: "A Chrome extension reads product data from responses the page has already loaded while I browse, without making extra requests, sends it to a local server and scores the trend of each product right under its card.",
      },
    ],
    challenges: [
      {
        title: "Real drop or fake discount",
        body: "Keeping the lowest and highest price ever seen per product makes it easy to flag a 'discount' that is still above the usual price.",
      },
      {
        title: "Big catalogs",
        body: "Search results are capped per query, so the sync splits a store into price ranges with geometric steps and keeps splitting a range until every product fits.",
      },
      {
        title: "Being a polite client",
        body: "Syncs run only when I start them, there is no schedule, and the extension never sends requests of its own. The data stays on my machine for personal use.",
      },
    ],
    snippet: {
      lang: "py",
      file: "server/db.py (shortened)",
      code: `for b in baris:
    pid = b["product_id"]
    l = lama.get(pid)
    if l is None:
        riwayat.append((pid, b["harga"], b["harga_coret"], b["stok"], b["terjual"]))
        if catat_baru:
            _peristiwa(peristiwa, sync_id, shop_id, pid, "baru", None, b["harga"])
    else:
        _, h_lama, coret_lama, stok_lama, terjual_lama, hilang, diskon_lama = l
        if b["harga"] != h_lama:
            jenis = "harga_turun" if b["harga"] < h_lama else "harga_naik"
            _peristiwa(peristiwa, sync_id, shop_id, pid, jenis, h_lama, b["harga"])
        if b["harga_coret"] and not coret_lama:
            _peristiwa(peristiwa, sync_id, shop_id, pid, "diskon_mulai", None, b["diskon"])
        elif coret_lama and not b["harga_coret"]:
            _peristiwa(peristiwa, sync_id, shop_id, pid, "diskon_selesai", diskon_lama, None)
        if stok_lama and b["stok"] == 0:
            _peristiwa(peristiwa, sync_id, shop_id, pid, "habis", stok_lama, 0)
        elif stok_lama == 0 and b["stok"]:
            _peristiwa(peristiwa, sync_id, shop_id, pid, "restok", 0, b["stok"])
        # ...plus history rows and the "back again" event`,
    },
  },
  {
    slug: "cryptography-app",
    name: "Client-side Cryptography",
    tagline: "A browser app that encrypts text with Caesar, Vigenère and AES, with an AI tutor",
    summary:
      "An academic project I led with three classmates and published as first author. The app encrypts and decrypts text entirely in the browser with two classical ciphers and AES-256, shows how each step works, and includes an AI assistant that explains cryptography concepts.",
    category: "Research",
    year: 2025,
    client: "Universitas Bina Sarana Informatika",
    role: "Team lead & web developer",
    duration: "May to July",
    team: "4 students",
    status: "Published",
    stack: ["JavaScript", "Alpine.js", "Tailwind CSS", "CryptoJS", "Gemini Flash"],
    links: { paper: "https://cibangsa.com/index.php/kohesi/article/view/4400" },
    theme: { bg: "#2B2D42", ink: "#FFFFFF", accent: "#EF8354", soft: "#ECEDF3" },
    cover: "invoice",
    brief: {
      overview: "A web app that helps students understand encryption: type a message, choose a method and a key, and follow each step. Messages are encrypted in the browser, not on a server.",
      did: [
        "Led a team of four students from concept and system analysis to testing and deployment.",
        "Built the interface, the Caesar and Vigenère ciphers and the AES-256 integration.",
        "Added an AI assistant that explains the concepts, tested with more than twenty questions.",
        "Led the writing of the paper.",
      ],
      result: "Published in the journal Kohesi, 9(3), 2025, with me as first author.",
    },
    metrics: [
      { value: "3", label: "Algorithms: Caesar, Vigenère, AES-256" },
      { value: "4", label: "Team members, led by me" },
      { value: "20+", label: "Questions used to test the AI tutor" },
      { value: "1", label: "Published paper, first author" },
    ],
    architecture: [
      { layer: "Interface", items: ["Tabs per algorithm", "Step visualisation", "Copy & download"] },
      { layer: "Crypto", items: ["Caesar, Vigenère (custom)", "AES-256-CBC (CryptoJS)"] },
      { layer: "Tutor", items: ["Embedded Gemini Flash", "Question shortcuts"] },
      { layer: "Hosting", items: ["Static site", "Shared hosting"] },
    ],
    sections: [
      {
        heading: "Goal",
        body: "Make encryption tangible for students: type a message, pick an algorithm and a key, and watch the result, all without sending the text to a server.",
      },
      {
        heading: "What I did",
        body: "I led the group and owned the concept, system analysis, frontend and UI, the Caesar and Vigenère implementations, the AES integration, the AI assistant, testing and deployment, and I led the writing of the paper.",
      },
      {
        heading: "Testing",
        body: "We used manual black-box testing: Caesar with ten sample strings, the AI assistant with more than twenty general questions, across Chrome, Firefox and Edge.",
      },
    ],
    challenges: [
      {
        title: "Local by design",
        body: "Encryption and decryption run in the browser. The AI assistant is a separate, third-party service, so the app never claims to be fully offline.",
      },
      {
        title: "Classical ciphers are for learning",
        body: "Caesar and Vigenère are there to teach the idea, not to protect real data. AES-256 is the option for that.",
      },
      {
        title: "Small scope, stated honestly",
        body: "Text only, three algorithms, no accounts or history, and no formal security audit.",
      },
    ],
  },
];

export const projects: Project[] = localized(
  projectsEn,
  projectsEn.map((p) => merge(p, projectsId[p.slug])),
);

/** A status as shown to a reader. The data keeps the English name, which the colours below are keyed by. */
export function statusLabel(status: ProjectStatus) {
  return {
    Staging: "Staging",
    "In development": t("In development", "Dalam pengembangan"),
    Demo: "Demo",
    Published: t("Published", "Terbit"),
    "Personal tool": t("Personal tool", "Alat pribadi"),
  }[status];
}

/** The dot next to a project's status. */
export const STATUS_COLOR: Record<ProjectStatus, string> = {
  Staging: "#0a84ff",
  "In development": "#f59e0b",
  Demo: "#a550a7",
  Published: "#22c55e",
  "Personal tool": "#8e8e93",
};

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
