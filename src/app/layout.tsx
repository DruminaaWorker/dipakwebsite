import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import ProgressBar from "@/components/layout/ProgressBar";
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

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <SmoothScroll />
        <ProgressBar />
        <Header />
        {children}
        <Footer />
        <PageTransition />
        <ScrollEffects />
        <div aria-hidden="true" className="grain" />
        <Cursor />
      </body>
    </html>
  );
}
