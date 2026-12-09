import Link from "next/link";
import { z } from "zod";
import { requireAdmin } from "@/features/admin/auth";
import { AUDIT_PAGE, listAudit } from "../server/queries";
import ActivityList from "./ActivityList";

const link = "mono-label hover:text-accent text-[13px]";

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  await requireAdmin();
  const page = z.coerce.number().int().min(1).max(100_000).catch(1).parse((await searchParams).page);
  const { rows, total } = await listAudit(page);
  const pages = Math.max(1, Math.ceil(total / AUDIT_PAGE));
  return (
    <div className="flex max-w-[1000px] flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="headline text-[clamp(40px,5vw,72px)] uppercase">Activity</h1>
        <a href="/api/admin/export" className={link}>
          Export all content (JSON) ↓
        </a>
      </div>
      <ActivityList rows={rows} />
      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-6">
          {page > 1 && (
            <Link href={`/admin/activity?page=${page - 1}`} className={link}>
              ← Newer
            </Link>
          )}
          <span className="mono-label text-[12px]">
            Page {page} of {pages}
          </span>
          {page < pages && (
            <Link href={`/admin/activity?page=${page + 1}`} className={link}>
              Older →
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
