import { listRevisions } from "../server/queries";
import RestoreButton from "./RestoreButton";

const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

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
    <details className="border-ink/20 max-w-[880px] border-t pt-6">
      <summary className="font-display cursor-pointer text-[24px] font-semibold">
        History ({rows.length})
      </summary>
      {rows.length ? (
        <ul className="m-0 mt-4 list-none p-0">
          {rows.map((r) => (
            <li key={r.id} className="border-ink/10 flex flex-wrap items-center justify-between gap-3 border-t py-3">
              <span>
                {r.action} · {fmt.format(r.createdAt)}
              </span>
              <span className="flex flex-wrap gap-5">
                <RestoreButton
                  kind="revision"
                  fields={{ id: r.id, which: "after" }}
                  label="Restore this version"
                  confirmText="Replace the current version with this one? The current one stays in History."
                  csrf={csrf}
                />
                {r.before !== null && r.action !== "project.duplicate" && (
                  <RestoreButton
                    kind="revision"
                    fields={{ id: r.id, which: "before" }}
                    label="Restore the version before it"
                    confirmText="Go back to how it was before this change? The current one stays in History."
                    csrf={csrf}
                  />
                )}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 mt-4">No saved versions yet. Each save adds one.</p>
      )}
    </details>
  );
}
