import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Revisions } from "@/features/admin/audit/pages";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { ProjectImages } from "@/features/admin/media/pages";
import { Empty, Notice, PageHeader, secondaryBtn } from "@/features/admin/shared/ui";
import { getProjectById } from "../server/queries";
import ProjectForm from "./ProjectForm";

export default async function EditProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const csrf = csrfToken(await requireAdmin());
  const [{ id }, q] = await Promise.all([params, searchParams]);
  const rec = await getProjectById(id);
  if (!rec) notFound();
  const { project: p } = rec;
  return (
    <div className="flex flex-col gap-7">
      <PageHeader title={p.name} back={{ href: "/admin/projects", label: "Projects" }}>
        <a
          href={`/api/admin/preview?slug=${p.slug}`}
          target="_blank"
          rel="noopener"
          className={secondaryBtn}
        >
          View page ↗
        </a>
      </PageHeader>
      {q.saved && <Notice>Saved. The website updates within seconds.</Notice>}
      <ProjectForm
        key={rec.updatedAt}
        csrf={csrf}
        id={rec.id}
        updatedAt={rec.updatedAt}
        wasPublished={rec.status === "published"}
        initial={{ ...p, publish: rec.status }}
      />
      {/* These stream in after the form, so editing can start straight away. */}
      <Suspense fallback={<Empty>Loading images…</Empty>}>
        <ProjectImages projectId={rec.id} csrf={csrf} />
      </Suspense>
      <Suspense fallback={null}>
        <Revisions entity="project" entityId={rec.id} csrf={csrf} />
      </Suspense>
    </div>
  );
}
