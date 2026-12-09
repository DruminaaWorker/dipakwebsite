import "server-only";
import { revalidateTag } from "next/cache";
import type postgres from "postgres";
import { saveSection } from "@/features/admin/content/server/service";
import { isSectionKey } from "@/features/admin/content/sections";
import { ProjectInputSchema } from "@/features/admin/projects/schema";
import { destroy } from "@/lib/cloudinary";
import { db } from "@/lib/db/client";
import { TRASH_DAYS } from "./queries";
import { record } from "./service";

export type Actor = { adminId: string; ip: string };
export type ActionResult = { ok: true } | { ok: false; error: string };

const GONE: ActionResult = { ok: false, error: "That item is no longer there." };
const cutoff = () => new Date(Date.now() - TRASH_DAYS * 86_400_000);

type Snapshot = { slug: string; status: string; featured: boolean; data: Record<string, unknown> };
const isSnapshot = (v: unknown): v is Snapshot =>
  !!v && typeof v === "object" && "slug" in v && "data" in v && "status" in v && "featured" in v;

/** Re-applies a saved version (the state after, or before, that change) through the normal validation. */
export async function restoreRevision(actor: Actor, auditId: string, which: "before" | "after"): Promise<ActionResult> {
  const [e] = await db()<{ entity: string; entity_id: string; before: unknown; after: unknown }[]>`
    select entity, entity_id, before, after from audit_log where id = ${auditId}`;
  if (!e) return GONE;
  const version = which === "before" ? e.before : e.after;
  if (e.entity === "content" && isSectionKey(e.entity_id) && version !== null)
    return saveSection(actor, e.entity_id, version);
  if (e.entity !== "project" || !isSnapshot(version)) return { ok: false, error: "There is no saved version to restore here." };

  const parsed = ProjectInputSchema.safeParse({
    ...version.data,
    slug: version.slug,
    featured: version.featured,
    publish: version.status,
  });
  if (!parsed.success) return { ok: false, error: "That version doesn't pass today's checks, so it can't be restored." };
  const { slug, featured, publish, ...data } = parsed.data;
  try {
    const ok = await db().begin(async (tx) => {
      const [row] = await tx<{ id: string }[]>`
        update projects set slug = ${slug}, status = ${publish}, featured = ${featured},
               data = ${tx.json(data as postgres.JSONValue)}
        where id = ${e.entity_id} and deleted_at is null returning id`;
      if (!row) return false;
      await record(
        {
          actorId: actor.adminId,
          ip: actor.ip,
          action: "project.restore",
          entity: "project",
          entityId: e.entity_id,
          before: { fromAuditId: auditId, which },
          after: { slug, status: publish, featured, data } as postgres.JSONValue,
        },
        tx,
      );
      return true;
    });
    if (!ok) return { ok: false, error: "The project is deleted. Restore it from the trash first." };
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "23505")
      return { ok: false, error: "Another project uses that version's slug now." };
    throw err;
  }
  revalidateTag("projects");
  return { ok: true };
}

const TABLE = { project: "projects", media: "media", message: "messages" } as const;
export type TrashKind = keyof typeof TABLE;

export async function restoreFromTrash(actor: Actor, kind: TrashKind, id: string): Promise<ActionResult> {
  const ok = await db().begin(async (tx) => {
    const [row] = await tx`
      update ${tx(TABLE[kind])} set deleted_at = null
      where id = ${id} and deleted_at is not null returning id`;
    if (!row) return false;
    await record(
      { actorId: actor.adminId, ip: actor.ip, action: `${kind}.restore_trash`, entity: kind, entityId: id },
      tx,
    );
    return true;
  });
  if (!ok) return GONE;
  if (kind === "project") revalidateTag("projects");
  if (kind === "media") revalidateTag("media");
  return { ok: true };
}

/** Removes trash older than TRASH_DAYS for good. Runs when the trash is viewed. */
export async function purgeTrash() {
  const sql = db();
  const before = cutoff();
  const gone = await sql<{ id: string }[]>`
    delete from projects where deleted_at < ${before} returning id`;
  for (const p of gone) await sql`delete from media_slots where slot like ${`project:${p.id}:%`}`;
  await sql`delete from messages where deleted_at < ${before}`;
  const media = await sql<{ id: string; public_id: string }[]>`
    select id, public_id from media where deleted_at < ${before}`;
  for (const m of media) {
    // The file goes first; if Cloudinary fails, the row stays and the next purge retries.
    const removed = await destroy(m.public_id).then(
      () => true,
      () => false,
    );
    if (removed) await sql`delete from media where id = ${m.id}`;
  }
}
