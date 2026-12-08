"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { initScrollEffects } from "./reveal";
import { useReducedMotion } from "./useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

/** Runs reveals and scroll-linked motion for each page. Nothing runs under reduced motion: pages render in their final state. */
export default function ScrollEffects() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const first = useRef(true);

  useLayoutEffect(() => {
    if (reduced) return;
    // Wait out the home loader on first load, or the route wipe afterwards.
    const delay = first.current && pathname === "/" ? 0.9 : 0.3;
    first.current = false;
    let revertMedia = () => {};
    const ctx = gsap.context(() => {
      revertMedia = initScrollEffects(delay);
    });
    return () => {
      revertMedia();
      ctx.revert();
    };
  }, [pathname, reduced]);

  return null;
}
