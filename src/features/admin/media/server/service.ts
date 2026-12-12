import "server-only";
import { revalidateTag } from "next/cache";
import type postgres from "postgres";
import { record } from "@/features/admin/audit";
import { PUBLIC_ID, destroy, getResource, isAllowed } from "@/lib/cloudinary";
import { db } from "@/lib/db/client";
import type { ActionResult } from "../schema";
import { SLOT, parseProjectSlot } from "../slots";

export type Actor = { adminId: string; ip: string };

const REJECTED: ActionResult = {
  ok: false,
  error: "That file isn't an accepted image (JPG, PNG, WebP or AVIF, up to 10 MB).",
};
const GONE: ActionResult = { ok: false, error: "That image no longer exists." };

function audit(
  actor: Actor,
  action: string,
  entityId: string,
  change: { before?: postgres.JSONValue; after?: postgres.JSONValue },
  tx: postgres.TransactionSql,
) {
  return record(
    { actorId: actor.adminId, ip: actor.ip, action, entity: "media", entityId, ...change },
    tx,
  );
}

/** Asks Cloudinary what was really stored; anything off-policy is deleted there and refused. */
async function verified(publicId: string) {
  if (!PUBLIC_ID.test(publicId)) return null;
  const res = await getResource(publicId);
  if (!res) return null;
  if (!isAllowed(res)) {
    await destroy(publicId);
    return null;
  }
  return res;
}

export async function createMedia(
  actor: Actor,
  publicId: string,
  name: string,
): Promise<ActionResult> {
  const res = await verified(publicId);
  if (!res) return REJECTED;
  const id = await db().begin(async (tx) => {
    const [row] = await tx<{ id: string }[]>`
      insert into media (public_id, name, format, width, height, bytes)
      values (${publicId}, ${name}, ${res.format}, ${res.width}, ${res.height}, ${res.bytes})
      on conflict (public_id) do nothing
      returning id`;
    // A retried finalize after a lost response: the row is already there.
    if (!row) {
      const [existing] = await tx<
        { id: string }[]
      >`select id from media where public_id = ${publicId}`;
      return existing.id;
    }
    await audit(actor, "media.create", row.id, { after: { publicId, name, ...res } }, tx);
    return row.id;
  });
  return { ok: true, id };
}

/** Swaps the file behind a media item, so every slot using it updates. The old file is deleted. */
export async function replaceMedia(
  actor: Actor,
  id: string,
  publicId: string,
  name: string,
): Promise<ActionResult> {
  const res = await verified(publicId);
  if (!res) return REJECTED;
  const old = await db().begin(async (tx) => {
    const [before] = await tx<{ public_id: string }[]>`
      select public_id from media where id = ${id} and deleted_at is null for update`;
    if (!before) return null;
    await tx`
      update media
      set public_id = ${publicId}, name = ${name}, format = ${res.format}, width = ${res.width},
          height = ${res.height}, bytes = ${res.bytes}
      where id = ${id}`;
    await audit(
      actor,
      "media.replace",
      id,
      { before: { publicId: before.public_id }, after: { publicId, name, ...res } },
      tx,
    );
    return before.public_id;
  });
  if (!old) {
    await destroy(publicId);
    return GONE;
  }
  revalidateTag("media");
  await destroy(old).catch((e) =>
    console.error("media: old file not deleted", {
      error: e instanceof Error ? e.name : "unknown",
    }),
  );
  return { ok: true, id };
}

export async function updateMedia(
  actor: Actor,
  id: string,
  next: { alt: string; focalX: number; focalY: number },
): Promise<ActionResult> {
  const ok = await db().begin(async (tx) => {
    const [before] = await tx<{ alt: string; focal_x: number; focal_y: number }[]>`
      select alt, focal_x, focal_y from media where id = ${id} and deleted_at is null for update`;
    if (!before) return false;
    await tx`
      update media set alt = ${next.alt}, focal_x = ${next.focalX}, focal_y = ${next.focalY}
      where id = ${id}`;
    await audit(actor, "media.update", id, { before, after: next }, tx);
    return true;
  });
  if (!ok) return GONE;
  revalidateTag("media");
  return { ok: true, id };
}

/** Soft delete, refused while the image fills any slot. The Cloudinary file is purged later (trash). */
export async function deleteMedia(actor: Actor, id: string): Promise<ActionResult> {
  return db().begin(async (tx): Promise<ActionResult> => {
    const [used] = await tx`select 1 from media_slots where media_id = ${id} limit 1`;
    if (used)
      return { ok: false, error: "This image is in use. Remove it from those places first." };
    const [row] = await tx<{ id: string }[]>`
      update media set deleted_at = now() where id = ${id} and deleted_at is null returning id`;
    if (!row) return GONE;
    await audit(actor, "media.delete", id, {}, tx);
    return { ok: true, id };
  });
}

/** Puts an image in a slot, or empties the slot when mediaId is null. */
export async function assignSlot(
  actor: Actor,
  slot: string,
  mediaId: string | null,
): Promise<ActionResult> {
  if (!SLOT.test(slot)) return { ok: false, error: "Unknown place for an image." };
  const result = await db().begin(async (tx): Promise<ActionResult> => {
    const project = parseProjectSlot(slot);
    if (project) {
      const [p] = await tx`select 1 from projects where id = ${project.projectId}`;
      if (!p) return { ok: false, error: "That project no longer exists." };
    }
    const [before] = await tx<{ media_id: string }[]>`
      select media_id from media_slots where slot = ${slot}`;
    if (mediaId === null) {
      await tx`delete from media_slots where slot = ${slot}`;
    } else {
      const [m] = await tx`select 1 from media where id = ${mediaId} and deleted_at is null`;
      if (!m) return GONE;
      await tx`
        insert into media_slots (slot, media_id) values (${slot}, ${mediaId})
        on conflict (slot) do update set media_id = excluded.media_id`;
    }
    await record(
      {
        actorId: actor.adminId,
        ip: actor.ip,
        action: "media.assign",
        entity: "slot",
        entityId: slot,
        before: { mediaId: before?.media_id ?? null },
        after: { mediaId },
      },
      tx,
    );
    return { ok: true };
  });
  if (result.ok) revalidateTag("media");
  return result;
}
