import Link from "next/link";
import { z } from "zod";
import { requireAdmin } from "@/features/admin/auth";
import { isSectionKey, sectionHref, sectionTitle } from "@/features/admin/content/sections";
import { timeAgo } from "@/features/admin/shared/time";
import {
  PageHeader,
  Pager,
  cardClass,
  chipClass,
  inputClass,
  primaryBtn,
} from "@/features/admin/shared/ui";
import { actionLabel, formatDate } from "../labels";
import {
  AUDIT_PAGE,
  activitySummary,
  countViews,
  listAudit,
  type AuditRow,
} from "../server/queries";
import {
  ACTIVITY_VIEWS,
  VIEW_LABEL,
  dayKey,
  dayLabel,
  deviceName,
  timeOf,
  viewOf,
  type ActivityView,
} from "../timeline";

const Params = z.object({
  view: z.enum(ACTIVITY_VIEWS).catch("all"),
  q: z.string().trim().max(200).catch(""),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});

function href(f: { view?: ActivityView; q?: string; page?: number }) {
  const p = new URLSearchParams();
  if (f.view && f.view !== "all") p.set("view", f.view);
  if (f.q) p.set("q", f.q);
  if (f.page && f.page > 1) p.set("page", String(f.page));
  const s = p.toString();
  return s ? `/admin/activity?${s}` : "/admin/activity";
}

const DOT: Record<string, string> = {
  failed: "bg-danger",
  signins: "bg-muted",
  changes: "bg-accent",
};

/** Where a change can be looked at now. */
function link(r: AuditRow): [string, string] | null {
  const [kind] = r.action.split(".");
  if (kind === "project" && r.entityId) return [`/admin/projects/${r.entityId}`, "Open project"];
  if (kind === "content" && r.entityId && isSectionKey(r.entityId))
    return [sectionHref(r.entityId), "Open text"];
  if (kind === "resume") return ["/admin/content?tab=resume", "Open résumé"];
  if (kind === "media") return ["/admin/media", "Images"];
  if (kind === "message" && r.entityId) return [`/admin/inbox?m=${r.entityId}`, "Open message"];
  if (kind === "settings") return ["/admin/settings", "Settings"];
  return null;
}

