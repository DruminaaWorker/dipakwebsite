import Link from "next/link";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { PageHeader, primaryBtn } from "@/features/admin/shared/ui";
import { PUBLISH } from "../schema";
import { listProjects } from "../server/queries";
import ProjectList from "./ProjectList";

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string | string[] }>;
}) {
  const s = await requireAdmin();
  const [rows, { show }] = await Promise.all([listProjects(), searchParams]);
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Projects"
        note="Order here is the order on the site. Drafts are visible only to you, through Preview."
      >
        <Link href="/admin/projects/new" className={primaryBtn}>
          New project
        </Link>
      </PageHeader>
      <ProjectList
        rows={rows}
        csrf={csrfToken(s)}
        show={PUBLISH.find((status) => status === show) ?? "all"}
      />
    </div>
  );
}
