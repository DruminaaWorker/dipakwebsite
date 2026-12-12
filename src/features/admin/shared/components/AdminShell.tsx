import { cookies } from "next/headers";
import { dashboardStats } from "@/features/admin/audit/server/queries";
import { csrfToken, logoutAction, logoutAllAction, requireAdmin } from "@/features/admin/auth";
import { getSection } from "@/features/admin/content";
import { siteUrl } from "@/lib/seo";
import { FeedbackProvider } from "./Feedback";
import Sidebar from "./Sidebar";

const LOG_OUT = [
  { action: logoutAction, label: "Sign out" },
  { action: logoutAllAction, label: "Sign out on all devices" },
];

export default async function AdminShell({ children }: { children: React.ReactNode }) {
  const s = await requireAdmin();
  const csrf = csrfToken(s);
  const [stats, site, jar] = await Promise.all([
    dashboardStats(),
    getSection("site.settings"),
    cookies(),
  ]);
  return (
    <div className="min-[820px]:grid min-[820px]:grid-cols-[auto_minmax(0,1fr)]">
      <Sidebar
        name={site.name}
        loginId={s.loginId}
        host={new URL(siteUrl).host}
        fresh={stats.fresh}
        trash={stats.trash}
        expiresAt={s.expiresAt.getTime()}
        now={new Date().getTime()}
        collapsed={jar.get("admin_sidebar")?.value === "closed"}
      >
        {LOG_OUT.map(({ action, label }) => (
          <form key={label} action={action}>
            <input type="hidden" name="csrf" value={csrf} />
            <button
              type="submit"
              className="text-danger hover:bg-ink/5 w-full cursor-pointer rounded-md px-2.5 py-2 text-left text-[13px]"
            >
              {label}
            </button>
          </form>
        ))}
      </Sidebar>
      <main className="mx-auto w-full max-w-[1120px] min-w-0 px-4 pt-5 pb-24 min-[820px]:px-10 min-[820px]:pt-9">
        <FeedbackProvider>{children}</FeedbackProvider>
      </main>
    </div>
  );
}
