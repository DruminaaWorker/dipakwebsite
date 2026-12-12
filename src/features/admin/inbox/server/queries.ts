import "server-only";
import { db } from "@/lib/db/client";
import {
  PAGE_SIZE,
  likePattern,
  type Filters,
  type Message,
  type MessageSummary,
  type Status,
  type View,
} from "../schema";

type Row = {
  id: string;
  name: string;
  email: string;
  status: Status;
  preview: string;
  read: boolean;
  created_at: Date;
  project_type: string;
  total: number;
};

type Sql = ReturnType<typeof db>;

/** Which messages a chip shows; deleted ones never. */
function inView(sql: Sql, view: View) {
  if (view === "archived") return sql`archived_at is not null`;
  if (view === "inbox") return sql`archived_at is null and status <> 'spam'`;
  return sql`archived_at is null and status = ${view}`;
}

/** The number on each chip. */
export async function countViews(): Promise<Record<View, number>> {
  const [c] = await db()<Record<View, number>[]>`
    select
      count(*) filter (where archived_at is null and status <> 'spam')::int as inbox,
      count(*) filter (where archived_at is null and status = 'new')::int as new,
      count(*) filter (where archived_at is null and status = 'replied')::int as replied,
      count(*) filter (where archived_at is null and status = 'client')::int as client,
      count(*) filter (where archived_at is null and status = 'spam')::int as spam,
      count(*) filter (where archived_at is not null)::int as archived
    from messages where deleted_at is null`;
  return c;
}

export async function listMessages(f: Filters): Promise<{ rows: MessageSummary[]; total: number }> {
  const sql = db();
  const rows = await sql<Row[]>`
    select id, name, email, status, project_type, left(body, 160) as preview, read_at is not null as read,
           created_at, count(*) over ()::int as total
    from messages
    where deleted_at is null and ${inView(sql, f.view)}
      ${
        f.q
          ? sql`and (name ilike ${likePattern(f.q)} or email ilike ${likePattern(f.q)}
                     or body ilike ${likePattern(f.q)})`
          : sql``
      }
    order by created_at desc
    limit ${PAGE_SIZE} offset ${(f.page - 1) * PAGE_SIZE}`;
  return {
    total: rows[0]?.total ?? 0,
    rows: rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      status: r.status,
      projectType: r.project_type,
      preview: r.preview,
      read: r.read,
      createdAt: r.created_at,
    })),
  };
}

export async function getMessage(id: string): Promise<Message | null> {
  const sql = db();
  const [[m], replies] = await Promise.all([
    sql<
      (Omit<Row, "total" | "preview"> & {
        budget: string;
        body: string;
        archived: boolean;
      })[]
    >`
      select id, name, email, status, read_at is not null as read, archived_at is not null as archived,
             project_type, budget, body, created_at
      from messages where id = ${id} and deleted_at is null`,
    sql<{ id: string; body: string; sent_at: Date }[]>`
      select id, body, sent_at from message_replies where message_id = ${id} order by sent_at`,
  ]);
  if (!m) return null;
  return {
    id: m.id,
    name: m.name,
    email: m.email,
    status: m.status,
    read: m.read,
    archived: m.archived,
    projectType: m.project_type,
    budget: m.budget,
    body: m.body,
    preview: "",
    createdAt: m.created_at,
    replies: replies.map((r) => ({ id: r.id, body: r.body, sentAt: r.sent_at })),
  };
}
