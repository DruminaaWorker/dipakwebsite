"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { IndexItem } from "./ProjectIndex";

/** Image that trails the cursor over the project index (pointer devices ≥768px). */
export default function HoverPreview({
  items,
  active,
}: {
  items: IndexItem[];
  active: string | null;
}) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Hidden on touch screens, so don't run the animation loop there.
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = box.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let mx = -400,
      my = -400,
      px = -400,
      py = -400,
      raf = 0;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX + 30;
      my = e.clientY - 110;
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const k = reduce.matches ? 1 : 0.14;
      px += (mx - px) * k;
      py += (my - py) * k;
      el.style.transform = `translate(${px}px,${py}px)`;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      ref={box}
      aria-hidden="true"
      className={`bg-ink pointer-events-none fixed top-0 left-0 z-70 hidden aspect-[16/10] w-[360px] overflow-hidden transition-opacity duration-300 pointer-fine:md:block ${active ? "opacity-100" : "opacity-0"}`}
    >
      {items.map((p) => (
        <div
          key={p.slug}
          className={`ease-expo absolute inset-0 transition-[opacity,transform] duration-700 ${active === p.slug ? "scale-100 opacity-100" : "scale-[1.15] opacity-0"}`}
        >
          {p.img && <Image src={p.img} alt="" fill sizes="360px" className="object-cover" />}
        </div>
      ))}
    </div>
  );
}
