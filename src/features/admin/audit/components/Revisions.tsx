import { cardClass } from "@/features/admin/shared/ui";
import { actionLabel, formatDate } from "../labels";
import { listRevisions } from "../server/queries";
import RestoreButton from "./RestoreButton";

/** Saved versions with one-click restore. The caller has already checked the admin session. */
export default async function Revisions({
  entity,
  entityId,
  csrf,
}: {
  entity: "project" | "content";
  entityId: string;
  csrf: string;
}) {
  const rows = await listRevisions(entity, entityId);
  return (
    <details className={cardClass}>
      <summary className="cursor-pointer px-5 py-4 font-medium">
        Older versions ({rows.length})
      </summary>
      {rows.length ? (
        <ul className="divide-ink/10 border-ink/10 m-0 list-none divide-y border-t p-0">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <span>
                {actionLabel(r.action)}{" "}
                <span className="text-ink/70">· {formatDate(r.createdAt)}</span>
              </span>
              <span className="flex flex-wrap gap-2">
                <RestoreButton
                  kind="revision"
                  fields={{ id: r.id, which: "after" }}
                  label="Restore this version"
                  confirmText="Replace the current version with this one? The current one stays in Older versions."
                  csrf={csrf}
                />
                {r.hasBefore && r.action !== "project.duplicate" && (
                  <RestoreButton
                    kind="revision"
                    fields={{ id: r.id, which: "before" }}
                    label="Undo this change"
                    confirmText="Go back to how it was before this change? The current one stays in Older versions."
                    csrf={csrf}
                  />
                )}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink/70 m-0 px-5 pb-5">No older versions yet. Each save adds one.</p>
      )}
    </details>
  );
}
