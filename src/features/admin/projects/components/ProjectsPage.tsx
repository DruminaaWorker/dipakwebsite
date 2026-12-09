import Link from "next/link";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { listProjects } from "../server/queries";
import ProjectList from "./ProjectList";

const link = "mono-label hover:text-accent text-[13px]";

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; deleted?: string }>;
}) {
  const s = await requireAdmin();
  const [rows, q] = await Promise.all([listProjects(), searchParams]);
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="headline text-[clamp(40px,5vw,72px)] uppercase">Projects</h1>
        <span className="flex gap-6">
          <a href="/api/admin/preview?exit=1" className={link}>
            Exit preview
          </a>
          <Link
            href="/admin/projects/new"
            className="mono-label bg-ink text-paper hover:bg-accent hover:text-ink px-4 py-3 text-[13px]"
          >
            New project
          </Link>
        </span>
      </div>
      {q.error && (
        <p role="alert" className="text-accent m-0">
          That didn’t work. Reload and try again.
        </p>
      )}
      {q.deleted && (
        <p role="status" className="m-0">
          Project deleted. It can be restored from the trash.
        </p>
      )}
      <p className="m-0 max-w-[640px] opacity-80">
        Drag rows or use ↑/↓ to set the order shown on the site. Only published projects appear
        publicly.
      </p>
      <ProjectList key={rows.map((r) => r.id).join()} rows={rows} csrf={csrfToken(s)} />
    </div>
  );
}
