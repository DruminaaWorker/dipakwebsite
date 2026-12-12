import "server-only";
import { clientIp, requireAdmin } from "@/features/admin/auth";
import { db } from "@/lib/db/client";
import { record } from "./service";

/** Everything you edit, as one JSON file. Auth tables, IP hashes and the PDF bytes are left out. */
export async function exportGET() {
  const s = await requireAdmin();
  const sql = db();
  const [projects, content, media, slots, messages, replies, settings, files] = await Promise.all([
    sql`select id, slug, status, featured, sort_order, data, created_at, updated_at, deleted_at from projects order by sort_order`,
    sql`select key, data, updated_at from content_sections order by key`,
    sql`select id, public_id, format, width, height, bytes, alt, focal_x, focal_y, created_at, deleted_at from media`,
    sql`select slot, media_id from media_slots order by slot`,
    sql`select id, name, email, project_type, budget, body, status, read_at, archived_at, deleted_at, created_at from messages order by created_at`,
    sql`select id, message_id, body, sent_at from message_replies order by sent_at`,
    sql`select key, value, updated_at from settings order by key`,
    sql`select key, mime, bytes, updated_at from files`,
  ]);
  await record({ actorId: s.adminId, ip: await clientIp(), action: "data.export" });
  const body = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      projects,
      content,
      media,
      slots,
      messages,
      replies,
      settings,
      files,
    },
    null,
    2,
  );
  return new Response(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="portfolio-export-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
