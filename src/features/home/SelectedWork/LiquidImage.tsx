"use client";

import gsap from "gsap";
import { useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@/motion/useReducedMotion";

const FX =
  "url(#liquid) drop-shadow(2px 0 0 rgba(228,91,69,.55)) drop-shadow(-2px 0 0 rgba(245,241,233,.45))";

/** SVG displacement "liquid" distortion while the card is hovered (≥768px, motion allowed). */
export default function LiquidImage({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);

  const play = (on: boolean) => {
    const el = box.current;
    const disp = document.getElementById("liquid-disp");
    if (!el || !disp || prefersReducedMotion() || window.innerWidth < 768) return;
    if (on) el.style.filter = FX;
    gsap.to(el, { scale: on ? 1.04 : 1, duration: 0.8, ease: "expo.out" });
    gsap.to(disp, {
      attr: { scale: on ? 30 : 0 },
      duration: 0.9,
      ease: "power2.out",
      overwrite: true,
      onComplete: () => {
        if (!on) el.style.filter = "";
      },
    });
  };

  return (
    <div
      ref={box}
      onPointerEnter={() => play(true)}
      onPointerLeave={() => play(false)}
      className="relative"
    >
      {children}
    </div>
  );
}
