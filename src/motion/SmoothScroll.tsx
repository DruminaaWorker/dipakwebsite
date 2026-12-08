"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "./useReducedMotion";

let lenis: Lenis | null = null;

/** The live Lenis instance, or null when reduced motion is on. */
export const getLenis = () => lenis;

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true });
  else window.scrollTo(0, 0);
}

export default function SmoothScroll() {
  const reduced = useReducedMotion();
  const pathname = usePathname();
  const firstPath = useRef(true);

  useEffect(() => {
    if (reduced) return;
    lenis = new Lenis({ lerp: 0.1, autoRaf: true, anchors: { duration: 1.2 } });
    return () => {
      lenis?.destroy();
      lenis = null;
    };
  }, [reduced]);

  useEffect(() => {
    // Skip the first render so a reload keeps the browser's restored scroll position.
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    lenis?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return null;
}
