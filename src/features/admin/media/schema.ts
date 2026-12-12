import { z } from "zod";
import type { SlotImage } from "@/components/ui/ImageSlot";
import type { ProjectImageName } from "./slots";

export const AltSchema = z.string().trim().max(300);
const focal = z.coerce.number().int().min(0).max(100);
export const MediaUpdateSchema = z.object({ alt: AltSchema, focalX: focal, focalY: focal });

export const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/** Why a file can't be uploaded, or null. Checked before any upload starts. */
export function rejectReason(file: { type: string; size: number }) {
  if (!ACCEPT.includes(file.type)) return "Not a JPG, PNG, WebP or AVIF image.";
  if (file.size > MAX_UPLOAD_BYTES)
    return `${(file.size / 1024 / 1024).toFixed(1)} MB is over the 10 MB limit.`;
  return null;
}

export type MediaItem = {
  id: string;
  src: string;
  /** The uploaded file's name; empty for older images. */
  name: string;
  alt: string;
  bytes: number;
  createdAt: Date;
  width: number;
  height: number;
  focalX: number;
  focalY: number;
  /** Slots it fills, and a readable label for each (same order). */
  slots: string[];
  usedIn: string[];
};

/** What the Images screen and the pickers reload after a change. */
export type MediaState = { items: MediaItem[]; assigned: Record<string, string> };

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
