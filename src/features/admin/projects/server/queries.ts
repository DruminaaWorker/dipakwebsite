import "server-only";
import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import { z } from "zod";
import { projects as bundled } from "@/content/projects";
import { ProjectSchema, ProjectsSchema, type Project } from "@/content/schema";
import { getAdminSession } from "@/features/admin/auth";
import { db, MissingRow, readOr } from "@/lib/db/client";
import { deliveryUrl } from "@/lib/cloudinary";
import { timeAgo } from "@/features/admin/shared/time";
import { EMPTY_PROJECT } from "../form";
import type { ProjectFormValues, ProjectRecord, ProjectRow } from "../schema";

type Row = { slug: string; featured: boolean; data: object };
const toProject = (r: Row) => ({ ...r.data, slug: r.slug, featured: r.featured });

const readPublished = unstable_cache(
  async () => {
    const rows = await db()<Row[]>`
      select slug, featured, data from projects
      where status = 'published' and deleted_at is null
      order by sort_order, created_at`;
    // shortcut: an empty table means "not imported yet" and serves src/content; drop when that file is retired.
    if (!rows.length) throw new MissingRow();
    return ProjectsSchema.parse(rows.map(toProject));
  },
  ["projects:published"],
  { tags: ["projects"] },
);

export const getPublishedProjects = (): Promise<Project[]> =>
  readOr("projects", bundled, readPublished);

export const getProject = async (slug: string) =>
  (await getPublishedProjects()).find((p) => p.slug === slug);

/** Published projects, plus drafts while an admin has preview (draft mode) on. Uncached in preview. */
export async function getVisibleProjects(): Promise<Project[]> {
  if (!(await draftMode()).isEnabled || !(await getAdminSession().catch(() => null)))
    return getPublishedProjects();
  const rows = await db()<Row[]>`
    select slug, featured, data from projects
    where deleted_at is null
    order by sort_order, created_at`;
  return ProjectsSchema.parse(rows.map(toProject));
}

export async function listProjects(): Promise<ProjectRow[]> {
  // updated_at also moves when the list is reordered, so "edited" comes from the log.
  const rows = await db()<
    (Omit<ProjectRow, "src" | "edited"> & { public_id: string | null; edited_at: Date })[]
  >`
    select p.id, p.slug, p.status, p.featured, p.data->>'name' as name, p.data->>'year' as year,
           m.public_id,
           coalesce((select max(a.created_at) from audit_log a
                     where a.entity = 'project' and a.entity_id = p.id::text
                       and a.action in ('project.create', 'project.update', 'project.duplicate', 'project.restore')),
                    p.created_at) as edited_at
    from projects p
    left join media_slots s on s.slot = 'project:' || p.id || ':hero'
    left join media m on m.id = s.media_id and m.deleted_at is null
    where p.deleted_at is null
    order by p.sort_order, p.created_at`;
  return rows.map(({ public_id, edited_at, ...r }) => ({
    ...r,
    src: public_id && deliveryUrl(public_id),
    edited: timeAgo(edited_at),
  }));
}

/** Earlier versions: what each save replaced, newest first. */
export async function listVersions(id: string) {
  return db()<{ id: string; replacedAt: Date; summary: string | null }[]>`
    select id::text, created_at as "replacedAt", before->'data'->>'desc' as summary
    from audit_log
    where entity = 'project' and entity_id = ${id} and action = 'project.update'
      and before->'data' is not null
    order by created_at desc, id desc limit 20`;
}

/** One earlier version as form values. Saving checks them again, so an old shape can't slip through. */
export async function getVersion(
  id: string,
  versionId: string,
): Promise<Omit<ProjectFormValues, "publish"> | null> {
  if (!/^\d{1,18}$/.test(versionId)) return null;
  const [r] = await db()<{ before: Row }[]>`
    select before from audit_log
    where id = ${versionId} and entity = 'project' and entity_id = ${id}
      and action = 'project.update' and before->'data' is not null`;
  return r ? { ...EMPTY_PROJECT, ...toProject(r.before) } : null;
}

export async function getProjectById(id: string): Promise<ProjectRecord | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const [r] = await db()<
    (Row & { id: string; status: ProjectRecord["status"]; updated_at: Date })[]
  >`
    select id, slug, status, featured, data, updated_at from projects
    where id = ${id} and deleted_at is null`;
  if (!r) return null;
  return {
    id: r.id,
    status: r.status,
    updatedAt: r.updated_at.toISOString(),
    project: ProjectSchema.parse(toProject(r)),
  };
}
