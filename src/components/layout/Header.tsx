"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { NavItem, Site } from "@/features/admin/content";
import { isCurrent, pad2 } from "@/lib/utils";
import Menu from "./Menu";

const INK_BG = "rgb(17, 17, 17)";

export default function Header({
  site,
  primaryNav,
  menuNav,
}: {
  site: Site;
  primaryNav: NavItem[];
  menuNav: NavItem[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [onLight, setOnLight] = useState(false);
  const [sec, setSec] = useState({ n: "01", label: "" });
  const [bar, setBar] = useState({ solid: false, hidden: false });
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => setOpen(false), [pathname]);

  // Section under the viewport midline drives the label; section under the header drives its colour.
  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;
    const update = () => {
      raf = 0;
      // Small screens: the bar gets a background once scrolled, leaves on the way down and returns on the way up.
      const y = window.scrollY;
      if (y < 40 || Math.abs(y - lastY) > 6) {
        const b = { solid: y >= 40, hidden: y > 120 && y > lastY };
        lastY = y;
        setBar((p) => (p.solid === b.solid && p.hidden === b.hidden ? p : b));
      }
      const mid = window.innerHeight / 2;
      const secs = Array.from(document.querySelectorAll<HTMLElement>("[data-sec]"));
      let cur: { n: string; label: string } | null = null;
      let bg: string | null = null;
      for (const [i, s] of secs.entries()) {
        const r = s.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) cur = { n: pad2(i + 1), label: s.dataset.sec ?? "" };
        if (r.top <= 36 && r.bottom > 36) bg = getComputedStyle(s).backgroundColor;
      }
      const next = cur;
      if (next) setSec((p) => (p.n === next.n && p.label === next.label ? p : next));
      if (bg) setOnLight(bg !== INK_BG);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const fg = !open && onLight ? "text-ink" : "text-paper";
  const solid =
    bar.solid && !open
      ? `max-lg:backdrop-blur-md ${onLight ? "max-lg:bg-paper/90" : "max-lg:bg-ink/90"}`
      : "";
  // Never hide it from a keyboard user whose focus is inside.
  const away = bar.hidden && !open ? "max-lg:[&:not(:has(:focus-visible))]:-translate-y-full" : "";
  const resCur = isCurrent(pathname, "/resume");

  return (
    <>
      <header
        className={`ease-expo pointer-events-none fixed inset-x-0 top-0 z-90 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-[max(12px,2vw)] px-[max(20px,4vw)] py-5 transition-[translate,background-color] duration-500 max-lg:py-3 ${fg} ${solid} ${away}`}
      >
        <Link
          href="/"
          data-scrh
          className="tap font-display pointer-events-auto justify-self-start text-[18px] font-semibold tracking-[-.03em] whitespace-nowrap"
        >
          Dipak Lonkar
        </Link>
        {sec.label && (
          <span aria-hidden="true" className="mono-label whitespace-nowrap">
            ({sec.n})<span className="hidden md:inline"> {sec.label}</span>
          </span>
        )}
        <nav
          aria-label="Primary"
          className="pointer-events-auto col-start-3 flex items-center gap-7 justify-self-end"
        >
          <div className="hidden gap-[26px] lg:flex">
            {primaryNav.map((n) => {
              const cur = isCurrent(pathname, n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={cur ? "page" : undefined}
                  data-scrh
                  className="mono-label flex items-center gap-2"
                >
                  <span
                    aria-hidden="true"
                    className={`ease-expo size-1.5 rounded-full bg-current transition-transform duration-350 ${cur ? "scale-100" : "scale-0"}`}
                  />
                  <span data-scrt>{n.label}</span>
                </Link>
              );
            })}
          </div>
          <Link
            href="/resume"
            aria-current={resCur ? "page" : undefined}
            data-scrh
            className="mono-label tap hidden whitespace-nowrap md:inline"
          >
            Résumé
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="site-menu"
            data-cursor={open ? "Close" : "Menu"}
            data-menubtn
            className={`mono-label cursor-pointer items-center gap-2.5 py-3.5 ${open ? "flex" : "flex lg:hidden"}`}
          >
            <span className="flex flex-col gap-1" aria-hidden="true">
              <span
                className="ease-wipe block h-px w-[18px] bg-current transition-transform duration-400"
                style={{ transform: open ? "translateY(2.5px) rotate(45deg)" : "none" }}
              />
              <span
                className="ease-wipe block h-px w-[18px] bg-current transition-transform duration-400"
                style={{ transform: open ? "translateY(-2.5px) rotate(-45deg)" : "none" }}
              />
            </span>
            {open ? "Close" : "Menu"}
          </button>
        </nav>
      </header>
      <Menu open={open} onClose={close} site={site} menuNav={menuNav} />
    </>
  );
}
