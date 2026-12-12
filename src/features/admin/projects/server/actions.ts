"use server";

import "server-only";
import { z } from "zod";
import { restoreFromTrash } from "@/features/admin/audit/server/restore";
import { clientIp, requireAdmin, requireCsrf } from "@/features/admin/auth";
import { projectFromForm } from "../form";
import { ProjectInputSchema, type ProjectFormState } from "../schema";
import { listProjects } from "./queries";
import {
  createProject,
  deleteProject,
  duplicateProject,
  reorderProjects,
  setFeatured,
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

  const id = String(form.get("projectId") ?? "");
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
  // The form loads this page itself (see ProjectForm).
  return { n, values, saved: `/admin/projects/${result.id}?saved=1` };
}

/** The list's row buttons: each returns the updated list, or false. */
async function rowAction(
  name: string,
  form: FormData,
  fn: (actor: Actor, id: string) => Promise<boolean>,
) {
  const actor = await guard(form);
  const id = String(form.get("id") ?? "");
  if (!Uuid.safeParse(id).success) return false;
  try {
    return (await fn(actor, id)) && (await listProjects());
  } catch (e) {
    logFailure(name, e);
    return false;
  }
}

export const duplicateProjectAction = async (form: FormData) =>
  rowAction("duplicate", form, async (actor, id) => (await duplicateProject(actor, id)).ok);

export const deleteProjectAction = async (form: FormData) =>
  rowAction("delete", form, deleteProject);

/** Undo for delete. */
export const restoreProjectAction = async (form: FormData) =>
  rowAction(
    "restore",
    form,
    async (actor, id) => (await restoreFromTrash(actor, "project", id)).ok,
  );

export const featureProjectAction = async (form: FormData) =>
  rowAction("feature", form, (actor, id) => setFeatured(actor, id, form.get("featured") === "1"));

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
