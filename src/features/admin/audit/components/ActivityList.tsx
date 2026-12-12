import { isSectionKey, sectionTitle } from "@/features/admin/content/sections";
import { timeAgo } from "@/features/admin/shared/time";
import { actionLabel, formatDate } from "../labels";
import type { AuditRow } from "../server/queries";

function subject(r: AuditRow) {
  if (r.name) return r.name;
  return r.entityId && isSectionKey(r.entityId) ? sectionTitle(r.entityId) : null;
}

const dot = (action: string) =>
  action.endsWith("_failed") ? "bg-danger" : action.startsWith("auth.") ? "bg-muted" : "bg-accent";

/** Log rows, to sit inside a card. */
export default function ActivityList({ rows }: { rows: AuditRow[] }) {
  if (!rows.length)
    return <p className="text-faint m-0 px-4 py-8 text-center text-[13px]">No activity yet.</p>;
  return (
    <ul className="divide-line m-0 list-none divide-y p-0">
      {rows.map((r) => (
        <li key={r.id} className="flex items-baseline gap-2.5 px-4 py-2.5 text-[13px]">
          <span
            aria-hidden="true"
            className={`size-1.5 shrink-0 -translate-y-px rounded-full ${dot(r.action)}`}
          />
          <span className="text-ink/80 min-w-0 flex-1 leading-[1.45] break-words">
            {actionLabel(r.action)}
            {subject(r) && ` · ${subject(r)}`}
            {r.ip && r.action.startsWith("auth.") && (
              <span className="text-faint font-mono text-[11px]"> · {r.ip}</span>
            )}
          </span>
          <time
            dateTime={r.createdAt.toISOString()}
            title={formatDate(r.createdAt)}
            className="text-faint font-mono text-[11px] whitespace-nowrap"
          >
            {timeAgo(r.createdAt)}
          </time>
        </li>
      ))}
    </ul>
  );
}