function subject(r: AuditRow) {
  if (r.name) return r.name;
  return r.entityId && isSectionKey(r.entityId) ? sectionTitle(r.entityId) : null;
}

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const f = Params.parse(await searchParams);
  const [summary, counts, { rows, total }] = await Promise.all([
    activitySummary(),
    countViews(f.q),
    listAudit(f.page, AUDIT_PAGE, f),
  ]);
  const days: [string, AuditRow[]][] = [];
  for (const r of rows) {
    const k = dayKey(r.createdAt);
    if (days.at(-1)?.[0] !== k) days.push([k, []]);
    days.at(-1)![1].push(r);
  }
  const fails = summary.fails.day;
  const meta = "text-faint font-mono text-[11px] leading-[1.5]";

  return (
    <div className="flex flex-col gap-[18px]">
      <PageHeader title="Activity" note="Every change and sign-in, grouped by day." />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
        <div className={`${cardClass} flex flex-col gap-2 p-4`}>
          <span className="text-muted text-[12px]">Last sign-in</span>
          <span className="text-[22px] font-medium tracking-[-.02em]">
            {summary.login ? timeAgo(summary.login.at) : "Never"}
          </span>
          {summary.login && (
            <span className={meta}>
              {deviceName(summary.login.ua)}
              {summary.login.ip && ` · ${summary.login.ip}`}
              <br />
              {formatDate(summary.login.at)}
            </span>
          )}
        </div>
        <div className={`${cardClass} flex flex-col gap-2 p-4 ${fails ? "border-danger/40!" : ""}`}>
          <span className="text-muted text-[12px]">Failed sign-ins · last 24 h</span>
          <span
            className={`text-[22px] font-medium tracking-[-.02em] ${fails ? "text-danger" : ""}`}
          >
            {fails}
          </span>
          <span
            role="img"
            aria-label={`${summary.fails.recent} of 5 in the last 15 minutes`}
            className="grid grid-cols-5 gap-[3px]"
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={`h-1 rounded-sm ${i < summary.fails.recent ? "bg-danger" : "bg-line-strong"}`}
              />
            ))}
          </span>
          <span className={meta}>5 in 15 min locks the IP out</span>
        </div>
        <div className={`${cardClass} flex flex-col gap-2 p-4`}>
          <span className="text-muted text-[12px]">Last backup</span>
          <span className="text-[22px] font-medium tracking-[-.02em]">
            {summary.backupAt ? timeAgo(summary.backupAt) : "Never"}
          </span>
          {/* A plain link: the file downloads, and the visit is logged as a backup. */}
          <a
            href="/api/admin/export"
            className={`${primaryBtn} min-h-[30px] self-start px-3 text-[12px]`}
          >
            Download JSON backup
          </a>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <nav aria-label="Activity filters" className="flex flex-wrap gap-1.5">
          {ACTIVITY_VIEWS.map((v) => (
            <Link
              key={v}
              href={href({ view: v, q: f.q })}
              aria-current={v === f.view ? "page" : undefined}
              className={`${chipClass} aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-paper`}
            >
              {v !== "all" && (
                <span aria-hidden="true" className={`size-1.5 rounded-full ${DOT[v]}`} />
              )}
              {VIEW_LABEL[v]}
              <span className="opacity-60">{counts[v]}</span>
            </Link>
          ))}
        </nav>
        <form
          key={href({ view: f.view, q: f.q })}
          method="get"
          role="search"
          className="w-full max-w-[240px]"
        >
          {f.view !== "all" && <input type="hidden" name="view" value={f.view} />}
          <input
            name="q"
            type="search"
            aria-label="Search the log"
            placeholder="Search the log"
            defaultValue={f.q}
            maxLength={200}
            className={inputClass}
          />
        </form>
      </div>

      {days.length === 0 ? (
        <div className="border-line-strong flex flex-col gap-2 rounded-xl border border-dashed px-5 py-12 text-center">
          <span className="text-[15px] font-medium">Nothing in the log</span>
          <span className="text-muted text-[13px]">
            {f.q || f.view !== "all"
              ? "No entries match this filter."
              : "Changes and sign-ins show up here."}
          </span>
        </div>
      ) : (
        <div className="flex flex-col gap-7">
          {days.map(([k, items]) => (
            <section
              key={k}
              aria-label={dayLabel(items[0].createdAt)}
              className="grid grid-cols-1 items-start gap-x-6 gap-y-2.5 md:grid-cols-[160px_minmax(0,1fr)]"
            >
              <div className="flex flex-col gap-0.5 pt-0.5">
                <h2 className="m-0 text-[14px] font-semibold">{dayLabel(items[0].createdAt)}</h2>
                <span className={meta}>
                  {items.length} {items.length === 1 ? "entry" : "entries"}
                </span>
              </div>
              <ol className="border-line m-0 ml-1 flex list-none flex-col border-l p-0">
                {items.map((r) => {
                  const kind = viewOf(r.action);
                  const to = link(r);
                  const who = subject(r);
                  return (
                    <li
                      key={r.id}
                      className="relative flex items-start gap-3.5 pb-[18px] pl-[22px]"
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute top-1 -left-[5px] size-[9px] rounded-full shadow-[0_0_0_3px_var(--color-paper)] ${DOT[kind]}`}
                      />
                      <time
                        dateTime={r.createdAt.toISOString()}
                        title={formatDate(r.createdAt)}
                        className="text-faint w-10 shrink-0 pt-px font-mono text-[11.5px]"
                      >
                        {timeOf(r.createdAt)}
                      </time>
                      <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span
                            className={`text-[13.5px] leading-[1.45] break-words ${kind === "failed" ? "text-danger" : "text-ink/90"}`}
                          >
                            {actionLabel(r.action)}
                            {who && ` · ${who}`}
                          </span>
                          {to && (
                            <Link href={to[0]} className="text-muted hover:text-accent text-[12px]">
                              {to[1]} →
                            </Link>
                          )}
                        </span>
                        {kind !== "changes" && (r.ip || r.userAgent) && (
                          <span className={meta}>
                            {[r.ip, r.userAgent && deviceName(r.userAgent)]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      )}
      <Pager
        page={f.page}
        pages={Math.ceil(total / AUDIT_PAGE)}
        href={(page) => href({ ...f, page })}
      />
    </div>
  );
}
