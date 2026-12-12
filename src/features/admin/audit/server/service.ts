import "server-only";
import type postgres from "postgres";
import { db } from "@/lib/db/client";

export type AuditEntry = {
  actorId: string | null;
  action: string;
  ip: string;
  entity?: string;
  entityId?: string;
  before?: postgres.JSONValue;
  after?: postgres.JSONValue;
  userAgent?: string | null;
};

/** Pass the caller's transaction so the entry commits or rolls back with the change it describes. */
export async function record(e: AuditEntry, sql: postgres.Sql | postgres.TransactionSql = db()) {
  await sql`
    insert into audit_log (actor_id, action, entity, entity_id, before, after, ip, user_agent)
    values (${e.actorId}, ${e.action}, ${e.entity ?? null}, ${e.entityId ?? null},
            ${e.before === undefined ? null : sql.json(e.before)},
            ${e.after === undefined ? null : sql.json(e.after)}, ${e.ip}, ${e.userAgent ?? null})`;
}
