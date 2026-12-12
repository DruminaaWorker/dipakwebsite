import "server-only";
import { revalidateTag } from "next/cache";
import type postgres from "postgres";
import { record } from "@/features/admin/audit";
import { db } from "@/lib/db/client";
import { nextCopySlug } from "../form";
import type { ProjectInput } from "../schema";

export type Actor = { adminId: string; ip: string };
export type SaveResult = { ok: true; id: string } | { ok: false; error: string; field?: string };

type Stored = {
  id: string;
  slug: string;
  status: string;
  featured: boolean;
  data: postgres.JSONValue;
  updated_at: Date;
};

const SLUG_TAKEN: SaveResult = {
  ok: false,
  error: "That slug is already used by another project (including deleted ones).",
  field: "slug",
};
const isUniqueViolation = (e: unknown) =>
  !!e && typeof e === "object" && "code" in e && e.code === "23505";

function split(input: ProjectInput) {
  const { slug, featured, publish, ...data } = input;
  return { slug, featured, publish, data };
}

const snapshot = (s: Stored) => ({
  slug: s.slug,
  status: s.status,
  featured: s.featured,
  data: s.data,
});

export async function createProject(actor: Actor, input: ProjectInput): Promise<SaveResult> {
  const { slug, featured, publish, data } = split(input);
  try {
    const id = await db().begin(async (tx) => {
      const [row] = await tx<Stored[]>`
        insert into projects (slug, status, featured, sort_order, data)
        values (${slug}, ${publish}, ${featured},
                (select coalesce(max(sort_order), -1) + 1 from projects where deleted_at is null),
                ${tx.json(data)})
        returning id, slug, status, featured, data, updated_at`;
      await record(
        {
          ...actor,
          actorId: actor.adminId,
          action: "project.create",
          entity: "project",
          entityId: row.id,
          after: snapshot(row),
        },
        tx,
      );
      return row.id;
    });
    revalidateTag("projects");
    return { ok: true, id };
  } catch (e) {
    if (isUniqueViolation(e)) return SLUG_TAKEN;
    throw e;
  }
}

/** Saves only if nobody changed the project since `expectedUpdatedAt` (another tab, say). */
export async function updateProject(
  actor: Actor,
  id: string,
  expectedUpdatedAt: string,
  input: ProjectInput,
): Promise<SaveResult> {
  const { slug, featured, publish, data } = split(input);
  try {
    const result = await db().begin(async (tx): Promise<SaveResult> => {
      const [before] = await tx<Stored[]>`
        select id, slug, status, featured, data, updated_at from projects
        where id = ${id} and deleted_at is null
        for update`;
      if (!before) return { ok: false, error: "This project no longer exists." };
      if (before.updated_at.toISOString() !== expectedUpdatedAt)
        return { ok: false, error: "This project changed since you opened it. Reload the page." };
      const [after] = await tx<Stored[]>`
        update projects
        set slug = ${slug}, status = ${publish}, featured = ${featured}, data = ${tx.json(data)}
        where id = ${id}
        returning id, slug, status, featured, data, updated_at`;
      await record(
        {
          ...actor,
          actorId: actor.adminId,
          action: "project.update",
          entity: "project",
          entityId: id,
          before: snapshot(before),
          after: snapshot(after),
        },
        tx,
      );
      return { ok: true, id };
    });
    if (result.ok) revalidateTag("projects");
    return result;
  } catch (e) {
    if (isUniqueViolation(e)) return SLUG_TAKEN;
    throw e;
  }
}

/** Copies a project as an unfeatured draft at the end of the list. */
export async function duplicateProject(actor: Actor, id: string): Promise<SaveResult> {
  const result = await db().begin(async (tx): Promise<SaveResult> => {
    const [src] = await tx<Stored[]>`
      select id, slug, status, featured, data, updated_at from projects
      where id = ${id} and deleted_at is null`;
    if (!src) return { ok: false, error: "This project no longer exists." };
    const taken = await tx<{ slug: string }[]>`
      select slug from projects where slug like ${`${src.slug}-copy%`}`;
    const data = { ...(src.data as Record<string, postgres.JSONValue>) };
    data.name = `${String(data.name)} (copy)`;
    const [row] = await tx<Stored[]>`
      insert into projects (slug, status, featured, sort_order, data)
      values (${nextCopySlug(src.slug, new Set(taken.map((t) => t.slug)))}, 'draft', false,
              (select coalesce(max(sort_order), -1) + 1 from projects where deleted_at is null),
              ${tx.json(data)})
      returning id, slug, status, featured, data, updated_at`;
    await record(
      {
        ...actor,
        actorId: actor.adminId,
        action: "project.duplicate",
        entity: "project",
        entityId: row.id,
        before: { from: id },
        after: snapshot(row),
      },
      tx,
    );
    return { ok: true, id: row.id };
  });
  if (result.ok) revalidateTag("projects");
  return result;
}

/** Soft delete: the row stays (restorable from the trash) but leaves the site immediately. */
export async function deleteProject(actor: Actor, id: string) {
  const deleted = await db().begin(async (tx) => {
    const [before] = await tx<Stored[]>`
      update projects set deleted_at = now()
      where id = ${id} and deleted_at is null
      returning id, slug, status, featured, data, updated_at`;
    if (!before) return false;
    await record(
      {
        ...actor,
        actorId: actor.adminId,
        action: "project.delete",
        entity: "project",
        entityId: id,
        before: snapshot(before),
      },
      tx,
    );
    return true;
  });
  if (deleted) revalidateTag("projects");
  return deleted;
}

export async function setFeatured(actor: Actor, id: string, featured: boolean) {
  const ok = await db().begin(async (tx) => {
    const [row] = await tx<Stored[]>`
      update projects set featured = ${featured}
      where id = ${id} and deleted_at is null
      returning id, slug, status, featured, data, updated_at`;
    if (!row) return false;
    await record(
      {
        ...actor,
        actorId: actor.adminId,
        action: featured ? "project.feature" : "project.unfeature",
        entity: "project",
        entityId: id,
        after: snapshot(row),
      },
      tx,
    );
    return true;
  });
  if (ok) revalidateTag("projects");
  return ok;
}

/** `ids` must be exactly the live projects, in their new order. */
export async function reorderProjects(actor: Actor, ids: string[]) {
  const ok = await db().begin(async (tx) => {
    const live = await tx<{ id: string }[]>`
      select id from projects where deleted_at is null order by sort_order, created_at`;
    const before = live.map((r) => r.id);
    if (
      ids.length !== before.length ||
      new Set(ids).size !== ids.length ||
      !ids.every((i) => before.includes(i))
    )
      return false;
    await tx`
      update projects p set sort_order = v.ord - 1
      from unnest(${ids}::uuid[]) with ordinality as v(id, ord)
      where p.id = v.id`;
    await record(
      {
        ...actor,
        actorId: actor.adminId,
        action: "project.reorder",
        entity: "project",
        before,
        after: ids,
      },
      tx,
    );
    return true;
  });
  if (ok) revalidateTag("projects");
  return ok;
}
