import "server-only";
import { revalidateTag } from "next/cache";
import type postgres from "postgres";
import { record } from "@/features/admin/audit";
import { db } from "@/lib/db/client";
import { firstIssue, isPdf, type ActionResult } from "../schema";
import { SECTIONS, type SectionKey } from "../sections";

export type Actor = { adminId: string; ip: string };

/** Validates with the section's schema, saves, audits (full before/after, used for revisions) and refreshes the site. */
export async function saveSection(
  actor: Actor,
  key: SectionKey,
  raw: unknown,
): Promise<ActionResult> {
  const parsed = SECTIONS[key].schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error.issues) };
  const data = parsed.data as postgres.JSONValue;
  await db().begin(async (tx) => {
    const [before] = await tx<{ data: postgres.JSONValue }[]>`
      select data from content_sections where key = ${key} for update`;
    await tx`
      insert into content_sections (key, data) values (${key}, ${tx.json(data)})
      on conflict (key) do update set data = excluded.data`;
    await record(
      {
        actorId: actor.adminId,
        ip: actor.ip,
        action: "content.save",
        entity: "content",
        entityId: key,
        before: before?.data ?? (SECTIONS[key].fallback as postgres.JSONValue),
        after: data,
      },
      tx,
    );
  });
  revalidateTag(`content:${key}`);
  return { ok: true };
}

export async function saveResumePdf(actor: Actor, bytes: Buffer): Promise<ActionResult> {
  if (!isPdf(bytes)) return { ok: false, error: "Upload a PDF file of 4 MB or less." };
  await db().begin(async (tx) => {
    await tx`
      insert into files (key, mime, content, bytes) values ('resume', 'application/pdf', ${bytes}, ${bytes.length})
      on conflict (key) do update set content = excluded.content, bytes = excluded.bytes`;
    await record(
      {
        actorId: actor.adminId,
        ip: actor.ip,
        action: "resume.upload",
        entity: "file",
        entityId: "resume",
        after: { bytes: bytes.length },
      },
      tx,
    );
  });
  revalidateTag("files:resume");
  return { ok: true };
}

export async function deleteResumePdf(actor: Actor): Promise<ActionResult> {
  await db().begin(async (tx) => {
    await tx`delete from files where key = 'resume'`;
    await record(
      {
        actorId: actor.adminId,
        ip: actor.ip,
        action: "resume.delete",
        entity: "file",
        entityId: "resume",
      },
      tx,
    );
  });
  revalidateTag("files:resume");
  return { ok: true };
}
