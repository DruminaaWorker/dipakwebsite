import Link from "next/link";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { Notice, PageHeader, primaryBtn } from "@/features/admin/shared/ui";
import { listProjects } from "../server/queries";
import ProjectList from "./ProjectList";

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; deleted?: string }>;
}) {
  const s = await requireAdmin();
  const [rows, q] = await Promise.all([listProjects(), searchParams]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Projects"
        note="Drag a project, or use the arrows, to change its place on the website. Drafts are hidden from visitors."
      >
        <Link href="/admin/projects/new" className={primaryBtn}>
          New project
        </Link>
      </PageHeader>
      {q.error && <Notice error>That didn’t work. Reload the page and try again.</Notice>}
      {q.deleted && <Notice>Project deleted. You can restore it from the Trash.</Notice>}
      <ProjectList key={rows.map((r) => r.id).join()} rows={rows} csrf={csrfToken(s)} />
      {/* A plain link: this is an API route that switches preview off and comes back here. */}
      <a href="/api/admin/preview?exit=1" className="hover:text-ink w-max text-[15px] underline">
        Stop showing drafts in this browser
      </a>
    </div>
  );
}
