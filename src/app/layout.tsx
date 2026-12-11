import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import ProgressBar from "@/components/layout/ProgressBar";
import PublicChrome from "@/components/layout/PublicChrome";
import { getSection } from "@/features/admin/content";
import { siteUrl } from "@/lib/seo";
import Cursor from "@/motion/Cursor";
import PageTransition from "@/motion/PageTransition";
import ScrollEffects from "@/motion/ScrollEffects";
import SmoothScroll from "@/motion/SmoothScroll";
import "./globals.css";

const display = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const body = Geist({
  variable: "--font-body",
  subsets: ["latin"],
});

const mono = Geist_Mono({
  variable: "--font-mono-label",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Dipak Lonkar", template: "%s — Dipak Lonkar" },
  description:
    "I’m Dipak Lonkar, an independent software developer building digital products, web applications, and meaningful experiences.",
};

// Saves refresh pages at once by tag. This is the safety net: a page built while the database was
// unreachable has no tags, and would otherwise keep the bundled text until the next deploy.
export const revalidate = 300;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [site, primaryNav, menuNav] = await Promise.all([
    getSection("site.settings"),
    getSection("site.primary_nav"),
    getSection("site.menu_nav"),
  ]);
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <PublicChrome>
          <a
            href="#content"
            className="mono-label bg-accent text-ink sr-only z-100 px-4 py-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Skip to content
          </a>
          <SmoothScroll />
          <ProgressBar />
          <Header site={site} primaryNav={primaryNav} menuNav={menuNav} />
        </PublicChrome>
        <div id="content" tabIndex={-1} className="outline-none">
          {children}
        </div>
        <PublicChrome>
          <Footer site={site} />
          <PageTransition />
          <ScrollEffects />
          <div aria-hidden="true" className="grain" />
          <Cursor />
        </PublicChrome>
      </body>
    </html>
  );
}
