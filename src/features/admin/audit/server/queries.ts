import "server-only";
import { deliveryUrl } from "@/lib/cloudinary";
import { db } from "@/lib/db/client";

export const AUDIT_PAGE = 50;
/** Trash keeps deleted items this long, then they are purged for good. */
export const TRASH_DAYS = 30;

export type AuditRow = {
  id: string;
  action: string;
  entity: string | null;
  entityId: string | null;
  ip: string | null;
  createdAt: Date;
  /** Project name, when the entry holds a project snapshot. */
  name: string | null;
};

type Raw = Omit<AuditRow, "entityId" | "createdAt"> & { entity_id: string | null; created_at: Date };
const toRow = (r: Raw): AuditRow => ({
  id: r.id,
  action: r.action,
  entity: r.entity,
  entityId: r.entity_id,
  ip: r.ip,
  createdAt: r.created_at,
  name: r.name,
});

export async function listAudit(page: number, limit = AUDIT_PAGE) {
  const rows = await db()<(Raw & { total: number })[]>`
    select id::text, action, entity, entity_id, host(ip) as ip, created_at,
           coalesce(after->'data'->>'name', before->'data'->>'name') as name,
           count(*) over ()::int as total
    from audit_log order by created_at desc, id desc
    limit ${limit} offset ${(page - 1) * limit}`;
  return { rows: rows.map(toRow), total: rows[0]?.total ?? 0 };
}

const VERSIONED = ["project.create", "project.update", "project.duplicate", "project.restore", "content.save"];

/** Saved versions of one project or content section, newest first. */
export async function listRevisions(entity: "project" | "content", entityId: string) {
  return db()<{ id: string; action: string; createdAt: Date; hasBefore: boolean }[]>`
    select id::text, action, created_at as "createdAt", before is not null as "hasBefore"
    from audit_log
    where entity = ${entity} and entity_id = ${entityId} and action = any(${VERSIONED})
    order by created_at desc, id desc limit 20`;
}

export type TrashItem = { kind: "project" | "media" | "message"; id: string; label: string; deletedAt: Date; src?: string };

export async function listTrash(): Promise<TrashItem[]> {
  const sql = db();
  const [projects, media, messages] = await Promise.all([
    sql<{ id: string; label: string; deleted_at: Date }[]>`
      select id, data->>'name' as label, deleted_at from projects where deleted_at is not null`,
    sql<{ id: string; public_id: string; alt: string; deleted_at: Date }[]>`
      select id, public_id, alt, deleted_at from media where deleted_at is not null`,
    sql<{ id: string; label: string; deleted_at: Date }[]>`
      select id, name || ' · ' || email as label, deleted_at from messages where deleted_at is not null`,
  ]);
  return [
    ...projects.map((r) => ({ kind: "project" as const, id: r.id, label: r.label, deletedAt: r.deleted_at })),
    ...media.map((r) => ({
      kind: "media" as const,
      id: r.id,
      label: r.alt || "Image without alt text",
      src: deliveryUrl(r.public_id),
      deletedAt: r.deleted_at,
    })),
    ...messages.map((r) => ({ kind: "message" as const, id: r.id, label: r.label, deletedAt: r.deleted_at })),
  ].sort((a, b) => b.deletedAt.getTime() - a.deletedAt.getTime());
}

export async function dashboardStats() {
  const [s] = await db()<
    { published: number; drafts: number; unread: number; messages: number; media: number; trash: number }[]
  >`
    select
      (select count(*) from projects where deleted_at is null and status = 'published')::int as published,
      (select count(*) from projects where deleted_at is null and status = 'draft')::int as drafts,
      (select count(*) from messages where deleted_at is null and read_at is null)::int as unread,
      (select count(*) from messages where deleted_at is null)::int as messages,
      (select count(*) from media where deleted_at is null)::int as media,
      ((select count(*) from projects where deleted_at is not null)
       + (select count(*) from media where deleted_at is not null)
       + (select count(*) from messages where deleted_at is not null))::int as trash`;
  return s;
}
