"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Site } from "@/features/admin/content";
import { whatsappLink } from "@/lib/utils";
import { scrollToTop } from "@/motion/SmoothScroll";
import { playWipe } from "@/motion/PageTransition";
import Clock from "./Clock";

const link = "tap w-max text-[18px] whitespace-nowrap text-paper hover:text-accent";

export default function Footer({ site }: { site: Site }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copyEmail = () =>
    navigator.clipboard
      .writeText(site.email)
      .then(() => {
        clearTimeout(timer.current);
        setCopied(true);
        timer.current = setTimeout(() => setCopied(false), 2000);
      })
      // Clipboard refused (some in-app browsers): open the mail app instead.
      .catch(() => (location.href = `mailto:${site.email}`));

  const toTop = () => {
    playWipe("Home");
    setTimeout(scrollToTop, 60);
  };

  return (
    <footer
      data-sec="Footer"
      className="border-paper/20 bg-ink text-paper overflow-hidden border-t pt-[14vh] pb-[4vh]"
    >
      <div className="grid grid-cols-2 gap-x-[3vw] gap-y-[4vh] px-[max(20px,4vw)] md:grid-cols-4">
        {site.email && (
          <div className="flex flex-col gap-3 max-md:col-span-2 max-md:gap-4">
            <span className="mono-label text-muted">Email</span>
            <a href={`mailto:${site.email}`} data-cursor="Mail" data-scrh className={link}>
              {site.email}
            </a>
            <span className="flex items-center gap-3">
              <button
                type="button"
                onClick={copyEmail}
                data-cursor="Copy"
                className="mono-label border-paper/30 hover:border-accent hover:text-accent tap cursor-pointer border px-2.5 py-1.5 max-md:px-4 max-md:py-2.5"
              >
                Copy
              </button>
              <span aria-live="polite" className="mono-label text-accent">
                {copied ? "Copied" : ""}
              </span>
            </span>
          </div>
        )}
        <div className="flex flex-col gap-3 max-md:gap-5">
          <span className="mono-label text-muted">Social</span>
          {site.linkedin && (
            <a
              href={site.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              data-scrh
              className={link}
            >
              LinkedIn ↗
            </a>
          )}
          {site.github && (
            <a
              href={site.github}
              target="_blank"
              rel="noopener noreferrer"
              data-scrh
              className={link}
            >
              GitHub ↗
            </a>
          )}
          {site.whatsapp && (
            <a
              href={whatsappLink(site.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              data-scrh
              className={link}
            >
              WhatsApp ↗
            </a>
          )}
          <Link href="/resume" data-scrh className={link}>
            Résumé →
          </Link>
        </div>
        <div className="flex flex-col gap-3">
          <span className="mono-label text-muted">Local time</span>
          <span aria-live="off" className="text-[18px] tabular-nums md:whitespace-nowrap">
            Ahmedabad <Clock />
          </span>
        </div>
        <div className="flex flex-col items-start gap-3">
          <span className="mono-label text-muted">Navigate</span>
          <button
            type="button"
            onClick={toTop}
            data-cursor="Top"
            data-magnet
            className="tap cursor-pointer text-[18px] whitespace-nowrap"
          >
            Back to top ↑
          </button>
        </div>
      </div>
      {/* Name renders ~6.4em wide: 12vw ≈ 77vw, centred, leaves ±7.6vw inside the 4vw gutters for the ±6.4vw drift. */}
      <div
        aria-hidden="true"
        data-hmove="-.4"
        className="headline mt-[10vh] px-[max(20px,4vw)] text-center text-[12vw] leading-[.8] whitespace-nowrap uppercase will-change-transform"
      >
        Dipak Lonkar<span className="text-accent">.</span>
      </div>
      <div className="mono-label text-muted flex flex-wrap justify-between gap-4 px-[max(20px,4vw)] pt-[5vh]">
        {/* Year is baked in at build; suppress the mismatch when a visitor's clock has rolled over. */}
        <span suppressHydrationWarning>© {new Date().getFullYear()} Dipak Lonkar</span>
        <span>Built in Ahmedabad</span>
      </div>
    </footer>
  );
}
