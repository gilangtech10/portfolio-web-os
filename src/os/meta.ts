import { localized, merge, type DeepPartial } from "@/lib/i18n";

export type AppId =
  | "projects"
  | "about"
  | "resume"
  | "journal"
  | "notes"
  | "store"
  | "research"
  | "certificates"
  | "mail"
  | "messages"
  | "browser"
  | "terminal"
  | "crypto"
  | "itech"
  | "sketch"
  | "settings"
  | "calculator"
  | "clock"
  | "weather"
  | "calendar"
  | "photos"
  | "music"
  | "reminders"
  | "maps"
  | "project"
  | "article"
  | "note"
  | "message"
  | "compose"
  | "setting"
  | "product"
  | "info"
  | "system";

export interface AppMeta {
  title: string;
  w: number;
  h: number;
  minW: number;
  minH: number;
  resizable?: boolean;
  /** The app draws its own title bar, marked with data-titlebar; the window only adds its three buttons. */
  unified?: boolean;
  /** Standalone, SEO-friendly page for this app */
  href?: string;
  /** Short description used by Spotlight */
  hint: string;
}

const appMetaEn: Record<AppId, AppMeta> = {
  projects: { title: "Projects", w: 960, h: 680, minW: 560, minH: 400, unified: true, href: "/work", hint: "Case studies & selected work" },
  about: { title: "About Me", w: 880, h: 640, minW: 480, minH: 400, href: "/about", hint: "Who I am and how I work" },
  resume: { title: "Resume", w: 920, h: 700, minW: 520, minH: 420, href: "/resume", hint: "Experience, skills & education" },
  journal: { title: "Journal", w: 1000, h: 660, minW: 560, minH: 400, href: "/journal", hint: "Engineering field notes" },
  notes: { title: "Notes", w: 980, h: 640, minW: 600, minH: 400, unified: true, hint: "Write something down" },
  store: { title: "App Store", w: 1060, h: 700, minW: 680, minH: 420, unified: true, hint: "My projects, and the apps on this desktop" },
  research: { title: "Research", w: 900, h: 680, minW: 520, minH: 420, href: "/research", hint: "Published papers" },
  certificates: { title: "Certificates", w: 980, h: 700, minW: 520, minH: 420, href: "/certificates", hint: "BNSP certification, TOEFL & courses" },
  mail: { title: "Mail", w: 1020, h: 640, minW: 620, minH: 400, href: "/contact", hint: "Send me a message" },
  messages: { title: "Messages", w: 860, h: 600, minW: 420, minH: 400, unified: true, hint: "Ask me something" },
  browser: { title: "Browser", w: 1100, h: 740, minW: 480, minH: 380, hint: "Browse the web, with tabs & search" },
  sketch: { title: "Sketch", w: 1080, h: 720, minW: 560, minH: 420, hint: "Whiteboard for diagrams & notes" },
  terminal: { title: "Terminal", w: 720, h: 460, minW: 420, minH: 260, hint: "Type help to start" },
  crypto: { title: "Cryptography", w: 900, h: 680, minW: 640, minH: 440, unified: true, hint: "Encrypt a message, step by step" },
  itech: { title: "iTECH Store", w: 440, h: 900, minW: 320, minH: 560, hint: "The iTECH shopping app, on a phone" },
  settings: { title: "System Settings", w: 820, h: 600, minW: 660, minH: 420, unified: true, hint: "Appearance, wallpaper & dock" },
  calculator: { title: "Calculator", w: 300, h: 540, minW: 300, minH: 540, resizable: false, hint: "Quick sums" },
  clock: { title: "Clock", w: 440, h: 560, minW: 360, minH: 460, hint: "World clock, stopwatch & timer" },
  weather: { title: "Weather", w: 420, h: 640, minW: 360, minH: 480, hint: "Forecast for Jakarta" },
  calendar: { title: "Calendar", w: 860, h: 600, minW: 560, minH: 440, hint: "Availability & bookings" },
  photos: { title: "Photos", w: 960, h: 660, minW: 520, minH: 420, hint: "Gallery of project work" },
  music: { title: "Music", w: 380, h: 640, minW: 340, minH: 560, hint: "What's playing while I code" },
  reminders: { title: "Reminders", w: 560, h: 560, minW: 420, minH: 400, hint: "A to-do list for your visit" },
  maps: { title: "Maps", w: 900, h: 620, minW: 520, minH: 420, hint: "Where I work from" },
  project: { title: "Project", w: 980, h: 700, minW: 520, minH: 400, hint: "Case study" },
  article: { title: "Article", w: 820, h: 700, minW: 480, minH: 400, hint: "Journal article" },
  note: { title: "Note", w: 560, h: 560, minW: 380, minH: 320, hint: "A note" },
  product: { title: "App Store", w: 900, h: 700, minW: 480, minH: 400, hint: "A project in the App Store" },
  message: { title: "Message", w: 560, h: 560, minW: 380, minH: 320, hint: "A message in Mail" },
  compose: { title: "New Message", w: 560, h: 560, minW: 380, minH: 320, hint: "Write a message" },
  setting: { title: "Settings", w: 560, h: 560, minW: 380, minH: 320, hint: "A pane of Settings" },
  info: { title: "Info", w: 290, h: 540, minW: 260, minH: 240, hint: "Facts about a file" },
  system: { title: "About This Portfolio", w: 300, h: 420, minW: 300, minH: 420, resizable: false, hint: "System information" },
};

