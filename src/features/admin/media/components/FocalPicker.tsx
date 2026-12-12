"use client";

import Image from "next/image";
import { inputClass } from "@/features/admin/shared/ui";

const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

/** Click the image (or type the numbers) to set the point that stays visible when a slot crops it. */
export default function FocalPicker({
  src,
  width,
  height,
  x,
  y,
  onChange,
}: {
  src: string;
  width: number;
  height: number;
  x: number;
  y: number;
  onChange: (x: number, y: number) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="bg-ink/5 flex aspect-[4/3] items-center justify-center">
        <button
          type="button"
          aria-label="Set the focal point by clicking the most important part of the image"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            onChange(
              clamp(((e.clientX - r.left) / r.width) * 100),
              clamp(((e.clientY - r.top) / r.height) * 100),
            );
          }}
          className="relative block max-h-full max-w-full cursor-crosshair -outline-offset-2"
          style={{
            aspectRatio: `${width} / ${height}`,
            width: width >= height ? "100%" : "auto",
            height: width >= height ? "auto" : "100%",
          }}
        >
          <Image src={src} alt="" fill sizes="340px" className="object-contain" />
          <span
            aria-hidden="true"
            className="border-accent absolute size-[22px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-[0_0_0_3px_rgba(0,0,0,.45)]"
            style={{ left: `${x}%`, top: `${y}%` }}
          />
        </button>
      </div>
      <span className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 pt-1 text-[12px]">
        <span className="text-muted w-full font-mono text-[11px]">
          Focal point · click the image to move it
        </span>
        {(["x", "y"] as const).map((axis) => (
          <label key={axis} className="text-muted flex items-center gap-1.5 whitespace-nowrap">
            {axis === "x" ? "Across %" : "Down %"}
            <input
              type="number"
              min={0}
              max={100}
              value={axis === "x" ? x : y}
              onChange={(e) => {
                const v = clamp(Number(e.target.value) || 0);
                onChange(axis === "x" ? v : x, axis === "y" ? v : y);
              }}
              className={`${inputClass} text-ink w-16 py-1`}
            />
          </label>
        ))}
      </span>
    </div>
  );
}
