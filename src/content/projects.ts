import type { Project, ProjectStatus } from "./types";
import { localized, merge, t } from "@/lib/i18n";
import { projectsId } from "./id/projects";

// Real projects. Facts come from the private resume master and the project repositories.
// Rules: honest status, scope facts instead of invented impact numbers, and no source code
// from company or client projects. Written for recruiters and clients: plain, complete sentences,
// headings that name their subject. Indonesian: id/projects.ts.
const projectsEn: Project[] = [
  {
    slug: "itech-commerce",
    name: "iTECH Commerce",
    tagline: "B2B2C commerce platform with four integrated web apps",
    summary:
      "A commerce platform for PT Inovasi Teknologi Cemerlang (iTECH), a computer accessories company that sells to retail customers and resellers. It consists of a storefront, an admin dashboard, a sales app and a delivery app, all connected to the company's existing ERP. The project began as my undergraduate thesis and now runs in staging.",
    category: "E-commerce",
    year: 2026,
    client: "PT Inovasi Teknologi Cemerlang (current employer)",
    role: "Full-stack developer",
    duration: "Ongoing",
    team: "Sole developer",
    status: "Staging",
    stack: ["MedusaJS", "Next.js", "TypeScript", "PostgreSQL", "Redis", "Centrifugo", "Cloudflare R2", "Nginx", "PM2"],
    links: { live: "https://itech-dev.store/", liveLabel: "Staging storefront", paper: "https://ipssj.com/index.php/ojs/article/view/2173" },
    confidential: "The source code is company property and is not public.",
    theme: { bg: "#0A5FC8", ink: "#FFFFFF", accent: "#BFE3FF", soft: "#E6F1FF" },
    cover: "shop",
    brief: {
      overview: "iTECH sold to retail customers through marketplaces and processed reseller orders manually, which left prices, orders and customer data spread across several tools. This platform gives the company its own sales channel, where retail customers and dealers each see the prices that apply to them.",
      did: [
        "Developed four web apps on one backend: customer storefront, admin dashboard, sales app and delivery app.",
        "Implemented pricing for three customer segments, including negotiated prices, cashback and promotions.",
        "Developed a warranty registration flow that scans serial numbers with a phone camera and registers several products at once, replacing manual entry per product.",
        "Integrated the platform with the company's ERP, Midtrans for payments and Biteship for shipping.",
        "Configured the Linux server for the staging environment and automated code checks in GitHub CI.",
      ],
      result: "The platform runs in staging with real product data and has not launched yet. The thesis version passed all 28 test scenarios and scored 86.3% in user acceptance testing with 50 internal respondents.",
    },
    metrics: [
      { value: "4", label: "Web apps on one backend" },
      { value: "3", label: "Customer segments with separate pricing" },
      { value: "86.3%", label: "User acceptance score (thesis version)" },
      { value: "28/28", label: "Test scenarios passed (thesis version)" },
    ],
    architecture: [
      { layer: "Apps", items: ["Customer storefront", "Admin dashboard", "Sales app", "Delivery app"] },
      { layer: "Commerce core", items: ["MedusaJS modules", "REST APIs", "Role-based access"] },
      { layer: "Data", items: ["PostgreSQL", "Redis", "Centrifugo (real-time)", "Cloudflare R2 (files)"] },
      { layer: "Integrations", items: ["Java desktop ERP", "Ginee product data", "Midtrans, Biteship", "Resend, Google login"] },
    ],
    sections: [
      {
        heading: "Background",
        body: "Retail customers bought through marketplaces, while resellers placed orders and negotiated prices manually. The company depended on third-party channels, and pricing, order tracking and customer data were kept in separate tools. The goal was a single commerce channel owned by the company that serves both retail customers and dealers.",
      },
      {
        heading: "Pricing by customer segment",
        body: "Customers are grouped into B2C, Dealer and Master Dealer. The platform supports segment prices, negotiated prices for individual customers, dealer levels and Master Dealer cashback, along with promotions, flash sales, bundles, free gifts and pre-orders. These rules are applied in the backend, so every app shows the same price for the same customer.",
      },
      {
        heading: "Digital warranty registration",
        body: "The previous warranty page required one manual entry per product. The new flow scans serial numbers with a phone camera, registers several products in one submission and checks whether a serial number has already been registered. Complaints are also handled in the platform, including product exchanges after the warehouse has inspected a returned item.",
      },
      {
        heading: "Sales and delivery apps",
        body: "The sales app covers targets, commissions, KPIs, store visits with photos, store proposals, referral codes and product recommendations sent to a customer's cart. The delivery app records photos before delivery and at handover, proof of delivery, customer chat and location. Delivery fees for B2C orders are calculated by area.",
      },
      {
        heading: "Current status",
        body: "The platform runs in staging on a Linux VPS with Nginx, PM2 and Cloudflare R2. It uses real product data, test customers and sandbox payment and shipping services. Sales and usage figures will be available after launch.",
      },
    ],
    challenges: [
      {
        title: "Integration with the existing ERP",
        body: "The company's Java desktop ERP already manages orders and warranty for its marketplace channels. I developed warranty and order APIs between the two systems, so the ERP remains the main source of data while the web channel is introduced.",
      },
      {
        title: "Consistent pricing across four apps",
        body: "Segment prices, negotiated prices, cashback and promotions can apply to the same order. I kept these calculations in the backend instead of repeating them in each app, which prevents the four apps from showing different prices.",
      },
      {
        title: "Changes in a third-party API",
        body: "In December 2026 Biteship stopped accepting API keys for the draft order search used in the shipping flow. I changed how shipments are created and added automatic removal of failed drafts, so a second attempt is not rejected because of a duplicate reference ID.",
      },
    ],
  },
  {
    slug: "julindo-erp",
    name: "Julindo ERP",
    tagline: "Logistics ERP covering orders, dispatch, driver trips and GPS tracking",
    summary:
      "An operations ERP for PT Julindo, which transports liquid, solid and ISO Tank cargo for business customers. Orders previously had to be entered in three separate places, and daily reports were compiled manually in Excel. In this system each order is entered once and used for dispatch, the driver's trip, safety checks, travel allowance and reporting.",
    category: "Business systems",
    year: 2026,
    client: "PT Julindo (transport and logistics, Serang, Banten)",
    role: "Freelance full-stack developer",
    duration: "June to present",
    team: "Sole developer",
    status: "Staging",
    stack: ["Next.js", "React", "TypeScript", "PostgreSQL", "Prisma", "Better Auth", "Cloudflare R2", "SeeGPS API", "WebSockets"],
    links: {},
    confidential: "The source code and staging environment belong to the client and are not public.",
    theme: { bg: "#2C2676", ink: "#FFFFFF", accent: "#FFC83D", soft: "#EEEDFA" },
    cover: "map",
    brief: {
      overview: "PT Julindo transports liquid, solid and ISO Tank cargo for business customers. Staff entered each order in three separate places and compiled daily reports manually. This ERP records an order once and uses the same data from dispatch through to reporting.",
      did: [
        "Documented the company's workflow in a product requirements document (PRD) and developed the system in phases based on it.",
        "Developed the process from customer order to dispatch, driver trip and proof of delivery.",
        "Developed the mobile pages for drivers: assignments, vehicle inspection, health declaration and trip progress.",
        "Designed safety checks that prevent departure until the inspection, documents and travel allowance are complete.",
        "Designed access rights and approval permissions for eight user roles.",
      ],
      result: "The core operations modules run in staging with sample data. Finance, invoicing, payroll and workshop modules are being developed in phases.",
    },
    metrics: [
      { value: "8", label: "User roles with separate permissions" },
      { value: "3", label: "Reports generated from trip data" },
      { value: "7", label: "Development phases in the plan" },
      { value: "6", label: "Requirements checked before departure" },
    ],
    architecture: [
      { layer: "Users", items: ["Operations staff", "Drivers (mobile web)", "Customer portal", "Finance and HSE"] },
      { layer: "Application", items: ["Next.js 16, React 19", "Better Auth", "Permission matrix"] },
      { layer: "Data", items: ["PostgreSQL + Prisma", "Cloudflare R2 (photos)", "Excel export"] },
      { layer: "Real-time", items: ["SeeGPS fleet API", "Notifications", "Chat"] },
    ],
    sections: [
      {
        heading: "Background",
        body: "Marketing staff entered each order in the transport system, an Excel delivery report and the accounting software. Daily monitoring and route reports were compiled manually from the same data. Travel allowance and petty cash were kept in separate spreadsheets, and HR checked the records manually before payroll.",
      },
      {
        heading: "Order to delivery process",
        body: "A customer or operator creates the order, and the operator assigns a truck, a driver and the travel allowance. The driver completes the trip on a phone: accepting the assignment, the pre-trip vehicle inspection (P2H), the health declaration, the odometer reading, loading and proof of delivery. The customer can follow the trip timeline, photos, live map and chat. Reports are generated from the data recorded at each step.",
      },
      {
        heading: "Safety checks before departure",
        body: "A trip can start only after the driver has accepted the assignment, the vehicle has passed that day's inspection, the health declaration is complete, the travel allowance has been paid and the vehicle and driver documents are valid. An authorised approver can grant a written exemption for some of these requirements, but not for the travel allowance.",
      },
      {
        heading: "Travel allowance control",
        body: "The travel allowance is calculated from the route tariff, approved by Finance and handed over using a six-digit code from the driver's phone. Settlement against toll and fuel receipts is planned for the next phase. The company will keep its accounting software, and the ERP is designed to export data to it.",
      },
      {
        heading: "Current status",
        body: "The first version, developed from June to September 2026, was used to validate the workflow. The system is now being rebuilt in phases from a written PRD. Core operations run in staging, followed by the finance, invoicing, payroll and workshop modules.",
      },
    ],
    challenges: [
      {
        title: "Access rights for eight roles",
        body: "Some employees are responsible for more than one function. Each role is therefore a set of permissions per module (view, create, edit, delete, approve), and one user can hold several roles. Managers and staff are distinguished by approval rights, which keeps the number of roles small.",
      },
      {
        title: "Vehicle GPS data",
        body: "The GPS provider identifies positions by device IMEI and reports time in UTC. I matched each device to its truck and converted the timestamps before using the data for the live map and trip history.",
      },
      {
        title: "Rebuilding the first version",
        body: "The first version worked, but parts of it were based on early assumptions about the workflow. I wrote the requirements document first, then rebuilt the system in phases so that each phase can be used before the next one begins.",
      },
    ],
  },
  {
    slug: "relax-travel",
    name: "Relax Travel",
    tagline: "UI/UX design and frontend demo of a booking app for a travel agency",
    summary:
      "Brand design, interface design and a frontend demo for a travel agency. The same application works as a mobile app on phones and as a full website on desktop. The demo uses sample data and does not process real bookings or payments.",
    category: "UI/UX & frontend",
    year: 2026,
    client: "Relax Travel (travel agency)",
    role: "UI/UX designer & frontend developer",
    duration: "December",
    team: "Sole designer and developer",
    status: "Demo",
    stack: ["React", "Vite", "TypeScript", "Tailwind CSS", "Zustand", "React Router", "Motion", "PWA"],
    links: { live: "https://relax-travel-demo.vercel.app/", liveLabel: "Live demo" },
    theme: { bg: "#0B6E8A", ink: "#FFFFFF", accent: "#FFD166", soft: "#E3F4FA" },
    cover: "calendar",
    brief: {
      overview: "A brand identity, interface design and working demo for a travel agency. The demo covers the booking process on phone and desktop, from choosing a tour package to receiving an e-voucher.",
      did: [
        "Designed the logo, icons and the interface for phone and desktop, and produced the destination illustrations.",
        "Developed an installable web app with tour packages, destinations, flights, hotels and services.",
        "Developed the booking flow: date and guests, checkout with a promo code, payment countdown and e-voucher.",
        "Reduced the total image size from about 100 MB to 8.7 MB to shorten loading time.",
      ],
      result: "The demo is available online. It uses sample data and does not process real bookings or payments.",
    },
    metrics: [
      { value: "36", label: "Destination illustrations" },
      { value: "2", label: "Layouts: mobile app and desktop website" },
      { value: "~100 → 8.7 MB", label: "Total image size after optimisation" },
      { value: "PWA", label: "Installable on phone and desktop" },
    ],
    architecture: [
      { layer: "Screens", items: ["Onboarding, sign-in", "Tour packages", "Flights, hotels, services"] },
      { layer: "Booking flow", items: ["Schedule and guests", "Checkout and promo code", "E-voucher with QR code"] },
      { layer: "State", items: ["Zustand + persist", "Favourites, orders"] },
      { layer: "Delivery", items: ["vite-plugin-pwa", "WebP images", "Lazy-loaded routes"] },
    ],
    sections: [
      {
        heading: "Brand and interface design",
        body: "I designed the logo and its landscape version, the mobile app, the desktop landing page, the category and navigation icons, and a series of illustrations for Indonesian and international destinations.",
      },
      {
        heading: "Booking flow",
        body: "Users choose a tour package, select a date and the number of guests, enter a promo code at checkout and receive an e-voucher with a QR code after payment. Phones use bottom navigation, while the same pages on desktop use a top navigation and a wider layout.",
      },
      {
        heading: "Project scope",
        body: "The project covers design and frontend development. The backend, live availability and payment processing are outside the scope of this demo.",
      },
    ],
    challenges: [
      {
        title: "Image size",
        body: "The original destination images were about 2.8 MB each. Two WebP sizes and blurred placeholders reduced the full set from about 100 MB to 8.7 MB.",
      },
      {
        title: "One codebase for phone and desktop",
        body: "The same routes and components serve both layouts, with bottom navigation and sheets on small screens and a top navigation with wider pages on large screens.",
      },
      {
        title: "Saved data without a backend",
        body: "Sign-in status, favourites and orders are kept in the browser's local storage, so the demo can be reloaded without losing progress.",
      },
    ],
  },
  {
    slug: "price-monitor",
    name: "Price Monitor",
    tagline: "Price, discount and stock history for selected marketplace stores",
    summary:
      "A set of personal tools that records the product catalogs of selected marketplace stores and keeps every change in PostgreSQL. A dashboard shows price increases and decreases, the start and end of discounts, and stock changes, which makes it possible to check whether a discount is lower than the usual price.",
    category: "Data & automation",
    year: 2026,
    client: "Personal project",
    role: "Developer",
    duration: "September to October",
    team: "Sole developer",
    status: "Personal tool",
    stack: ["Python", "PostgreSQL", "React", "Vite", "shadcn/ui", "Chrome extension (MV3)"],
    links: {},
    theme: { bg: "#1E5631", ink: "#FFFFFF", accent: "#9BE15D", soft: "#EAF7E3" },
    cover: "chart",
    brief: {
      overview: "A marketplace discount does not show whether the price was raised beforehand. These tools record the price history of selected stores, so a discount can be compared with the product's usual price.",
      did: [
        "Developed a Python service that reads a store's full catalog and records changes in price, discount and stock.",
        "Developed a dashboard with filters, price history and CSV export.",
        "Developed a Chrome extension that shows the price trend of each product on the page.",
      ],
      result: "The tools run locally for personal use. Data is collected only when a sync is started manually.",
    },
    metrics: [
      { value: "8", label: "Types of change recorded" },
      { value: "2", label: "Marketplaces covered" },
      { value: "3", label: "Components: service, dashboard, extension" },
      { value: "Manual", label: "Data collection, without a schedule" },
    ],
    architecture: [
      { layer: "Collection", items: ["Catalog sync per store", "Browser extension (passive)"] },
      { layer: "Detection", items: ["Comparison with the previous sync", "Change events"] },
      { layer: "Storage", items: ["PostgreSQL", "Price history", "Lowest and highest price"] },
      { layer: "Dashboard", items: ["React", "Filters, CSV export"] },
    ],
    sections: [
      {
        heading: "Background",
        body: "A crossed-out price does not show what a product cost in the previous weeks. A price history does, including cases where the price rises shortly before a discount. I developed these tools for my own research and to practise data collection, change detection and dashboard design.",
      },
      {
        heading: "Catalog monitoring",
        body: "A local Python server reads the full catalog of each selected store. Large stores are divided into price ranges to keep each request small. Every sync compares products with the previous result, records any change and adds a row to the price history.",
      },
      {
        heading: "Browser extension",
        body: "The Chrome extension reads product data that the page has already loaded, without sending additional requests to the marketplace. It passes the data to a local server and displays a trend score below each product.",
      },
    ],
    challenges: [
      {
        title: "Identifying misleading discounts",
        body: "The system stores the lowest and highest recorded price of each product, so a discounted price that is still above the usual price can be flagged.",
      },
      {
        title: "Large catalogs",
        body: "Search results are limited per query. The sync divides a store into price ranges and continues to split each range until all products are included.",
      },
      {
        title: "Responsible data collection",
        body: "Syncs are started manually and do not run on a schedule. The extension does not send its own requests to the marketplace, and the data stays on my computer.",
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
    tagline: "Educational web app for Caesar, Vigenère and AES encryption, with an AI assistant",
    summary:
      "An academic project developed by a team of four students, which I led and published as first author. The application encrypts and decrypts text in the browser using two classical ciphers and AES-256, shows each step of the process and includes an AI assistant that explains cryptography concepts.",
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
      overview: "A web application that helps students learn how encryption works. Users enter a message, choose a method and a key, and follow each step of the process. Messages are encrypted in the browser and are not sent to a server.",
      did: [
        "Led a team of four students from concept and system analysis to testing and deployment.",
        "Developed the interface, the Caesar and Vigenère ciphers and the AES-256 integration.",
        "Integrated an AI assistant that explains the concepts and tested it with more than twenty questions.",
        "Led the writing of the research paper.",
      ],
      result: "Published in the journal Kohesi, 9(3), 2025. I am the first author.",
    },
    metrics: [
      { value: "3", label: "Algorithms: Caesar, Vigenère, AES-256" },
      { value: "4", label: "Team members, including me as lead" },
      { value: "20+", label: "Questions used to test the AI assistant" },
      { value: "1", label: "Published paper as first author" },
    ],
    architecture: [
      { layer: "Interface", items: ["Tabs per algorithm", "Step visualisation", "Copy and download"] },
      { layer: "Cryptography", items: ["Caesar, Vigenère (custom)", "AES-256-CBC (CryptoJS)"] },
      { layer: "AI assistant", items: ["Embedded Gemini Flash", "Question shortcuts"] },
      { layer: "Hosting", items: ["Static site", "Shared hosting"] },
    ],
    sections: [
      {
        heading: "Objective",
        body: "To help students understand encryption through practice. They enter a message, choose an algorithm and a key, and see the result of each step without sending the text to a server.",
      },
      {
        heading: "My responsibilities",
        body: "As team lead I was responsible for the concept, system analysis, user interface, Caesar and Vigenère implementations, AES integration, AI assistant, testing and deployment. I also led the writing of the paper.",
      },
      {
        heading: "Testing",
        body: "The team carried out manual black-box testing in Chrome, Firefox and Edge. Caesar was tested with ten text samples and the AI assistant with more than twenty general questions.",
      },
    ],
    challenges: [
      {
        title: "Processing in the browser",
        body: "Encryption and decryption run entirely in the browser. The AI assistant is a separate third-party service and requires an internet connection.",
      },
      {
        title: "Classical and modern methods",
        body: "Caesar and Vigenère are included to teach the basic principles and are not suitable for protecting data. AES-256 represents the standard used today.",
      },
      {
        title: "Scope of the research",
        body: "The application supports text and three algorithms, without user accounts or history. A formal security audit was not part of the research.",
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
