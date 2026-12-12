import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

/** An assigned image: delivery URL, alt text and CSS object-position from its focal point. */
export type SlotImage = { src: string; alt: string; position: string };

/**
 * Image frame with the clip reveal. Renders an empty, decorative dark box until the
 * owner adds the real file (src stays null); never a stock or placeholder image.
 */
export default function ImageSlot({
  src,
  alt,
  aspect,
  sizes = "100vw",
  className = "",
  style,
  innerClassName = "absolute inset-0",
  parallax,
  priority = false,
  position,
  children,
}: {
  /** CSS object-position, e.g. "30% 60%" (the image's focal point). */
  position?: string;
  /** Scroll parallax travel in %, paired with an oversized innerClassName. */
  parallax?: number;
  src: string | null;
  alt: string;
  aspect?: string;
  sizes?: string;
  className?: string;
  style?: CSSProperties;
  /** Box the image sits in; widen it (e.g. "absolute inset-x-0 -inset-y-[10%]") for parallax. */
  innerClassName?: string;
  priority?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      data-img
      aria-hidden={src ? undefined : true}
      // The hairline keeps an empty frame visible on dark sections.
      className={`bg-ink relative overflow-hidden ${src ? "" : "ring-paper/15 ring-1 ring-inset"} ${className}`}
      style={{ aspectRatio: aspect, ...style }}
    >
      <div className="absolute inset-0">
        <div className={innerClassName} data-par={parallax}>
          {src && (
            <Image
              src={src}
              alt={alt}
              fill
              sizes={sizes}
              priority={priority}
              className="object-cover"
              style={position ? { objectPosition: position } : undefined}
            />
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
