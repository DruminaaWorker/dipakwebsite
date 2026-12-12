import Link from "next/link";
import { ActivityList } from "@/features/admin/audit/pages";
import { dashboardStats, listAudit } from "@/features/admin/audit/server/queries";
import { requireAdmin } from "@/features/admin/auth";
import { getSection } from "@/features/admin/content";
import { FilterSchema } from "@/features/admin/inbox/schema";
import { listMessages } from "@/features/admin/inbox/server/queries";
import { timeAgo } from "@/features/admin/shared/time";
import { PageHeader, cardClass, h2Class, primaryBtn } from "@/features/admin/shared/ui";

const hourFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "numeric",
  hourCycle: "h23",
  timeZone: "Asia/Kolkata",
});
function greeting() {
  const h = Number(hourFormat.format(new Date()));
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function Panel({
  title,
  href,
  more,
  children,
}: {
  title: string;
  href: string;
  more: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cardClass}>
      <div className="border-line flex items-center justify-between gap-4 border-b px-4 py-3.5">
        <h2 className={h2Class}>{title}</h2>
        <Link href={href} className="text-muted hover:text-ink text-[12px]">
          {more} →
        </Link>
      </div>
      {children}
    </section>
  );
}

export default async function DashboardPage() {
  await requireAdmin();
  const [stats, recent, fresh, site] = await Promise.all([
    dashboardStats(),
    listAudit(1, 6),
    listMessages(FilterSchema.parse({ view: "new" })),
    getSection("site.settings"),
  ]);
  const tiles = [
    {
      label: "New messages",
      value: stats.fresh,
      note: `${stats.inbox} in inbox`,
      href: "/admin/inbox?view=new",
    },
    {
      label: "Published projects",
      value: stats.published,
      note: `${stats.featured} featured`,
      href: "/admin/projects?show=published",
    },
    {
      label: "Drafts",
      value: stats.drafts,
      note: "Visible only to you",
      href: "/admin/projects?show=draft",
    },
    {
      label: "Images",
      value: stats.media,
      note: stats.no_alt ? `${stats.no_alt} missing alt text` : "All have alt text",
      href: "/admin/media",
    },
  ];
  const waiting = stats.fresh
    ? `${stats.fresh} new ${stats.fresh === 1 ? "message" : "messages"} waiting.`
    : "No new messages.";
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Dashboard" note={`${greeting()}, ${site.name.split(" ")[0]}. ${waiting}`}>
        <Link href="/admin/projects/new" className={primaryBtn}>
          New project
        </Link>
      </PageHeader>
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link
              href={t.href}
              className={`${cardClass} hover:border-muted hover:text-ink flex h-full flex-col gap-2.5 p-4`}
            >
              <span className="text-muted text-[12px]">{t.label}</span>
              <span
                className={`text-[32px] leading-none font-medium tracking-[-.03em] ${t.label === "New messages" && t.value ? "text-accent" : ""}`}
              >
                {t.value}
              </span>
              <span className="text-faint font-mono text-[11px]">{t.note}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
        <Panel title="New messages" href="/admin/inbox" more="All messages">
          {fresh.rows.length ? (
            <ul className="divide-line m-0 list-none divide-y p-0">
              {fresh.rows.slice(0, 4).map((m) => (
                <li key={m.id}>
                  <Link
                    href={`/admin/inbox?view=new&m=${m.id}`}
                    className="hover:bg-ink/[.03] hover:text-ink flex flex-col gap-1 px-4 py-3 -outline-offset-2"
                  >
                    <span className="flex justify-between gap-3">
                      <span className="truncate text-[13.5px] font-medium">{m.name}</span>
                      <span className="text-faint font-mono text-[11px] whitespace-nowrap">
                        {timeAgo(m.createdAt)}
                      </span>
                    </span>
                    <span className="text-muted truncate text-[13px]">{m.preview}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-faint m-0 px-4 py-8 text-center text-[13px]">
              No new messages. Contact form messages land here.
            </p>
          )}
        </Panel>
        <Panel title="Recent activity" href="/admin/activity" more="Full log">
          <ActivityList rows={recent.rows} />
        </Panel>
      </div>
    </div>
  );
}
