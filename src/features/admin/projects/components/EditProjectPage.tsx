import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { ProjectImages } from "@/features/admin/media/pages";
import { Empty, Notice } from "@/features/admin/shared/ui";
import { getProjectById, getVersion } from "../server/queries";
import ProjectForm from "./ProjectForm";
import ProjectVersions from "./ProjectVersions";

export default async function EditProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; version?: string | string[] }>;
}) {
  const csrf = csrfToken(await requireAdmin());
  const [{ id }, q] = await Promise.all([params, searchParams]);
  const rec = await getProjectById(id);
  if (!rec) notFound();
  const version = q.version ? await getVersion(rec.id, String(q.version)) : null;
  const published = rec.status === "published";
  return (
    <>
      <h1 className="sr-only">Edit {rec.project.name}</h1>
      <ProjectForm
        key={version ? String(q.version) : "current"}
        csrf={csrf}
        id={rec.id}
        updatedAt={rec.updatedAt}
        published={published}
        loaded={!!version}
        initial={{ ...(version ?? rec.project), publish: rec.status }}
        previewSlug={rec.project.slug}
        notice={
          version ? (
            <Notice>
              Older version loaded. Save to keep it, or{" "}
              <Link href={`/admin/projects/${rec.id}`} className="underline">
                go back to the current one
              </Link>
              .
            </Notice>
          ) : q.version ? (
            <Notice error>That version is no longer available.</Notice>
          ) : (
            q.saved && (
              <Notice>
                {published
                  ? "Saved. The live site is updated."
                  : "Draft saved. Only you can see it, through Preview."}
              </Notice>
            )
          )
        }
      >
        {/* These stream in after the form, so editing can start straight away. */}
        <Suspense fallback={<Empty>Loading images…</Empty>}>
          <ProjectImages projectId={rec.id} csrf={csrf} />
        </Suspense>
        <Suspense fallback={null}>
          <ProjectVersions projectId={rec.id} />
        </Suspense>
      </ProjectForm>
    </>
  );
}
