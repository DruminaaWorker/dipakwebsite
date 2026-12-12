import Link from "next/link";
import { cardClass, h2Class, secondaryBtn } from "@/features/admin/shared/ui";
import { timeAgo } from "@/features/admin/shared/time";
import { listVersions } from "../server/queries";

/** Earlier versions of a project. Restore loads one into the form; nothing changes until it's saved. */
export default async function ProjectVersions({ projectId }: { projectId: string }) {
  const rows = await listVersions(projectId);
  return (
    <section className={cardClass}>
      <div className="flex items-baseline justify-between p-4">
        <h2 className={h2Class}>Earlier versions</h2>
        <span className="text-faint font-mono text-[11px]">{rows.length}</span>
      </div>
      {rows.length ? (
        <ul className="divide-line border-line m-0 list-none divide-y border-t p-0">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="flex min-w-0 flex-col">
                <span className="text-[12.5px]">Replaced {timeAgo(r.replacedAt)}</span>
                <span className="text-faint truncate text-[11.5px]">{r.summary}</span>
              </span>
              <Link
                href={`/admin/projects/${projectId}?version=${r.id}`}
                prefetch={false}
                className={`${secondaryBtn} min-h-7 px-2.5 py-0.5 text-[12px]`}
              >
                Restore
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-faint border-line m-0 border-t p-4 text-[12.5px]">
          Each save keeps the previous version here.
        </p>
      )}
    </section>
  );
}
