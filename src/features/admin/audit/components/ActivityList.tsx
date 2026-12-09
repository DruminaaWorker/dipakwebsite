import type { AuditRow } from "../server/queries";

const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

/** Audit entries. Values are shown as JSON text (escaped by React), never as HTML. */
export default function ActivityList({ rows }: { rows: AuditRow[] }) {
  if (!rows.length) return <p className="m-0">No activity yet.</p>;
  return (
    <ul className="m-0 list-none p-0">
      {rows.map((r) => (
        <li key={r.id} className="border-ink/20 flex flex-col gap-1 border-t py-3">
          <span className="flex flex-wrap justify-between gap-x-6">
            <span>
              <span className="font-semibold">{r.action}</span>
              {r.entityId && <span className="opacity-70"> · {r.entityId}</span>}
            </span>
            <span className="mono-label text-[12px]">
              {fmt.format(r.createdAt)}
              {r.ip && ` · ${r.ip}`}
            </span>
          </span>
          {(r.before !== null || r.after !== null) && (
            <details>
              <summary className="mono-label cursor-pointer text-[12px]">Details</summary>
              <div className="grid grid-cols-1 gap-3 pt-2 md:grid-cols-2">
                {(["before", "after"] as const).map((k) =>
                  r[k] === null ? null : (
                    <div key={k} className="min-w-0">
                      <span className="mono-label text-[12px] opacity-70">{k}</span>
                      <pre className="bg-ink/5 m-0 max-h-[320px] overflow-auto p-3 text-[12px] whitespace-pre-wrap">
                        {JSON.stringify(r[k], null, 2)}
                      </pre>
                    </div>
                  ),
                )}
              </div>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}
