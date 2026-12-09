"use server";

import "server-only";
import { z } from "zod";
import { clientIp, requireAdmin, requireCsrf } from "@/features/admin/auth";
import { restoreFromTrash, restoreRevision, type ActionResult, type Actor } from "./restore";

const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was changed." };

async function guard(form: FormData): Promise<Actor> {
  const s = await requireAdmin();
  await requireCsrf(s, form);
  return { adminId: s.adminId, ip: await clientIp() };
}

async function attempt(action: string, fn: () => Promise<ActionResult>): Promise<ActionResult> {
  try {
    return await fn();
  } catch (e) {
    console.error("restore failed", { action, error: e instanceof Error ? e.name : "unknown" });
    return FAILED;
  }
}

const RevisionInput = z.object({ id: z.string().regex(/^\d{1,18}$/), which: z.enum(["before", "after"]) });
const TrashInput = z.object({ id: z.uuid(), kind: z.enum(["project", "media", "message"]) });

export async function restoreRevisionAction(form: FormData): Promise<ActionResult> {
  const actor = await guard(form);
  const p = RevisionInput.safeParse({ id: form.get("id"), which: form.get("which") });
  if (!p.success) return FAILED;
  return attempt("revision", () => restoreRevision(actor, p.data.id, p.data.which));
}

export async function restoreTrashAction(form: FormData): Promise<ActionResult> {
  const actor = await guard(form);
  const p = TrashInput.safeParse({ id: form.get("id"), kind: form.get("kind") });
  if (!p.success) return FAILED;
  return attempt("trash", () => restoreFromTrash(actor, p.data.kind, p.data.id));
}