/** What Indonesian says differently: the names macOS itself uses in Indonesian, and the hints. */
const appMetaId: Partial<Record<AppId, Pick<AppMeta, "title" | "hint">>> = {
  projects: { title: "Proyek", hint: "Studi kasus & karya pilihan" },
  about: { title: "Tentang Saya", hint: "Siapa saya dan cara saya bekerja" },
  resume: { title: "CV", hint: "Pengalaman, keahlian & pendidikan" },
  journal: { title: "Jurnal", hint: "Catatan lapangan engineering" },
  notes: { title: "Catatan", hint: "Tulis sesuatu" },
  store: { title: "App Store", hint: "Proyek saya, dan app di desktop ini" },
  research: { title: "Riset", hint: "Paper yang terbit" },
  certificates: { title: "Sertifikat", hint: "Sertifikasi BNSP, TOEFL & kursus" },
  mail: { title: "Mail", hint: "Kirim pesan ke saya" },
  messages: { title: "Pesan", hint: "Tanya saya sesuatu" },
  browser: { title: "Browser", hint: "Jelajahi web, dengan tab & pencarian" },
  sketch: { title: "Sketsa", hint: "Papan tulis untuk diagram & catatan" },
  terminal: { title: "Terminal", hint: "Ketik help untuk mulai" },
  crypto: { title: "Kriptografi", hint: "Enkripsi pesan, langkah demi langkah" },
  itech: { title: "iTECH Store", hint: "App belanja iTECH, di dalam ponsel" },
  settings: { title: "Pengaturan Sistem", hint: "Tampilan, wallpaper & Dock" },
  calculator: { title: "Kalkulator", hint: "Hitungan cepat" },
  clock: { title: "Jam", hint: "Jam dunia, stopwatch & timer" },
  weather: { title: "Cuaca", hint: "Prakiraan untuk Jakarta" },
  calendar: { title: "Kalender", hint: "Ketersediaan & jadwal" },
  photos: { title: "Foto", hint: "Galeri hasil proyek" },
  music: { title: "Musik", hint: "Lagu yang saya putar saat coding" },
  reminders: { title: "Pengingat", hint: "Daftar tugas untuk kunjungan Anda" },
  maps: { title: "Peta", hint: "Tempat saya bekerja" },
  project: { title: "Proyek", hint: "Studi kasus" },
  article: { title: "Artikel", hint: "Artikel jurnal" },
  note: { title: "Catatan", hint: "Sebuah catatan" },
  product: { title: "App Store", hint: "Proyek di App Store" },
  message: { title: "Pesan", hint: "Pesan di Mail" },
  compose: { title: "Pesan Baru", hint: "Tulis pesan" },
  setting: { title: "Pengaturan", hint: "Satu panel Pengaturan" },
  info: { title: "Info", hint: "Keterangan tentang berkas" },
  system: { title: "Tentang Portofolio Ini", hint: "Informasi sistem" },
};

/** An app's default window title in both languages, to tell a default title from one given on purpose. */
export const defaultTitles = (app: AppId) => [appMetaEn[app].title, appMetaId[app]?.title];

export const appMeta: Record<AppId, AppMeta> = localized(appMetaEn, merge(appMetaEn, appMetaId as DeepPartial<Record<AppId, AppMeta>>));

/** Kept in the Dock: the first one, the Finder, comes before Launchpad. Everything else is in Launchpad, and joins the Dock while it runs. */
export const dockApps: AppId[] = ["projects", "about", "resume", "journal", "mail", "messages", "notes", "browser", "terminal", "store", "settings"];

/** Every app a visitor can launch, in Launchpad / home-screen order. */
export const launcherApps: AppId[] = [
  "projects",
  "store",
  "about",
  "resume",
  "journal",
  "research",
  "certificates",
  "mail",
  "messages",
  "notes",
  "browser",
  "sketch",
  "terminal",
  "crypto",
  "itech",
  "settings",
  "calculator",
  "clock",
  "weather",
  "calendar",
  "photos",
  "music",
  "reminders",
  "maps",
];
