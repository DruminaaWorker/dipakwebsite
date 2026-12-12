import "server-only";
import { deliveryUrl } from "@/lib/cloudinary";
import { likePattern } from "@/features/admin/inbox/schema";
import { db } from "@/lib/db/client";
import { ACTIONS, actionLabel } from "../labels";
import type { ActivityView } from "../timeline";

export const AUDIT_PAGE = 50;
/** Trash keeps deleted items this long, then they are purged for good. */
export const TRASH_DAYS = 30;

export type AuditRow = {
  id: string;
  action: string;
  entity: string | null;
  entityId: string | null;
  ip: string | null;
  userAgent: string | null;
  createdAt: Date;
  /** Project name, when the entry holds a project snapshot. */
  name: string | null;
};

type Raw = Omit<AuditRow, "entityId" | "createdAt" | "userAgent"> & {
  entity_id: string | null;
  user_agent: string | null;
  created_at: Date;
};
const toRow = (r: Raw): AuditRow => ({
  id: r.id,
  action: r.action,
  entity: r.entity,
  entityId: r.entity_id,
  ip: r.ip,
  userAgent: r.user_agent,
  createdAt: r.created_at,
  name: r.name,
});

type Sql = ReturnType<typeof db>;
const NAME = `coalesce(after->'data'->>'name', before->'data'->>'name')`;

function inView(sql: Sql, view: ActivityView) {
  if (view === "failed") return sql`action like '%\_failed'`;
  if (view === "signins") return sql`action like 'auth.%' and action not like '%\_failed'`;
  if (view === "changes") return sql`action not like 'auth.%'`;
  return sql`true`;
}

/** Search: the plain-words label (as matching action names), the item name, IP or device. */
function matching(sql: Sql, q: string) {
  if (!q) return sql`true`;
  const p = likePattern(q);
  const actions = ACTIONS.filter((a) => actionLabel(a).toLowerCase().includes(q.toLowerCase()));
  const byLabel = actions.length ? sql`action = any(${actions}::text[])` : sql`false`;
  return sql`(${byLabel} or action ilike ${p} or ${sql.unsafe(NAME)} ilike ${p}
              or entity_id ilike ${p} or host(ip) ilike ${p} or user_agent ilike ${p})`;
}

export async function listAudit(
  page: number,
  limit = AUDIT_PAGE,
  { view = "all", q = "" }: { view?: ActivityView; q?: string } = {},
) {
  const sql = db();
  const rows = await sql<(Raw & { total: number })[]>`
    select id::text, action, entity, entity_id, host(ip) as ip, user_agent, created_at,
           ${sql.unsafe(NAME)} as name, count(*) over ()::int as total
    from audit_log where ${inView(sql, view)} and ${matching(sql, q)}
    order by created_at desc, id desc
    limit ${limit} offset ${(page - 1) * limit}`;
  return { rows: rows.map(toRow), total: rows[0]?.total ?? 0 };
}

/** The number on each filter chip, for the current search. */
export async function countViews(q: string): Promise<Record<ActivityView, number>> {
  const sql = db();
  const [c] = await sql<Record<ActivityView, number>[]>`
    select count(*)::int as all,
           count(*) filter (where action not like 'auth.%')::int as changes,
           count(*) filter (where action like 'auth.%' and action not like '%\_failed')::int as signins,
           count(*) filter (where action like '%\_failed')::int as failed
    from audit_log where ${matching(sql, q)}`;
  return c;
}

/** The three cards above the log. */
export async function activitySummary() {
  const sql = db();
  const [[login], [fails], [backup]] = await Promise.all([
    sql<{ at: Date; ip: string | null; ua: string | null }[]>`
      select created_at as at, host(ip) as ip, user_agent as ua from audit_log
      where action = 'auth.login' order by created_at desc limit 1`,
    sql<{ day: number; recent: number }[]>`
      select count(*)::int as day,
             count(*) filter (where created_at > now() - interval '15 minutes')::int as recent
      from audit_log where action like '%\_failed' and created_at > now() - interval '24 hours'`,
    sql<{ at: Date }[]>`
      select created_at as at from audit_log where action = 'data.export'
      order by created_at desc limit 1`,
  ]);
  return { login: login ?? null, fails, backupAt: backup?.at ?? null };
}
export type TrashItem = {
  kind: "project" | "media" | "message";
  id: string;
  label: string;
  deletedAt: Date;
  src?: string;
};

export async function listTrash(): Promise<TrashItem[]> {
  const sql = db();
  const [projects, media, messages] = await Promise.all([
    sql<{ id: string; label: string; deleted_at: Date }[]>`
      select id, data->>'name' as label, deleted_at from projects where deleted_at is not null`,
    sql<{ id: string; public_id: string; name: string; alt: string; deleted_at: Date }[]>`
      select id, public_id, name, alt, deleted_at from media where deleted_at is not null`,
    sql<{ id: string; label: string; deleted_at: Date }[]>`
      select id, name || ' · ' || email as label, deleted_at from messages where deleted_at is not null`,
  ]);
  return [
    ...projects.map((r) => ({
      kind: "project" as const,
      id: r.id,
      label: r.label,
      deletedAt: r.deleted_at,
    })),
    ...media.map((r) => ({
      kind: "media" as const,
      id: r.id,
      label: r.name || r.alt || "Untitled image",
      src: deliveryUrl(r.public_id),
      deletedAt: r.deleted_at,
    })),
    ...messages.map((r) => ({
      kind: "message" as const,
      id: r.id,
      label: r.label,
      deletedAt: r.deleted_at,
    })),
  ].sort((a, b) => b.deletedAt.getTime() - a.deletedAt.getTime());
}

export async function dashboardStats() {
  const [s] = await db()<
    {
      published: number;
      drafts: number;
      featured: number;
      fresh: number;
      inbox: number;
      media: number;
      no_alt: number;
      trash: number;
    }[]
  >`
    select
      (select count(*) from projects where deleted_at is null and status = 'published')::int as published,
      (select count(*) from projects where deleted_at is null and status = 'draft')::int as drafts,
      (select count(*) from projects where deleted_at is null and status = 'published' and featured)::int as featured,
      (select count(*) from messages where deleted_at is null and archived_at is null and status = 'new')::int as fresh,
      (select count(*) from messages where deleted_at is null and archived_at is null and status <> 'spam')::int as inbox,
      (select count(*) from media where deleted_at is null)::int as media,
      (select count(*) from media where deleted_at is null and btrim(alt) = '')::int as no_alt,
      ((select count(*) from projects where deleted_at is not null)
       + (select count(*) from media where deleted_at is not null)
       + (select count(*) from messages where deleted_at is not null))::int as trash`;
  return s;
}
