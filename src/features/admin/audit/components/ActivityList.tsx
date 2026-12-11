import { isSectionKey, sectionTitle } from "@/features/admin/content/sections";
import { Empty, cardClass } from "@/features/admin/shared/ui";
import { actionLabel, formatDate } from "../labels";
import type { AuditRow } from "../server/queries";

function subject(r: AuditRow) {
  if (r.name) return r.name;
  return r.entityId && isSectionKey(r.entityId) ? sectionTitle(r.entityId) : null;
}

export default function ActivityList({ rows }: { rows: AuditRow[] }) {
  if (!rows.length) return <Empty>No activity yet.</Empty>;
  return (
    <ul className={`${cardClass} divide-ink/10 m-0 list-none divide-y p-0`}>
      {rows.map((r) => (
        <li key={r.id} className="flex flex-wrap justify-between gap-x-6 gap-y-1 px-5 py-3.5">
          <span className="min-w-0 break-words">
            <span className="font-medium">{actionLabel(r.action)}</span>
            {subject(r) && <span className="text-ink/70"> · {subject(r)}</span>}
          </span>
          <span className="text-ink/70 text-[15px]">
            {formatDate(r.createdAt)}
            {r.ip && r.action.startsWith("auth.") && ` · ${r.ip}`}
          </span>
        </li>
      ))}
    </ul>
  );
}
