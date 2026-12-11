import Link from "next/link";
import { ActivityList } from "@/features/admin/audit/pages";
import { dashboardStats, listAudit } from "@/features/admin/audit/server/queries";
import { requireAdmin } from "@/features/admin/auth";
import { PageHeader, cardClass, h2Class, primaryBtn } from "@/features/admin/shared/ui";

export default async function DashboardPage() {
  await requireAdmin();
  const [stats, recent] = await Promise.all([dashboardStats(), listAudit(1, 6)]);
  const tiles = [
    { label: "New messages", value: stats.unread, href: "/admin/inbox?unread=1" },
    { label: "Published projects", value: stats.published, href: "/admin/projects" },
    { label: "Draft projects", value: stats.drafts, href: "/admin/projects" },
    { label: "Images", value: stats.media, href: "/admin/media" },
  ];
  return (
    <div className="flex flex-col gap-9">
      <PageHeader title="Dashboard">
        <Link href="/admin/projects/new" className={primaryBtn}>
          New project
        </Link>
      </PageHeader>
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link
              href={t.href}
              className={`${cardClass} hover:border-ink hover:text-ink flex h-full flex-col gap-2 p-5`}
            >
              <span className="font-display text-[34px] leading-none font-semibold">{t.value}</span>
              <span className="text-ink/75 text-[15px]">{t.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className={h2Class}>Recent activity</h2>
          <Link href="/admin/activity" className="hover:text-ink text-[15px] underline">
            See all
          </Link>
        </div>
        <ActivityList rows={recent.rows} />
      </section>
    </div>
  );
}
