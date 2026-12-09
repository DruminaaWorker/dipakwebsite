"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./useReducedMotion";

const WIPE = "cubic-bezier(.7,0,.2,1)";
const LABELS: Record<string, string> = {
  "/": "Home",
  "/work": "Work",
  "/experience": "Experience",
  "/about": "About",
  "/contact": "Contact",
  "/resume": "Résumé",
};

/** Five-column wipe with the destination name. No-op under reduced motion. */
export function playWipe(label: string) {
  if (prefersReducedMotion()) return;
  document.getElementById("route-wipe")?.remove();
  const o = document.createElement("div");
  o.id = "route-wipe";
  o.setAttribute("aria-hidden", "true");
  o.style.cssText =
    "position:fixed;inset:0;z-index:95;pointer-events:none;display:grid;grid-template-columns:repeat(5,1fr)";
  for (let i = 0; i < 5; i++) {
    const b = document.createElement("span");
    b.style.cssText = `display:block;transform-origin:top;background:${i % 2 ? "#E45B45" : "#111111"}`;
    o.appendChild(b);
    b.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(0)" }], {
      duration: 420,
      delay: 40 + i * 30,
      easing: WIPE,
      fill: "both",
    });
  }
  const lab = document.createElement("span");
  lab.textContent = label;
  lab.style.cssText =
    "position:absolute;left:4vw;bottom:5vh;font-family:var(--font-mono);font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#F5F1E9";
  o.appendChild(lab);
  lab.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 120, fill: "both" });
  document.body.appendChild(o);
  setTimeout(() => o.remove(), 620);
}

function HomeLoader({ onDone }: { onDone: () => void }) {
  const top = useRef<HTMLDivElement>(null);
  const bot = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const meta = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const status = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return onDone();
    const t0 = performance.now();
    let fontsOk = false,
      shown = 0,
      done: ReturnType<typeof setTimeout> | undefined;
    document.fonts.ready.then(() => {
      fontsOk = true;
      if (status.current) status.current.textContent = "Starting 3D";
    });
    const an = (el: HTMLElement | null, k: Keyframe[], delay: number, duration: number) =>
      el?.animate(k, { fill: "both", easing: WIPE, delay, duration });

    // Shortened from v5 (1.2–2.5s) to ~0.5–1s so the hero paints quickly.
    const tick = setInterval(() => {
      const tt = performance.now() - t0;
      const target = fontsOk ? 100 : 40 + Math.min(30, tt / 20);
      shown += (target - shown) * 0.25;
      if (fontsOk && shown > 99.4) shown = 100;
      if (num.current) num.current.textContent = String(Math.round(shown)).padStart(3, "0");
      if (fill.current) fill.current.style.transform = `scaleX(${shown / 100})`;
      if ((fontsOk && shown >= 100 && tt >= 500) || tt >= 1000) {
        clearInterval(tick);
        if (num.current) num.current.textContent = "100";
        if (fill.current) fill.current.style.transform = "scaleX(1)";
        an(head.current, [{ opacity: 1 }, { opacity: 0 }], 0, 200);
        an(meta.current, [{ opacity: 1 }, { opacity: 0 }], 0, 200);
        an(line.current, [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], 0, 350);
        an(top.current, [{ transform: "none" }, { transform: "translateY(-100%)" }], 120, 650);
        an(bot.current, [{ transform: "none" }, { transform: "translateY(100%)" }], 120, 650);
        done = setTimeout(onDone, 800);
      }
    }, 30);
    return () => {
      clearInterval(tick);
      clearTimeout(done);
    };
  }, [onDone]);

  return (
    <div
      data-loader
      aria-hidden="true"
      className="text-paper pointer-events-none fixed inset-0 z-95 overflow-hidden"
    >
      <noscript>
        <style>{"[data-loader]{display:none}"}</style>
      </noscript>
      <div ref={top} className="bg-ink absolute inset-x-0 top-0 h-1/2" />
      <div ref={bot} className="bg-ink absolute inset-x-0 bottom-0 h-1/2" />
      <div ref={line} className="bg-paper/20 absolute inset-x-[4vw] top-1/2 h-px">
        <div ref={fill} className="bg-accent absolute inset-0 origin-left scale-x-0" />
      </div>
      <div
        ref={head}
        className="absolute inset-x-[4vw] bottom-[calc(50%+3vh)] flex items-end justify-between gap-[4vw]"
      >
        <span className="mono-label">Dipak Lonkar — Ahmedabad</span>
        <span
          ref={num}
          className="font-display text-accent text-[min(18vw,240px)] leading-[.85] font-semibold tracking-[-.045em] tabular-nums"
        >
          000
        </span>
      </div>
      <div
        ref={meta}
        className="mono-label text-muted absolute inset-x-[4vw] top-[calc(50%+2vh)] flex justify-between"
      >
        <span ref={status}>Loading fonts</span>
        <span>Designing ideas · Building experiences</span>
      </div>
    </div>
  );
}

export default function PageTransition() {
  const pathname = usePathname();
  const [loader, setLoader] = useState(pathname === "/");
  const firstPath = useRef(true);

  // Layout effect so the wipe covers the new page before it paints.
  useLayoutEffect(() => {
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    playWipe(LABELS[pathname] ?? (pathname.startsWith("/work/") ? "Work" : ""));
  }, [pathname]);

  const hideLoader = useCallback(() => setLoader(false), []);
  return loader ? <HomeLoader onDone={hideLoader} /> : null;
}
