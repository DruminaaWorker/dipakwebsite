"use server";

import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { clientIp, requireAdmin, requireCsrf } from "@/features/admin/auth";
import { signUpload } from "@/lib/cloudinary";
import {
  MediaUpdateSchema,
  type ActionResult,
  type MediaState,
  type SignedUpload,
} from "../schema";
import { getAssignments, listMedia } from "./queries";
import {
  assignSlot,
  createMedia,
  deleteMedia,
  replaceMedia,
  updateMedia,
  type Actor,
} from "./service";

const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };
const Uuid = z.uuid();

async function guard(form: FormData): Promise<Actor> {
  const s = await requireAdmin();
  await requireCsrf(s, form);
  return { adminId: s.adminId, ip: await clientIp() };
}

async function attempt(action: string, fn: () => Promise<ActionResult>): Promise<ActionResult> {
  try {
    return await fn();
  } catch (e) {
    console.error("media action failed", {
      action,
      error: e instanceof Error ? e.name : "unknown",
    });
    return FAILED;
  }
}

const field = (form: FormData, name: string) => String(form.get(name) ?? "");

export async function signUploadAction(form: FormData): Promise<SignedUpload> {
  await guard(form);
  try {
    return signUpload(`portfolio/${randomUUID()}`);
  } catch {
    return { error: "Image uploads aren't configured yet (Cloudinary keys missing)." };
  }
}

/** After the browser's upload: verify with Cloudinary, then record (or swap into `replaceId`). */
export async function finalizeUploadAction(form: FormData): Promise<ActionResult> {
  const actor = await guard(form);
  const publicId = field(form, "publicId");
  const replaceId = field(form, "replaceId");
  // Only ever shown as text; control characters are dropped.
  const name = field(form, "name")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, 255);
  if (replaceId && !Uuid.safeParse(replaceId).success) return FAILED;
  return attempt("finalize", () =>
    replaceId ? replaceMedia(actor, replaceId, publicId, name) : createMedia(actor, publicId, name),
  );
}

/** The library and slot assignments, reloaded after a change. */
export async function listMediaAction(form: FormData): Promise<MediaState | null> {
  await guard(form);
  try {
    const [items, assigned] = await Promise.all([listMedia(), getAssignments()]);
    return { items, assigned };
  } catch (e) {
    console.error("media action failed", {
      action: "list",
      error: e instanceof Error ? e.name : "unknown",
    });
    return null;
  }
}

export async function updateMediaAction(form: FormData): Promise<ActionResult> {
  const actor = await guard(form);
  const id = field(form, "id");
  const parsed = MediaUpdateSchema.safeParse({
    alt: form.get("alt"),
    focalX: form.get("focalX"),
    focalY: form.get("focalY"),
  });
  if (!Uuid.safeParse(id).success || !parsed.success)
    return { ok: false, error: "Alt text must be 300 characters or fewer." };
  return attempt("update", () => updateMedia(actor, id, parsed.data));
}

export async function deleteMediaAction(form: FormData): Promise<ActionResult> {
  const actor = await guard(form);
  const id = field(form, "id");
  if (!Uuid.safeParse(id).success) return FAILED;
  return attempt("delete", () => deleteMedia(actor, id));
}

/** mediaId "" empties the slot. */
export async function assignSlotAction(form: FormData): Promise<ActionResult> {
  const actor = await guard(form);
  const mediaId = field(form, "mediaId");
  if (mediaId && !Uuid.safeParse(mediaId).success) return FAILED;
  return attempt("assign", () => assignSlot(actor, field(form, "slot"), mediaId || null));
}
