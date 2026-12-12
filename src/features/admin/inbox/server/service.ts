import "server-only";
import { createHmac } from "node:crypto";
import type postgres from "postgres";
import type { ContactInput } from "@/content/schema";
import { record } from "@/features/admin/audit";
import { db } from "@/lib/db/client";
import { sendReply } from "@/lib/email";
import {
  DEFAULT_SETTINGS,
  StoredSettingsSchema,
  TRASH_DAYS,
  daysAgo,
  type ActionResult,
  type InboxSettings,
  type Status,
} from "../schema";

export type Actor = { adminId: string; ip: string };

type Sql = postgres.Sql | postgres.TransactionSql;

const MAX_PER_HOUR = 5;
const GONE: ActionResult = { ok: false, error: "That message no longer exists." };

/** Keyed, so the stored value can't be reversed to an IP by trying all addresses. */
function senderHash(ip: string) {
  const key = process.env.ADMIN_ENCRYPTION_KEY;
  return key ? createHmac("sha256", key).update(`sender:${ip}`).digest("base64url") : null;
}

export async function getInboxSettings(sql: Sql = db()): Promise<InboxSettings> {
  const [row] = await sql<{ value: unknown }[]>`select value from settings where key = 'inbox'`;
  const parsed = StoredSettingsSchema.safeParse(row?.value);
  return parsed.success ? parsed.data : DEFAULT_SETTINGS;
}

/** Empties the trash and applies the retention setting. Runs on new messages and inbox views, so no cron. */
export async function purgeOld(retentionDays: number | null, sql: Sql = db()) {
  await sql`delete from messages where deleted_at < ${daysAgo(TRASH_DAYS)}`;
  if (retentionDays) await sql`delete from messages where created_at < ${daysAgo(retentionDays)}`;
}

/** Public contact form. Returns whether the owner wants an alert email. */
export async function saveContactMessage(
  input: ContactInput,
  ip: string,
): Promise<{ limited: true } | { limited: false; alert: boolean }> {
  const sql = db();
  const hash = senderHash(ip);
  if (hash) {
    const [{ n }] = await sql<{ n: number }[]>`
      select count(*)::int as n from messages
      where sender_hash = ${hash} and created_at > ${new Date(Date.now() - 3_600_000)}`;
    if (n >= MAX_PER_HOUR) return { limited: true };
  }
  await sql`
    insert into messages (name, email, project_type, budget, body, sender_hash)
    values (${input.name}, ${input.email}, ${input.type ?? ""}, ${input.budget ?? ""},
            ${input.message}, ${hash})`;
  const settings = await getInboxSettings(sql);
  await purgeOld(settings.retentionDays, sql).catch((e) =>
    console.error("inbox: purge failed", { error: e instanceof Error ? e.name : "unknown" }),
  );
  return { limited: false, alert: settings.alertEmail };
}

type Change = { status?: Status; read?: boolean; archived?: boolean };

/** Status, read and archived flags. Audited with the values before and after. */
export async function updateMessage(
  actor: Actor,
  id: string,
  action: string,
  change: Change,
): Promise<ActionResult> {
  return db().begin(async (tx): Promise<ActionResult> => {
    const [before] = await tx<{ status: Status; read: boolean; archived: boolean }[]>`
      select status, read_at is not null as read, archived_at is not null as archived
      from messages where id = ${id} and deleted_at is null for update`;
    if (!before) return GONE;
    const cols: Record<string, string | Date | null> = {};
    if (change.status) cols.status = change.status;
    if (change.read !== undefined) cols.read_at = change.read ? new Date() : null;
    if (change.archived !== undefined) cols.archived_at = change.archived ? new Date() : null;
    await tx`update messages set ${tx(cols)} where id = ${id}`;
    await record(
      {
        actorId: actor.adminId,
        ip: actor.ip,
        action,
        entity: "message",
        entityId: id,
        before,
        after: change,
      },
      tx,
    );
    return { ok: true };
  });
}

/** Opening a message marks it read the first time only, so re-opening doesn't fill the audit log. */
export async function markReadOnOpen(actor: Actor, id: string) {
  await db().begin(async (tx) => {
    const [row] = await tx`
      update messages set read_at = now()
      where id = ${id} and read_at is null and deleted_at is null returning id`;
    if (row)
      await record(
        {
          actorId: actor.adminId,
          ip: actor.ip,
          action: "message.read",
          entity: "message",
          entityId: id,
        },
        tx,
      );
  });
}

/** Moves to the trash; purgeOld removes it for good after TRASH_DAYS. */
export async function deleteMessage(actor: Actor, id: string): Promise<ActionResult> {
  return db().begin(async (tx): Promise<ActionResult> => {
    const [row] = await tx`
      update messages set deleted_at = now() where id = ${id} and deleted_at is null returning id`;
    if (!row) return GONE;
    await record(
      {
        actorId: actor.adminId,
        ip: actor.ip,
        action: "message.delete",
        entity: "message",
        entityId: id,
      },
      tx,
    );
    return { ok: true };
  });
}

/** Sends first: a reply is only recorded once the mail server has accepted it. */
export async function replyToMessage(
  actor: Actor,
  id: string,
  body: string,
): Promise<ActionResult> {
  const sql = db();
  const [m] = await sql<{ email: string; body: string; created_at: Date }[]>`
    select email, body, created_at from messages where id = ${id} and deleted_at is null`;
  if (!m) return GONE;
  try {
    await sendReply({ to: m.email, body, original: m.body, sentAt: m.created_at });
  } catch (e) {
    console.error("inbox: reply not sent", { error: e instanceof Error ? e.name : "unknown" });
    return {
      ok: false,
      error: "The email couldn't be sent. Check the SMTP settings and try again.",
    };
  }
  await sql.begin(async (tx) => {
    const [r] = await tx<{ id: string }[]>`
      insert into message_replies (message_id, body) values (${id}, ${body}) returning id`;
    // Client is a stronger status than Replied, so a reply keeps it.
    await tx`
      update messages
      set status = case when status = 'client' then 'client' else 'replied' end,
          read_at = coalesce(read_at, now())
      where id = ${id}`;
    await record(
      {
        actorId: actor.adminId,
        ip: actor.ip,
        action: "message.reply",
        entity: "message",
        entityId: id,
        after: { replyId: r.id },
      },
      tx,
    );
  });
  return { ok: true };
}

export async function saveInboxSettings(actor: Actor, next: InboxSettings): Promise<ActionResult> {
  await db().begin(async (tx) => {
    const before = await getInboxSettings(tx);
    await tx`
      insert into settings (key, value) values ('inbox', ${tx.json(next)})
      on conflict (key) do update set value = excluded.value`;
    await record(
      {
        actorId: actor.adminId,
        ip: actor.ip,
        action: "settings.inbox",
        entity: "settings",
        entityId: "inbox",
        before,
        after: next,
      },
      tx,
    );
    await purgeOld(next.retentionDays, tx);
  });
  return { ok: true };
}
