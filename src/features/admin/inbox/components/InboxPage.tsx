import Link from "next/link";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { inputClass } from "@/features/admin/shared/ui";
import { FilterSchema, PAGE_SIZE, STATUSES, formatDate, type Filters } from "../schema";
import { listMessages } from "../server/queries";
import { getInboxSettings, purgeOld } from "../server/service";
import InboxSettingsForm from "./InboxSettings";

const label = "mono-label flex flex-col gap-2 text-[12px]";
const link = "mono-label hover:text-accent text-[13px]";

/** Same filters, another page. */
function pageHref(f: Filters, page: number) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.status) p.set("status", f.status);
  if (f.unread) p.set("unread", "1");
  if (f.archived) p.set("archived", "1");
  if (page > 1) p.set("page", String(page));
  const s = p.toString();
  return s ? `/admin/inbox?${s}` : "/admin/inbox";
}

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const s = await requireAdmin();
  const f = FilterSchema.parse(await searchParams);
  const settings = await getInboxSettings();
  await purgeOld(settings.retentionDays);
  const { rows, total } = await listMessages(f);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="flex flex-col gap-10">
      <h1 className="headline text-[clamp(40px,5vw,72px)] uppercase">Inbox</h1>

      <form method="get" role="search" className="flex flex-wrap items-end gap-5">
        <label className={`${label} min-w-[220px] flex-1`}>
          Search name, email or message
          <input name="q" type="search" defaultValue={f.q} maxLength={200} className={inputClass} />
        </label>
        <label className={label}>
          Status
          <select name="status" defaultValue={f.status ?? ""} className={inputClass}>
            <option value="">Any</option>
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </label>
        <label className="mono-label flex items-center gap-2 py-3 text-[12px]">
          <input type="checkbox" name="unread" value="1" defaultChecked={!!f.unread} />
          Unread only
        </label>
        <label className="mono-label flex items-center gap-2 py-3 text-[12px]">
          <input type="checkbox" name="archived" value="1" defaultChecked={!!f.archived} />
          Archived
        </label>
        <button
          type="submit"
          className="mono-label bg-ink text-paper hover:bg-accent hover:text-ink cursor-pointer px-4 py-3 text-[13px]"
        >
          Filter
        </button>
      </form>

      <section aria-label="Messages" className="flex flex-col gap-4">
        <p className="mono-label m-0 text-[12px]">
          {total} {total === 1 ? "message" : "messages"}
        </p>
        {rows.length ? (
          <ul className="m-0 list-none p-0">
            {rows.map((m) => (
              <li key={m.id} className="border-ink/20 border-t">
                <Link
                  href={`/admin/inbox/${m.id}`}
                  className="hover:bg-ink/5 grid grid-cols-1 gap-1 py-4 md:grid-cols-[minmax(0,1fr)_auto] md:gap-x-6"
                >
                  <span className={m.read ? "" : "font-semibold"}>
                    {m.read ? "" : <span className="sr-only">Unread: </span>}
                    {m.name} <span className="opacity-70">· {m.email}</span>
                  </span>
                  <span className="mono-label text-[12px]">
                    {m.status} · {formatDate(m.createdAt)}
                  </span>
                  <span className="truncate opacity-80 md:col-span-2">{m.preview}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0">No messages match.</p>
        )}
        {pages > 1 && (
          <nav aria-label="Pages" className="flex items-center gap-6">
            {f.page > 1 && (
              <Link href={pageHref(f, f.page - 1)} className={link}>
                ← Newer
              </Link>
            )}
            <span className="mono-label text-[12px]">
              Page {f.page} of {pages}
            </span>
            {f.page < pages && (
              <Link href={pageHref(f, f.page + 1)} className={link}>
                Older →
              </Link>
            )}
          </nav>
        )}
      </section>

      <InboxSettingsForm initial={settings} csrf={csrfToken(s)} />
    </div>
  );
}
