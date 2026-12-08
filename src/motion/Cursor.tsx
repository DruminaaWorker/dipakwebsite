"use client";

import { useEffect, useRef } from "react";
import { scramble } from "./reveal";

const EASE = "cubic-bezier(.2,.8,.2,1)";

/** Ring + dot cursor with labels from data-cursor, plus magnetic pull on [data-magnet]. Pointer devices only. */
export default function Cursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ring = ringRef.current!;
    const dot = dotRef.current!;
    const label = labelRef.current!;
    let mx = -200,
      my = -200,
      rx = -200,
      ry = -200,
      rs = 0.42,
      big = false,
      lab = "",
      raf = 0;
    let magnet: HTMLElement | null = null;
    let tilt: HTMLElement | null = null;
    let scr: HTMLElement | null = null;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      const t = e.target instanceof Element ? e.target : null;
      const hit = t?.closest<HTMLElement>("a,button,select,[data-cursor]");
      big = !!hit;
      lab = hit?.dataset.cursor ?? "";

      const m = t?.closest<HTMLElement>("[data-magnet]") ?? null;
      if (magnet && magnet !== m) magnet.style.transform = "";
      if (m && !reduce.matches) {
        const r = m.getBoundingClientRect();
        m.style.transition = `transform .35s ${EASE}`;
        m.style.transform = `translate(${(mx - r.left - r.width / 2) * 0.3}px,${(my - r.top - r.height / 2) * 0.3}px)`;
      }
      magnet = m;

      const tl = t?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (tilt && tilt !== tl) tilt.style.transform = "";
      if (tl && !reduce.matches) {
        const r = tl.getBoundingClientRect();
        const a = (mx - r.left) / r.width - 0.5;
        const b = (my - r.top) / r.height - 0.5;
        tl.style.transition = `transform .4s ${EASE}`;
        tl.style.transform = `perspective(1000px) rotateY(${a * 3.5}deg) rotateX(${-b * 3.5}deg)`;
      }
      tilt = tl;

      const s = t?.closest<HTMLElement>("[data-scrh]") ?? null;
      if (s && s !== scr && !reduce.matches) scramble(s.querySelector("[data-scrt]") ?? s);
      scr = s;
    };
    const onLeave = () => {
      mx = my = -200;
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const k = reduce.matches ? 1 : 0.18;
      rx += (mx - rx) * k;
      ry += (my - ry) * k;
      rs += ((big ? 1 : 0.42) - rs) * 0.2;
      ring.style.opacity = mx < 0 ? "0" : "1";
      ring.style.transform = `translate(${rx - 40}px,${ry - 40}px) scale(${rs.toFixed(3)})`;
      ring.style.background = big ? "var(--color-accent)" : "transparent";
      label.textContent = big ? lab : "";
      label.style.opacity = big && lab ? "1" : "0";
      dot.style.opacity = mx < 0 || big ? "0" : "1";
      dot.style.transform = `translate(${mx - 3}px,${my - 3}px)`;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      if (magnet) magnet.style.transform = "";
      if (tilt) tilt.style.transform = "";
    };
  }, []);

  return (
    <>
      <div
        data-cur
        ref={ringRef}
        aria-hidden="true"
        className="border-accent pointer-events-none fixed top-0 left-0 z-99 flex size-20 items-center justify-center rounded-full border opacity-0 transition-[background] duration-300"
      >
        <span
          ref={labelRef}
          className="mono-label text-ink text-[10px] opacity-0 transition-opacity duration-200"
        />
      </div>
      <div
        data-cur
        ref={dotRef}
        aria-hidden="true"
        className="bg-accent pointer-events-none fixed top-0 left-0 z-100 size-1.5 rounded-full opacity-0 transition-opacity duration-200"
      />
    </>
  );
}
