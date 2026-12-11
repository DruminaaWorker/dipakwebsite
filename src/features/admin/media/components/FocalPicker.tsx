"use client";

import Image from "next/image";
import { inputClass } from "@/features/admin/shared/ui";

const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

/** Click the image (or type x/y) to set the point that stays visible when a slot crops it. */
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
        className="bg-ink relative block w-full cursor-crosshair overflow-hidden"
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        <Image
          src={src}
          alt=""
          fill
          sizes="(min-width: 1280px) 30vw, 90vw"
          className="object-cover"
        />
        <span
          aria-hidden="true"
          className="border-paper bg-accent absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
          style={{ left: `${x}%`, top: `${y}%` }}
        />
      </button>
      <span className="flex gap-3">
        {(["x", "y"] as const).map((axis) => (
          <label key={axis} className="flex items-center gap-2 text-[14px]">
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
              className={`${inputClass} w-20 py-1`}
            />
          </label>
        ))}
      </span>
    </div>
  );
}
