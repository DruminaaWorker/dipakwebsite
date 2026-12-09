import "server-only";
import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import { z } from "zod";
import { projects as bundled } from "@/content/projects";
import { ProjectSchema, ProjectsSchema, type Project } from "@/content/schema";
import { getAdminSession } from "@/features/admin/auth";
import { db, MissingRow, readOr } from "@/lib/db/client";
import type { ProjectRecord, ProjectRow } from "../schema";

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
  return db()<ProjectRow[]>`
    select id, slug, status, featured, data->>'name' as name, data->>'year' as year
    from projects
    where deleted_at is null
    order by sort_order, created_at`;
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
