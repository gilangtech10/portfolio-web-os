# GilangOS — Gilang Ramadhan's portfolio

An interactive desktop portfolio for a full stack developer: boot screen, menu bar, draggable windows, a magnifying Dock, Spotlight, a working Terminal and a Mail app that really sends messages. Every app also has a plain, SEO-friendly page (`/work`, `/journal`, `/resume`…).

![GilangOS](.github/assets/banner.webp)

**Live:** [portfolio-web-os.vercel.app](https://portfolio-web-os.vercel.app)

| Desktop | Projects (Finder) | Phone |
| --- | --- | --- |
| ![The GilangOS desktop with widgets, files and the Dock](.github/assets/desktop.webp) | ![The Projects window with a case study preview](.github/assets/projects.webp) | ![The iOS-style home screen on a phone](.github/assets/phone.webp) |

> All content is real: profile, resume, projects, journal and Mail notes come from Gilang's records. The GitHub widget reads the public contribution calendar (cached hourly, snapshot fallback in `activity.ts`). The resume prints to two pages via `/resume#print`; the downloadable copies are `public/Gilang-Ramadhan-Resume.pdf` and, from `/resume/id`, `public/CV-Gilang-Ramadhan.pdf`, so **reprint them whenever `resume.ts` changes** (headless Chrome `--print-to-pdf` of `/resume`). Certificates in `public/certificates/` are only documents without personal identifiers.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Copy `.env.example` to `.env.local` to configure the site URL and (optionally) real email delivery.

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | **Next.js 16** (App Router, Cache Components, Partial Prefetching) | Static pages for SEO + a client-side desktop on `/` |
| UI | **React 19** + **TypeScript** | Typed content and components |
| Styling | **Tailwind CSS 4** with CSS-variable design tokens | Light/dark theme and accent colour switch at runtime |
| Animation | **Motion** (`motion/react`) | Window open/minimise, Dock magnification, boot intro, sheets |
| State | **Zustand** (+ `persist` → localStorage) | Window manager, settings, icon positions, mail drafts |
| Backend | **Route Handler** `POST /api/contact` + **Zod** | Validation, honeypot, rate limit, optional Resend delivery |
| Data | Typed TS modules in `src/content/` | No CMS needed; swap for MDX or a headless CMS later |
| External API | **Open-Meteo** (no key) | Live weather in the menu bar and widget |
| Fonts | `next/font`: Inter, JetBrains Mono, Dancing Script | Self-hosted, no layout shift |
| SEO | Metadata API, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx` | Crawlable twin pages for every app |

## What's inside

**Desktop (≥ 768px)**
- Intro on every visit (can be switched off in Settings): "hello." and who this is, skippable with a click or any key. Replayed from the menu it ends at the lock screen
- English or Indonesian everywhere, the plain pages included (`lib/i18n.ts`, `lib/site-lang.ts`). The server writes English; a page switches once it is up
- A welcome panel after it (`os/Welcome.tsx`): English or Indonesian, who this is, and three ways in (resume, projects, discuss a project). Also in the Help menu
- Menu bar: logo menu, active-app menu, File/View/Window/Help, availability status, Control Center, Spotlight, live weather, clock + calendar
- Desktop files, in columns from the top right: the resume, then a folder per project. Drag (positions saved), marquee multi-select, double-click to open, right-click menu (sort, clean up, wallpaper…)
- Trash, at the end of the Dock: drop desktop files on it (or Delete / ⌘⌫), put them back, or empty it. Only the desktop loses them; Projects keeps everything. An emptied file returns with "Restore Erased Files" in the desktop's right-click menu
- Quick Look (Space) and Get Info (⌘I / Ctrl I) for any file, on the desktop and in the Projects window
- Windows: drag, resize from 8 edges, minimise to the Dock with the Genie or Scale effect (hold Shift for slow motion), open from the icon that was double-clicked, full screen (green button: the menu bar and the Dock hide until the pointer reaches the edge), zoom (double-click the title bar or Alt-click green: the Dock stays), focus/z-order, arrow keys move the focused title bar
- Tiling (`os/tiling.tsx`): hold a window against a side, a corner or the menu bar, rest the pointer on the green button, or Ctrl Alt and an arrow key. Dragged away, it gets its own size back
- Notification Center behind the clock: what arrived, with the calendar. Control Center: dark mode, Focus, what is playing, brightness and Night Shift, wallpaper
- Mission Control (Ctrl ↑) and Show Desktop, in the Window menu
- Dock: magnification, tooltips, running indicators, launch bounce, live pictures of minimised windows, running apps that aren't pinned; icons glide aside when something is added
- Widgets on the left (≥ 1180px; each can be switched off in System Settings or with a right click): profile, featured project, experience, availability and GitHub. Open source, world clock, weather and music are off at first (`HIDDEN_AT_FIRST` in `widgetLayout.ts`)
- Spotlight (⌘K / Ctrl K), notifications

**Apps**: Projects (a Finder: icon, list and column views, preview, tags for each project's status, search, back/forward, arrow keys) · App Store (the same projects as a store shows them, built from `content/projects.ts` without invented ratings or screenshots, plus the apps made for this desktop) · Case-study viewer · About · Resume (prints to PDF) · Journal (Notes-style) · Mail (inbox, drafts, sent, real sending) · Messages (prepared answers to the usual questions from `content/messages.ts`, picked by keyword, with the way to Mail for the rest; no AI, nothing is sent) · Notes (rich text, checklists, pin, Recently Deleted; a visitor's notes stay in their browser, the owner's are in `content/notes.ts`) · Browser (tabs, address bar, web search, a start page with the site's own pages; every external link opens here; my own GitHub pages come through `api/github-page`, read-only and without scripts, see `lib/github-mirror.ts`) · Cryptography (Caesar, Vigenère and AES-256 with every step shown; `os/apps/crypto/`) · Terminal (`help`, `neofetch`, `projects`, `open`, `theme`, `wallpaper`, history, tab completion) · System Settings (search, appearance, accent, accessibility, wallpaper, Dock, widgets, time and units).

**Mobile (< 768px)**: an iOS-like phone: lock screen, home pages with widgets, Today, App Library, app switcher, Notification Centre and Control Centre. Apps fill the screen under a status bar, without a "Home" button (swipe up or tap the bar at the bottom). `os/mobile/AppScreen.tsx` says per app how its navigation bar behaves (`CHROME`): a title that appears once the large heading has scrolled away, or no bar at all for apps that draw up to the edge, which keep clear of the status bar with `--phone-top`. What goes on in the background (music, the timer, the stopwatch) shows in the Dynamic Island (`Island.tsx`), except when installed, as the phone may have a real one there. On Apple's phones the text is in the phone's own typeface.

**Browser app** (`os/apps/browser/`): shows sites in a sandboxed frame. `GET /api/browse` first reads a page's headers to see whether it allows framing; sites that don't (GitHub, LinkedIn…) get a preview card with a link to a real tab. It is not a proxy: it returns only the title, description and image, and refuses private network addresses. Links with `target="_blank"` inside the OS open in it automatically; add `data-external` to opt out. Start-page bookmarks are in `content/bookmarks.ts`.

**Installable and offline** (`src/pwa/`): the site is a PWA. The service worker (`worker.ts`, served at `/sw.js`) saves every page, every app and the certificate pictures on the first visit, so the whole desktop works without a connection; weather, web pages and sending mail don't. Online, pages always come from the network. Each build gets its own cache (`BUILD_VERSION` in `next.config.ts`). It runs only in production builds: test it with `npm run build && npm start`. "Install" appears in the logo menu and the phone's Control Center when the browser allows it. The manifest's screenshots and the icons of its shortcuts are in `public/icons/`: take them again when the look changes. `/?app=messages` (any app, or `compose`) opens straight in an app. Installed on an iPhone, the bar at the bottom belongs to the phone, so ours is hidden and AssistiveTouch (`os/mobile/Assist.tsx`) is the way home.

**Files** (`os/finder/`): `files.ts` turns the content into files: each project is a folder with its case study, notes, code excerpt and links. The desktop, the Projects window, Quick Look and Get Info all show those same items, so a new project in `content/projects.ts` appears in all of them (give it a folder emblem in `FileIcon.tsx`). One that can be tried as an app goes into `DEMOS` there. An app with `unified` in `meta.ts` draws its own title bar: mark it with `data-titlebar` and the window can be dragged by it.

**Genie effect** (`os/genie.ts`): the window is copied into 16 horizontal strips, and each frame bends them to a funnel that ends in the window's slot in the Dock. The layout is measured once and a strip holds only what shows in it; copying the whole window for every strip froze the page for half a second. A window with a web page in it can't be copied, so it flies as itself.

**Wallpapers** (`src/wallpapers/`): pictures are AVIF in three sizes (desktop, phone, picker) and referenced from `globals.css`, so a visitor downloads only the one in use, about 50 KB. The service worker saves the rest later for offline use. To add one: three files, its rules in `globals.css` and an entry in `wallpapers` (`os/store.ts`), with `tone` saying whether it is bright. The six pictures come from 4kwallpapers.com and their licence is not confirmed.

**Surfaces** (`globals.css`): the menu bar is only text on the wallpaper (`.menubar`, white or black by the wallpaper's `tone`). `.panel` with `.glass` is for menus and whatever else floats over everything, `.floating` for sidebars, `.capsule` for groups of toolbar buttons and search fields. Blur is kept to a few small surfaces, because it is the most expensive thing on the screen.

**Animation rules**: animate `transform` and `opacity` only, never `width`, `left` or `top`. The Dock (`os/useMagnify.ts`) and window dragging (`os/Window.tsx`) follow this. Avoid animations that never end on the desktop: each frame redraws the blurred glass around them. Write `backdrop-filter` without the `-webkit-` line: the CSS compiler adds that itself, and given both it drops the standard one, which turns the glass off in Chrome.

**Standalone pages**: `/work`, `/work/[slug]`, `/journal`, `/journal/[slug]`, `/resume` (open `/resume#print` to save as PDF), `/about`, `/contact`, custom 404.

## Project structure

```
src/
  app/                  routes: "/" (desktop), (site)/* standalone pages, api/contact, api/browse, api/github
  content/              ← site content: profile, projects, journal, resume, mail, activity
  components/           content shared by windows and pages (ProjectDetail, ResumeContent…)
  os/                   the desktop: OS, MenuBar, Dock, Window, Desktop, Widgets, Spotlight…
    apps/               Projects, Journal, Mail, Terminal, Settings
  lib/contact.ts        Zod schema shared by the form and the API
```

## Make it yours

1. Edit `src/content/profile.ts` (name, OS name, role, city + coordinates for the weather, socials, email, photo).
2. Replace projects in `src/content/projects.ts`. Covers are drawn in code from each project's `theme` colours and `cover` type, so no images are required.
3. Update `resume.ts`, `journal.ts` and `mail.ts`.
4. The GitHub widget is live (`src/lib/github.ts`, `/api/github`); refresh the fallback snapshot in `activity.ts` now and then.
5. Set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` so the contact form delivers to your inbox. Without a key, development only logs messages; production refuses them and shows your email address instead of pretending they were sent. The default `onboarding@resend.dev` sender can deliver only to the address of your own Resend account.
