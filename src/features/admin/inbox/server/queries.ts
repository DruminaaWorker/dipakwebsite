import "server-only";
import { db } from "@/lib/db/client";
import { PAGE_SIZE, likePattern, type Filters, type Message, type MessageSummary, type Status } from "../schema";

type Row = {
  id: string;
  name: string;
  email: string;
  status: Status;
  preview: string;
  read: boolean;
  created_at: Date;
  total: number;
};

export async function listMessages(f: Filters): Promise<{ rows: MessageSummary[]; total: number }> {
  const sql = db();
  const rows = await sql<Row[]>`
    select id, name, email, status, left(body, 160) as preview, read_at is not null as read,
           created_at, count(*) over ()::int as total
    from messages
    where deleted_at is null
      and ${f.archived ? sql`archived_at is not null` : sql`archived_at is null`}
      ${f.status ? sql`and status = ${f.status}` : sql``}
      ${f.unread ? sql`and read_at is null` : sql``}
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
        project_type: string;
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
