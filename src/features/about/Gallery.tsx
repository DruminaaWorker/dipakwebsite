"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { pad2 } from "@/lib/utils";

type Item = { caption: string; aspect: string; src: string | null };

/** Masonry of photo slots; "Expand" opens a native modal dialog (Escape and focus handled by the browser). */
export default function Gallery({ items }: { items: Item[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const cur = open === null ? null : items[open];

  const show = (i: number) => {
    setOpen(i);
    dialog.current?.showModal();
  };

  return (
    <>
      {/* Phones: a swipeable row that runs to the screen edges. */}
      <div className="gap-3 max-md:-mx-5 max-md:flex max-md:snap-x max-md:snap-mandatory max-md:scroll-px-5 max-md:[scrollbar-width:none] max-md:items-center max-md:overflow-x-auto max-md:px-5 md:columns-2 lg:columns-3">
        {items.map((it, i) => (
          <figure
            key={it.caption}
            data-tilt
            className={`bg-ink relative break-inside-avoid overflow-hidden max-md:w-[78vw] max-md:shrink-0 max-md:snap-start md:mb-3 ${it.src ? "" : "ring-paper/15 ring-1 ring-inset"}`}
            style={{ aspectRatio: it.aspect }}
          >
            {it.src && (
              <Image
                src={it.src}
                alt={it.caption}
                fill
                sizes="(min-width: 1024px) 31vw, (min-width: 768px) 46vw, 92vw"
                className="object-cover"
              />
            )}
            <figcaption className="absolute bottom-2.5 left-2.5 flex gap-1.5">
              <span className="mono-label bg-ink text-paper px-2 py-[5px]">{it.caption}</span>
              {it.src && (
                <button
                  type="button"
                  onClick={() => show(i)}
                  data-cursor="Open"
                  aria-label={`Open ${it.caption} full screen`}
                  className="tap mono-label bg-accent text-ink cursor-pointer px-2 py-[5px]"
                >
                  Expand ↗
                </button>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label="Image preview"
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-[rgba(17,17,17,.94)]"
      >
        {cur?.src && (
          <figure className="flex w-[min(1000px,92vw)] flex-col gap-3.5">
            <div
              className="bg-ink relative max-h-[76vh] w-full overflow-hidden"
              style={{ aspectRatio: cur.aspect }}
            >
              <Image
                src={cur.src}
                alt={cur.caption}
                fill
                sizes="1000px"
                className="object-contain"
              />
            </div>
            <figcaption className="mono-label text-paper flex justify-between">
              <span>
                {cur.caption} · {pad2((open ?? 0) + 1)} / {pad2(items.length)}
              </span>
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className="tap cursor-pointer"
                autoFocus
              >
                Close ✕
              </button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
