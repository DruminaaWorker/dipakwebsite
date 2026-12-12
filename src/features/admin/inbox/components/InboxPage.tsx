import Link from "next/link";
import { after } from "next/server";
import { clientIp, csrfToken, requireAdmin } from "@/features/admin/auth";
import { timeAgo } from "@/features/admin/shared/time";
import { PageHeader, Pager, cardClass, chipClass, inputClass } from "@/features/admin/shared/ui";
import { FilterSchema, PAGE_SIZE, VIEWS, retentionLabel, viewLabel, type Filters } from "../schema";
import { countViews, getMessage, listMessages } from "../server/queries";
import { getInboxSettings, markReadOnOpen, purgeOld } from "../server/service";
import MessageDetail from "./MessageDetail";

function inboxHref(f: Partial<Filters>) {
  const p = new URLSearchParams();
  if (f.view && f.view !== "inbox") p.set("view", f.view);
  if (f.q) p.set("q", f.q);
  if (f.page && f.page > 1) p.set("page", String(f.page));
  if (f.m) p.set("m", f.m);
  const s = p.toString();
  return s ? `/admin/inbox?${s}` : "/admin/inbox";
}

const log = (what: string) => (e: unknown) =>
  console.error(`inbox: ${what} failed`, { error: e instanceof Error ? e.name : "unknown" });

/** List and open message side by side; the open message is ?m=, so links and Back work. */
export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const s = await requireAdmin();
  const f = FilterSchema.parse(await searchParams);
  const [settings, { rows, total }, counts, open, ip] = await Promise.all([
    getInboxSettings(),
    listMessages(f),
    countViews(),
    f.m ? getMessage(f.m) : null,
    clientIp(),
  ]);
  // After the page is sent, so nobody waits: expired messages go, and an opened one is read.
  after(() => purgeOld(settings.retentionDays).catch(log("purge")));
  if (open && !open.read)
    after(() => markReadOnOpen({ adminId: s.adminId, ip }, open.id).catch(log("mark read")));
  const csrf = csrfToken(s);
  const list = { ...f, m: undefined };
  const kept = settings.retentionDays
    ? `Messages are deleted after ${retentionLabel(settings.retentionDays)}.`
    : "Messages are kept until you delete them.";

  return (
    <div className="flex flex-col gap-[18px]">
      <PageHeader title="Messages" note={`From the contact form. ${kept}`}>
        {/* Keyed so the box follows the URL when a chip is chosen. */}
        <form
          key={inboxHref({ ...list, page: 1 })}
          method="get"
          role="search"
          className="w-full max-w-[280px]"
        >
          {f.view !== "inbox" && <input type="hidden" name="view" value={f.view} />}
          <input
            name="q"
            type="search"
            aria-label="Search name, email or text"
            placeholder="Search name, email or text"
            defaultValue={f.q}
            maxLength={200}
            className={inputClass}
          />
        </form>
      </PageHeader>

      <nav aria-label="Message lists" className="flex flex-wrap gap-1.5">
        {VIEWS.map((v) => (
          <Link
            key={v}
            href={inboxHref({ view: v, q: f.q })}
            aria-current={v === f.view ? "page" : undefined}
            className={`${chipClass} aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-paper`}
          >
            {viewLabel(v)}
            <span className="opacity-60">{counts[v]}</span>
          </Link>
        ))}
      </nav>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        {/* On narrow screens the open message takes the list's place. */}
        <div className={`flex flex-col gap-3 ${open ? "hidden lg:flex" : ""}`}>
          <div className={`${cardClass} overflow-hidden`}>
            {rows.length ? (
              <ul aria-label="Messages" className="divide-line m-0 list-none divide-y p-0">
                {rows.map((m) => {
                  // The open one counts as read: it's marked just after this page is sent.
                  const unread = !m.read && m.id !== open?.id;
                  return (
                    <li key={m.id}>
                      <Link
                        href={inboxHref({ ...f, m: m.id })}
                        aria-current={m.id === open?.id ? "true" : undefined}
                        className="hover:bg-ink/[.03] aria-[current=true]:bg-ink/[.06] hover:text-ink flex gap-2.5 px-3.5 py-3 -outline-offset-2"
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-1.5 size-[7px] shrink-0 rounded-full ${m.status === "new" ? "bg-accent" : m.status === "spam" ? "bg-danger" : "bg-line-strong"}`}
                        />
                        <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                          <span className="flex justify-between gap-2">
                            <span
                              className={`truncate text-[13.5px] ${unread ? "font-semibold" : "font-medium"}`}
                            >
                              {unread && <span className="sr-only">Unread: </span>}
                              {m.name}
                            </span>
                            <span className="text-faint font-mono text-[10.5px] whitespace-nowrap">
                              {timeAgo(m.createdAt)}
                            </span>
                          </span>
                          <span className="text-ink/80 truncate text-[13px]">
                            {m.projectType || "No project type"}
                          </span>
                          <span className="text-faint truncate text-[12.5px]">{m.preview}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="flex flex-col gap-2 px-5 py-12 text-center">
                {f.q ? (
                  <>
                    <span className="text-[15px] font-medium">No results for “{f.q}”</span>
                    <span className="text-muted text-[13px] leading-[1.5]">
                      Try a name, an email address or a word from the message.
                    </span>
                  </>
                ) : counts.inbox + counts.spam + counts.archived === 0 ? (
                  <>
                    <span className="text-[15px] font-medium">No messages yet</span>
                    <span className="text-muted text-[13px] leading-[1.5]">
                      They appear here when someone uses your contact form.
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[15px] font-medium">Nothing in {viewLabel(f.view)}</span>
                    <span className="text-muted text-[13px] leading-[1.5]">
                      Messages you mark this way will show here.
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
          <Pager
            page={f.page}
            pages={Math.ceil(total / PAGE_SIZE)}
            href={(page) => inboxHref({ ...list, page })}
          />
        </div>

        {open ? (
          <MessageDetail
            // A fresh panel per message, and after each server refresh of it.
            key={`${open.id}:${open.status}:${open.archived}:${open.replies.length}`}
            message={open}
            csrf={csrf}
            back={inboxHref(list)}
          />
        ) : f.m ? (
          <p className="border-line-strong text-muted m-0 rounded-[12px] border border-dashed px-5 py-12 text-center text-[13px]">
            That message is no longer here. It may have been deleted.
          </p>
        ) : (
          <p className="border-line-strong text-muted m-0 hidden rounded-[12px] border border-dashed px-5 py-12 text-center text-[13px] lg:block">
            Select a message to read it.
          </p>
        )}
      </div>
    </div>
  );
}
