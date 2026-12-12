"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type { NavItem, Site } from "@/features/admin/content";
import { getLenis } from "@/motion/SmoothScroll";
import { isCurrent, pad2, whatsappLink } from "@/lib/utils";
import Clock from "./Clock";

export default function Menu({
  open,
  onClose,
  site,
  menuNav,
}: {
  open: boolean;
  onClose: () => void;
  site: Site;
  menuNav: NavItem[];
}) {
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    getLenis()?.stop();
    const focusables = () =>
      [
        document.querySelector<HTMLElement>("[data-menubtn]"),
        ...document.querySelectorAll<HTMLElement>("#site-menu a"),
      ].filter((el): el is HTMLElement => !!el);
    const t = setTimeout(() => document.querySelector<HTMLElement>("#site-menu a")?.focus(), 60);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab") return;
      const f = focusables();
      const i = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && i === f.length - 1) {
        e.preventDefault();
        f[0].focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      getLenis()?.start();
      document.querySelector<HTMLElement>("[data-menubtn]")?.focus();
    };
  }, [open, onClose]);

  return (
    <div
      id="site-menu"
      data-open={open}
      inert={!open}
      data-lenis-prevent
      className="site-menu bg-ink text-paper fixed inset-0 z-80 flex flex-col justify-between gap-8 overflow-y-auto px-[max(20px,4vw)] pt-[16vh] pb-[5vh]"
    >
      <nav aria-label="Menu" className="flex flex-col">
        {menuNav.map((m, i) => {
          const cur = isCurrent(pathname, m.href);
          const delay = open ? `${300 + i * 70}ms` : "0ms";
          return (
            <Link
              key={m.href}
              href={m.href}
              onClick={onClose}
              aria-current={cur ? "page" : undefined}
              data-cursor="Go"
              className={`hover:text-accent flex w-max max-w-full items-baseline gap-[max(12px,2vw)] overflow-hidden ${cur ? "text-accent" : "text-paper"}`}
            >
              <span
                className="mono-label text-muted transition-opacity duration-600"
                style={{ opacity: open ? 1 : 0, transitionDelay: delay }}
              >
                {pad2(i + 1)}
              </span>
              <span
                className="font-display ease-expo block text-[min(14vw,8.6vh,150px)] leading-[1.2] font-semibold tracking-[-.045em] uppercase transition-transform duration-1000"
                style={{ transform: open ? "none" : "translateY(110%)", transitionDelay: delay }}
              >
                {m.label}
              </span>
            </Link>
          );
        })}
      </nav>
      <div className="mono-label border-paper/20 flex flex-wrap justify-between gap-x-4 gap-y-5 border-t pt-[2.4vh]">
        {site.email && <span>{site.email}</span>}
        {site.linkedin && (
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="tap">
            LinkedIn ↗
          </a>
        )}
        {site.github && (
          <a href={site.github} target="_blank" rel="noopener noreferrer" className="tap">
            GitHub ↗
          </a>
        )}
        {site.whatsapp && (
          <a
            href={whatsappLink(site.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="tap"
          >
            WhatsApp ↗
          </a>
        )}
        <span>
          Ahmedabad <Clock />
        </span>
      </div>
    </div>
  );
}
