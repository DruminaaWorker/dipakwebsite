import { existsSync } from "node:fs";
import path from "node:path";

const EXTS = ["webp", "jpg", "jpeg", "png", "avif"];

/**
 * Public path of an owner-supplied image, or null while it hasn't been added.
 * `base` is relative to /public without extension, e.g. "images/projects/loan-crm/hero".
 * Server-only (reads the filesystem at build time).
 */
export function findImage(base: string): string | null {
  for (const ext of EXTS) {
    const rel = `${base}.${ext}`;
    if (existsSync(path.join(process.cwd(), "public", rel))) return `/${rel}`;
  }
  return null;
}

export const fileExists = (rel: string) => existsSync(path.join(process.cwd(), "public", rel));

export const projectImage = (slug: string, name: "hero" | "shot-1" | "shot-2") =>
  findImage(`images/projects/${slug}/${name}`);

export const portraitImage = () => findImage("images/portrait/portrait");
