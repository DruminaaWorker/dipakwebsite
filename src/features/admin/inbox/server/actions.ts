"use server";

import "server-only";
import { z } from "zod";
import { clientIp, requireAdmin, requireCsrf } from "@/features/admin/auth";
import { ReplySchema, STATUSES, SettingsFormSchema, type ActionResult } from "../schema";
import {
  deleteMessage,
  replyToMessage,
  saveInboxSettings,
  updateMessage,
  type Actor,
} from "./service";

const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };
const Uuid = z.uuid();

async function guard(form: FormData): Promise<Actor> {
  const s = await requireAdmin();
  await requireCsrf(s, form);
  return { adminId: s.adminId, ip: await clientIp() };
}

async function attempt(action: string, fn: () => Promise<ActionResult>): Promise<ActionResult> {
  try {
    return await fn();
  } catch (e) {
    console.error("inbox action failed", {
      action,
      error: e instanceof Error ? e.name : "unknown",
    });
    return FAILED;
  }
}

const field = (form: FormData, name: string) => String(form.get(name) ?? "");

/** One action for the flag buttons: field = status | read | archived. */
export async function updateMessageAction(form: FormData): Promise<ActionResult> {
  const actor = await guard(form);
  const id = field(form, "id");
  if (!Uuid.safeParse(id).success) return FAILED;
  const value = field(form, "value");
  switch (field(form, "field")) {
    case "status": {
      const status = z.enum(STATUSES).safeParse(value);
      if (!status.success) return FAILED;
      return attempt("status", () =>
        updateMessage(actor, id, "message.status", { status: status.data }),
      );
    }
    case "read":
      return attempt("read", () =>
        updateMessage(actor, id, value === "1" ? "message.read" : "message.unread", {
          read: value === "1",
        }),
      );
    case "archived":
      return attempt("archive", () =>
        updateMessage(actor, id, value === "1" ? "message.archive" : "message.unarchive", {
          archived: value === "1",
        }),
      );
    default:
      return FAILED;
  }
}

export async function deleteMessageAction(form: FormData): Promise<ActionResult> {
  const actor = await guard(form);
  const id = field(form, "id");
  if (!Uuid.safeParse(id).success) return FAILED;
  return attempt("delete", () => deleteMessage(actor, id));
}

export async function replyAction(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const actor = await guard(form);
  const id = field(form, "id");
  const parsed = ReplySchema.safeParse({ body: form.get("body") });
  if (!Uuid.safeParse(id).success) return FAILED;
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  return attempt("reply", () => replyToMessage(actor, id, parsed.data.body));
}

export async function saveInboxSettingsAction(
  _: ActionResult | null,
  form: FormData,
): Promise<ActionResult> {
  const actor = await guard(form);
  const parsed = SettingsFormSchema.safeParse({
    retentionDays: form.get("retentionDays") ?? "",
    alertEmail: form.get("alertEmail"),
  });
  if (!parsed.success) return { ok: false, error: "Pick one of the listed retention periods." };
  return attempt("settings", () => saveInboxSettings(actor, parsed.data));
}
