"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cancelIdle, onIdle } from "@/lib/utils";
import { useReducedMotion } from "@/motion/useReducedMotion";

const HeroSphere = dynamic(() => import("./HeroSphere"), { ssr: false });

type Nav = Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };

function canRunWebGL() {
  const n = navigator as Nav;
  if (n.connection?.saveData) return false;
  if ((n.hardwareConcurrency ?? 8) <= 2 || (n.deviceMemory ?? 8) <= 2) return false;
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

/** Still 2D sphere for reduced motion, low-power devices and WebGL failures. */
function StaticSphere() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const draw = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = c.clientWidth;
      const h = c.clientHeight;
      if (!w || !h) return;
      c.width = w * dpr;
      c.height = h * dpr;
      const x = c.getContext("2d")!;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const mob = w < 768;
      const cx = mob ? w / 2 : w * 0.68;
      const cy = mob ? h * 0.32 : h * 0.47;
      const R = Math.min(w, h) * 0.28;
      const N = 1400;
      const ga = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2;
        const rr = Math.sqrt(1 - y * y);
        const th = ga * i;
        x.globalAlpha = 0.25 + (Math.sin(th) * rr + 1) * 0.35;
        x.fillStyle = i % 7 ? "#F5F1E9" : "#E45B45";
        x.fillRect(cx + Math.cos(th) * rr * R, cy + y * R, 1.6, 1.6);
      }
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 block size-full" />;
}

export default function HeroCanvas() {
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<"none" | "gl" | "static">("none");

  useEffect(() => {
    if (reduced || !canRunWebGL()) return setMode("static");
    // three.js is large: fetch and parse it once the page is idle so it doesn't block first interaction.
    let idle = 0;
    const start = () => (idle = onIdle(() => setMode("gl"), 2500));
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      cancelIdle(idle);
    };
  }, [reduced]);

  if (mode === "gl") return <HeroSphere onFail={() => setMode("static")} />;
  if (mode === "static") return <StaticSphere />;
  return null;
}
