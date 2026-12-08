"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { scrollToTop } from "@/motion/SmoothScroll";
import { playWipe } from "@/motion/PageTransition";
import Clock from "./Clock";

const link = "w-max text-[18px] whitespace-nowrap text-paper hover:text-accent";

export default function Footer() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copyEmail = () =>
    navigator.clipboard.writeText(site.email).then(() => {
      clearTimeout(timer.current);
      setCopied(true);
      timer.current = setTimeout(() => setCopied(false), 2000);
    });

  const toTop = () => {
    playWipe("Home");
    setTimeout(scrollToTop, 60);
  };

  return (
    <footer
      data-sec="Footer"
      className="border-paper/20 bg-ink text-paper overflow-hidden border-t pt-[14vh] pb-[4vh]"
    >
      <div className="grid grid-cols-2 gap-x-[3vw] gap-y-[4vh] px-[4vw] md:grid-cols-4">
        {site.email && (
          <div className="flex flex-col gap-3">
            <span className="mono-label text-muted">Email</span>
            <a href={`mailto:${site.email}`} data-cursor="Mail" data-scrh className={link}>
              {site.email}
            </a>
            <span className="flex items-center gap-3">
              <button
                type="button"
                onClick={copyEmail}
                data-cursor="Copy"
                className="mono-label border-paper/30 hover:border-accent hover:text-accent cursor-pointer border px-2.5 py-1.5"
              >
                Copy
              </button>
              <span aria-live="polite" className="mono-label text-accent">
                {copied ? "Copied" : ""}
              </span>
            </span>
          </div>
        )}
        <div className="flex flex-col gap-3">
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
            className="cursor-pointer text-[18px] whitespace-nowrap"
          >
            Back to top ↑
          </button>
        </div>
      </div>
      <div
        aria-hidden="true"
        data-hmove="-.6"
        className="font-display mt-[10vh] text-[min(19vw,330px)] leading-[.8] font-semibold tracking-[-.045em] whitespace-nowrap uppercase will-change-transform"
      >
        Dipak Lonkar<span className="text-accent">.</span> Dipak Lonkar
        <span className="text-accent">.</span>
      </div>
      <div className="mono-label text-muted flex flex-wrap justify-between gap-4 px-[4vw] pt-[5vh]">
        <span>© 2026 Dipak Lonkar</span>
        <span>Built in Ahmedabad</span>
      </div>
    </footer>
  );
}
