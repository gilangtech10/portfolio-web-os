import type { Metadata, Viewport } from "next";
import { Dancing_Script, Inter, JetBrains_Mono } from "next/font/google";
import { profile } from "@/content/profile";
import { firstPaintScript } from "@/lib/first-paint";
import { siteUrl } from "@/lib/site";
import { Pwa } from "@/pwa/Pwa";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
// Only small labels use it: load it when needed, not ahead of everything else.
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], preload: false });
const script = Dancing_Script({ variable: "--font-script-face", subsets: ["latin"], weight: ["700"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${profile.name} · ${profile.role}`,
    template: `%s · ${profile.name}`,
  },
  description: `${profile.shortBio} View project case studies, resume and contact details.`,
  openGraph: {
    title: `${profile.name} · ${profile.role}`,
    description: profile.headline,
    type: "website",
  },
  applicationName: profile.osName,
  appleWebApp: { capable: true, title: profile.osShortName, statusBarStyle: "black-translucent" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#1b1d21",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} ${script.variable}`} suppressHydrationWarning>
      <body className="antialiased">
        <script dangerouslySetInnerHTML={{ __html: firstPaintScript }} />
        {children}
        <Pwa />
      </body>
    </html>
  );
}
