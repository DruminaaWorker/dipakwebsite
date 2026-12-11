import { z } from "zod";
import { requireAdmin } from "@/features/admin/auth";
import { PageHeader, Pager, secondaryBtn } from "@/features/admin/shared/ui";
import { AUDIT_PAGE, listAudit } from "../server/queries";
import ActivityList from "./ActivityList";

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  await requireAdmin();
  const page = z.coerce
    .number()
    .int()
    .min(1)
    .max(100_000)
    .catch(1)
    .parse((await searchParams).page);
  const { rows, total } = await listAudit(page);
  return (
    <div className="flex flex-col gap-7">
      <PageHeader title="Activity" note="Every change and login, newest first.">
        <a href="/api/admin/export" className={secondaryBtn}>
          Download backup
        </a>
      </PageHeader>
      <ActivityList rows={rows} />
      <Pager
        page={page}
        pages={Math.ceil(total / AUDIT_PAGE)}
        href={(n) => `/admin/activity?page=${n}`}
      />
    </div>
  );
}
