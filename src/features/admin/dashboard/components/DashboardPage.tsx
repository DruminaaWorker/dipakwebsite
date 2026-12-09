import Link from "next/link";
import { requireAdmin } from "@/features/admin/auth";
import { ActivityList } from "@/features/admin/audit/pages";
import { dashboardStats, listAudit } from "@/features/admin/audit/server/queries";

export default async function DashboardPage() {
  await requireAdmin();
  const [stats, recent] = await Promise.all([dashboardStats(), listAudit(1, 10)]);
  const tiles = [
    { label: "Published projects", value: stats.published, href: "/admin/projects" },
    { label: "Draft projects", value: stats.drafts, href: "/admin/projects" },
    { label: "Unread messages", value: stats.unread, href: "/admin/inbox?unread=1" },
    { label: "Messages", value: stats.messages, href: "/admin/inbox" },
    { label: "Images", value: stats.media, href: "/admin/media" },
    { label: "In the trash", value: stats.trash, href: "/admin/trash" },
  ];
  return (
    <div className="flex max-w-[1000px] flex-col gap-10">
      <h1 className="headline text-[clamp(40px,5vw,72px)] uppercase">Dashboard</h1>
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-3">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link href={t.href} className="border-ink/20 hover:border-accent flex flex-col gap-2 border p-5">
              <span className="font-display text-[40px] leading-none font-semibold">{t.value}</span>
              <span className="mono-label text-[12px]">{t.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display m-0 text-[28px] font-semibold tracking-[-.02em]">Recent activity</h2>
          <Link href="/admin/activity" className="mono-label hover:text-accent text-[13px]">
            All activity →
          </Link>
        </div>
        <ActivityList rows={recent.rows} />
      </section>
    </div>
  );
}
