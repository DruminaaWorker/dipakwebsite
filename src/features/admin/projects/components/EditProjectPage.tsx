import Link from "next/link";
import { notFound } from "next/navigation";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { Revisions } from "@/features/admin/audit/pages";
import { ProjectImages } from "@/features/admin/media/pages";
import { getProjectById } from "../server/queries";
import ProjectForm from "./ProjectForm";

export default async function EditProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const s = await requireAdmin();
  const [{ id }, q] = await Promise.all([params, searchParams]);
  const rec = await getProjectById(id);
  if (!rec) notFound();
  const { project: p } = rec;
  return (
    <div className="flex flex-col gap-8">
      <Link href="/admin/projects" className="mono-label hover:text-accent w-max text-[13px]">
        ← Projects
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="headline text-[clamp(40px,5vw,72px)] uppercase">{p.name}</h1>
        <a
          href={`/api/admin/preview?slug=${p.slug}`}
          target="_blank"
          rel="noopener"
          className="mono-label hover:text-accent text-[13px]"
        >
          Preview ↗
        </a>
      </div>
      {q.saved && (
        <p role="status" className="m-0">
          Saved. The public site updates within seconds.
        </p>
      )}
      <ProjectImages projectId={rec.id} csrf={csrfToken(s)} />
      <ProjectForm
        key={rec.updatedAt}
        csrf={csrfToken(s)}
        id={rec.id}
        updatedAt={rec.updatedAt}
        wasPublished={rec.status === "published"}
        initial={{ ...p, publish: rec.status }}
      />
      <Revisions entity="project" entityId={rec.id} csrf={csrfToken(s)} />
    </div>
  );
}
