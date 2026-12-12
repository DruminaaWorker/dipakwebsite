"use server";

import "server-only";
import { clientIp, requireAdmin, requireCsrf } from "@/features/admin/auth";
import type { ActionResult } from "../schema";
import { isSectionKey } from "../sections";
import { deleteResumePdf, saveSection, type Actor } from "./service";

const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };

async function guard(form: FormData): Promise<Actor> {
  const s = await requireAdmin();
  await requireCsrf(s, form);
  return { adminId: s.adminId, ip: await clientIp() };
}

async function attempt(action: string, fn: () => Promise<ActionResult>): Promise<ActionResult> {
  try {
    return await fn();
  } catch (e) {
    console.error("content action failed", {
      action,
      error: e instanceof Error ? e.name : "unknown",
    });
    return FAILED;
  }
}

export async function saveSectionAction(form: FormData): Promise<ActionResult> {
  const actor = await guard(form);
  const key = String(form.get("key") ?? "");
  if (!isSectionKey(key)) return FAILED;
  let data: unknown;
  try {
    data = JSON.parse(String(form.get("data") ?? ""));
  } catch {
    return FAILED;
  }
  return attempt("save", () => saveSection(actor, key, data));
}

export async function deleteResumeAction(form: FormData): Promise<ActionResult> {
  const actor = await guard(form);
  return attempt("resume.delete", () => deleteResumePdf(actor));
}
