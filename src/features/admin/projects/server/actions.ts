"use server";

import "server-only";
import { redirect } from "next/navigation";
import { z } from "zod";
import { clientIp, requireAdmin, requireCsrf } from "@/features/admin/auth";
import { projectFromForm } from "../form";
import { ProjectInputSchema, type ProjectFormState } from "../schema";
import {
  createProject,
  deleteProject,
  duplicateProject,
  reorderProjects,
  updateProject,
  type Actor,
} from "./service";

const FAILED = "Something went wrong. Nothing was saved.";
const Uuid = z.uuid();

async function guard(form: FormData): Promise<Actor> {
  const s = await requireAdmin();
  await requireCsrf(s, form);
  return { adminId: s.adminId, ip: await clientIp() };
}

function logFailure(action: string, e: unknown) {
  console.error("projects action failed", {
    action,
    error: e instanceof Error ? e.name : "unknown",
  });
}

export async function saveProjectAction(
  prev: ProjectFormState,
  form: FormData,
): Promise<ProjectFormState> {
  const actor = await guard(form);
  const n = prev.n + 1;
  const values = projectFromForm(form);
  const parsed = ProjectInputSchema.safeParse(values);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return { n, values, fields, error: "Fix the highlighted fields." };
  }

  const id = String(form.get("id") ?? "");
  if (id && !Uuid.safeParse(id).success) return { n, values, error: FAILED };
  let result;
  try {
    result = id
      ? await updateProject(actor, id, String(form.get("updatedAt") ?? ""), parsed.data)
      : await createProject(actor, parsed.data);
  } catch (e) {
    logFailure("save", e);
    return { n, values, error: FAILED };
  }
  if (!result.ok)
    return {
      n,
      values,
      error: result.error,
      fields: result.field ? { [result.field]: result.error } : undefined,
    };
  redirect(`/admin/projects/${result.id}?saved=1`);
}

// Row buttons are plain forms, so the outcome comes back as a query flag on the list page.
const LIST_ERROR = "/admin/projects?error=1";

function rowId(form: FormData) {
  const id = String(form.get("id") ?? "");
  if (!Uuid.safeParse(id).success) redirect(LIST_ERROR);
  return id;
}

export async function duplicateProjectAction(form: FormData) {
  const actor = await guard(form);
  const id = rowId(form);
  let target = LIST_ERROR;
  try {
    const r = await duplicateProject(actor, id);
    if (r.ok) target = `/admin/projects/${r.id}?saved=1`;
  } catch (e) {
    logFailure("duplicate", e);
  }
  redirect(target);
}

export async function deleteProjectAction(form: FormData) {
  const actor = await guard(form);
  const id = rowId(form);
  let target = LIST_ERROR;
  try {
    if (await deleteProject(actor, id)) target = "/admin/projects?deleted=1";
  } catch (e) {
    logFailure("delete", e);
  }
  redirect(target);
}

/** Called from the list after a drag or ↑/↓; returns whether the new order was saved. */
export async function reorderProjectsAction(form: FormData): Promise<boolean> {
  const actor = await guard(form);
  const ids = form.getAll("id").map(String);
  if (!ids.every((i) => Uuid.safeParse(i).success)) return false;
  try {
    return await reorderProjects(actor, ids);
  } catch (e) {
    logFailure("reorder", e);
    return false;
  }
}
