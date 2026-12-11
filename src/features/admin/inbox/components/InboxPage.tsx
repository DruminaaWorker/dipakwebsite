import Link from "next/link";
import { after } from "next/server";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import {
  Badge,
  Empty,
  PageHeader,
  Pager,
  cardClass,
  inputClass,
  rowLink,
  secondaryBtn,
} from "@/features/admin/shared/ui";
import {
  FilterSchema,
  PAGE_SIZE,
  STATUSES,
  formatDate,
  statusLabel,
  type Filters,
} from "../schema";
import { listMessages } from "../server/queries";
import { getInboxSettings, purgeOld } from "../server/service";
import InboxSettingsForm from "./InboxSettings";

function inboxHref(f: Partial<Filters>) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.status) p.set("status", f.status);
  if (f.unread) p.set("unread", "1");
  if (f.archived) p.set("archived", "1");
  if (f.page && f.page > 1) p.set("page", String(f.page));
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
  const [settings, { rows, total }] = await Promise.all([getInboxSettings(), listMessages(f)]);
  // Expired messages are removed once the page has been sent, so nobody waits for it.
  after(() =>
    purgeOld(settings.retentionDays).catch((e) =>
      console.error("inbox: purge failed", { error: e instanceof Error ? e.name : "unknown" }),
    ),
  );
  const tabs = [
    { label: "All", href: inboxHref({}), on: !f.unread && !f.archived },
    { label: "Unread", href: inboxHref({ unread: "1" }), on: !!f.unread && !f.archived },
    { label: "Archived", href: inboxHref({ archived: "1" }), on: !!f.archived },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Messages" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Message lists" className="flex gap-1">
          {tabs.map((t) => (
            <Link
              key={t.label}
              href={t.href}
              aria-current={t.on ? "page" : undefined}
              className="hover:bg-ink/5 hover:text-ink aria-[current=page]:bg-ink aria-[current=page]:text-paper px-4 py-2 text-[15px]"
            >
              {t.label}
            </Link>
          ))}
        </nav>
        {/* Keyed so the fields follow the URL when a tab is chosen. */}
        <form
          key={inboxHref({ ...f, page: 1 })}
          method="get"
          role="search"
          className="flex flex-1 flex-wrap justify-end gap-2"
        >
          {f.unread && <input type="hidden" name="unread" value="1" />}
          {f.archived && <input type="hidden" name="archived" value="1" />}
          <input
            name="q"
            type="search"
            aria-label="Search name, email or message"
            placeholder="Search messages"
            defaultValue={f.q}
            maxLength={200}
            className={`${inputClass} min-w-[160px] flex-1 md:max-w-[260px]`}
          />
          <select
            name="status"
            aria-label="Status"
            defaultValue={f.status ?? ""}
            className={`${inputClass} !w-auto`}
          >
            <option value="">Any status</option>
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {statusLabel(st)}
              </option>
            ))}
          </select>
          <button type="submit" className={secondaryBtn}>
            Search
          </button>
        </form>
      </div>

      {rows.length ? (
        <ul
          aria-label="Messages"
          className={`${cardClass} divide-ink/10 m-0 list-none divide-y p-0`}
        >
          {rows.map((m) => (
            <li key={m.id}>
              <Link href={`/admin/inbox/${m.id}`} className={rowLink}>
                <span
                  aria-hidden="true"
                  className={`size-2 shrink-0 rounded-full ${m.read ? "" : "bg-accent"}`}
                />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex flex-wrap items-center justify-between gap-x-4">
                    <span className={m.read ? "" : "font-semibold"}>
                      {!m.read && <span className="sr-only">Unread: </span>}
                      {m.name}
                    </span>
                    <span className="text-ink/70 text-[14px]">{formatDate(m.createdAt)}</span>
                  </span>
                  <span className="text-ink/70 truncate text-[15px]">{m.preview}</span>
                </span>
                {m.status !== "new" && <Badge>{statusLabel(m.status)}</Badge>}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>
          {f.q || f.status || f.unread || f.archived
            ? "No messages here."
            : "No messages yet. They appear here when someone uses your contact form."}
        </Empty>
      )}
      <Pager
        page={f.page}
        pages={Math.ceil(total / PAGE_SIZE)}
        href={(page) => inboxHref({ ...f, page })}
      />
      <details className={cardClass}>
        <summary className="cursor-pointer px-5 py-4 font-medium">Message settings</summary>
        <InboxSettingsForm initial={settings} csrf={csrfToken(s)} />
      </details>
    </div>
  );
}
