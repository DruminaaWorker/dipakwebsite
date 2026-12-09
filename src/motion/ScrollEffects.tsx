"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { cancelIdle, onIdle } from "@/lib/utils";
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
    const firstLoad = first.current;
    first.current = false;
    let revertMedia = () => {};
    const ctx = gsap.context(() => {});
    // Wait out the route wipe before revealing what is already in view.
    const run = () => ctx.add(() => (revertMedia = initScrollEffects(0.3, firstLoad)));
    // Hard load: in-view content is already painted, so wire the rest when the main thread is idle.
    const idle = firstLoad ? onIdle(run, 1200) : (run(), 0);
    return () => {
      cancelIdle(idle);
      revertMedia();
      ctx.revert();
    };
  }, [pathname, reduced]);

  return null;
}
