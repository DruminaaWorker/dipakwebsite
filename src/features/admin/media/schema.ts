import { z } from "zod";
import type { SlotImage } from "@/components/ui/ImageSlot";
import type { ProjectImageName } from "./slots";

export const AltSchema = z.string().trim().max(300);
const focal = z.coerce.number().int().min(0).max(100);
export const MediaUpdateSchema = z.object({ alt: AltSchema, focalX: focal, focalY: focal });

export const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export type MediaItem = {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  focalX: number;
  focalY: number;
  usedIn: string[];
};

export type MediaOption = Pick<MediaItem, "id" | "src" | "alt">;

export type SiteImages = {
  slots: Record<string, SlotImage>;
  projects: Record<string, Partial<Record<ProjectImageName, SlotImage>>>;
};

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };
export type SignedUpload = { url: string; fields: Record<string, string> } | { error: string };

/** FormData with the CSRF token, for actions called from client code. */
export function withCsrf(csrf: string, fields: Record<string, string> = {}) {
  const f = new FormData();
  f.set("csrf", csrf);
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
}
