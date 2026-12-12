import "server-only";
import { revalidateTag } from "next/cache";
import { destroy } from "@/lib/cloudinary";
import { db } from "@/lib/db/client";
import { TRASH_DAYS } from "./queries";
import { record } from "./service";

export type Actor = { adminId: string; ip: string };
export type ActionResult = { ok: true } | { ok: false; error: string };

const GONE: ActionResult = { ok: false, error: "That item is no longer there." };
const cutoff = () => new Date(Date.now() - TRASH_DAYS * 86_400_000);

const TABLE = { project: "projects", media: "media", message: "messages" } as const;
export type TrashKind = keyof typeof TABLE;

export async function restoreFromTrash(
  actor: Actor,
  kind: TrashKind,
  id: string,
): Promise<ActionResult> {
  const ok = await db().begin(async (tx) => {
    const [row] = await tx`
      update ${tx(TABLE[kind])} set deleted_at = null
      where id = ${id} and deleted_at is not null returning id`;
    if (!row) return false;
    await record(
      {
        actorId: actor.adminId,
        ip: actor.ip,
        action: `${kind}.restore_trash`,
        entity: kind,
        entityId: id,
      },
      tx,
    );
    return true;
  });
  if (!ok) return GONE;
  if (kind === "project") revalidateTag("projects");
  if (kind === "media") revalidateTag("media");
  return { ok: true };
}

type Sql = ReturnType<typeof db>;

/** Removes one trashed item for good. False if it's gone already or can't go yet. */
async function remove(sql: Sql, kind: TrashKind, id: string): Promise<boolean> {
  if (kind === "project") {
    const [p] =
      await sql`delete from projects where id = ${id} and deleted_at is not null returning id`;
    if (p) await sql`delete from media_slots where slot like ${`project:${id}:%`}`;
    return !!p;
  }
  if (kind === "message") {
    const [m] =
      await sql`delete from messages where id = ${id} and deleted_at is not null returning id`;
    return !!m;
  }
  const [m] = await sql<{ public_id: string }[]>`
    select public_id from media where id = ${id} and deleted_at is not null`;
  if (!m) return false;
  // Still placed on a project that is itself in the Trash: that project keeps it until it goes.
  const [used] = await sql`select 1 from media_slots where media_id = ${id} limit 1`;
  if (used) return false;
  // The file goes first; if Cloudinary fails, the row stays and a later purge retries.
  if (
    !(await destroy(m.public_id).then(
      () => true,
      () => false,
    ))
  )
    return false;
  await sql`delete from media where id = ${id}`;
  return true;
}

async function trashed(sql: Sql, before?: Date) {
  const old = before ? sql`and deleted_at < ${before}` : sql``;
  // Projects first: removing one frees the images placed on it.
  return sql<{ kind: TrashKind; id: string }[]>`
    select 'project' as kind, id from projects where deleted_at is not null ${old}
    union all select 'message', id from messages where deleted_at is not null ${old}
    union all select 'media', id from media where deleted_at is not null ${old}`;
}

/** Removes trash older than TRASH_DAYS for good. Runs when the trash is viewed. */
export async function purgeTrash() {
  const sql = db();
  for (const it of await trashed(sql, cutoff())) await remove(sql, it.kind, it.id);
}

export async function deleteForever(
  actor: Actor,
  kind: TrashKind,
  id: string,
): Promise<ActionResult> {
  const sql = db();
  if (!(await remove(sql, kind, id)))
    return kind === "media"
      ? {
          ok: false,
          error:
            "The image couldn’t be deleted. If a project in the Trash uses it, delete that first; otherwise try again.",
        }
      : GONE;
  await record({
    actorId: actor.adminId,
    ip: actor.ip,
    action: "trash.delete",
    entity: kind,
    entityId: id,
  });
  return { ok: true };
}

/** Everything in the Trash, for good. Returns the ids of items that couldn't go. */
export async function emptyTrash(actor: Actor): Promise<ActionResult & { kept?: string[] }> {
  const sql = db();
  const kept: string[] = [];
  for (const it of await trashed(sql)) if (!(await remove(sql, it.kind, it.id))) kept.push(it.id);
  await record({
    actorId: actor.adminId,
    ip: actor.ip,
    action: "trash.empty",
    after: { kept: kept.length },
  });
  return { ok: true, kept };
}
