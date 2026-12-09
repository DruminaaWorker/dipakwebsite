import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { clientIp, csrfToken, requireAdmin } from "@/features/admin/auth";
import { formatDate } from "../schema";
import { getMessage } from "../server/queries";
import { markReadOnOpen } from "../server/service";
import MessageActions from "./MessageActions";
import ReplyForm from "./ReplyForm";

const dt = "mono-label text-[12px] opacity-70";

/** Visitor text is rendered only as React text nodes (escaped), never as HTML or auto-links. */
export default async function MessagePage({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  await markReadOnOpen({ adminId: s.adminId, ip: await clientIp() }, id);
  const m = await getMessage(id);
  if (!m) notFound();
  const csrf = csrfToken(s);
  const meta = [
    ["Email", m.email],
    ["Received", formatDate(m.createdAt)],
    ["Project type", m.projectType || "—"],
    ["Budget", m.budget || "—"],
    ["Status", m.archived ? `${m.status} (archived)` : m.status],
  ];

  return (
    <div className="flex max-w-[880px] flex-col gap-8">
      <Link href="/admin/inbox" className="mono-label hover:text-accent w-max text-[13px]">
        ← Inbox
      </Link>
      <h1 className="headline text-[clamp(32px,4vw,56px)] break-words">{m.name}</h1>
      <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-3">
        {meta.map(([k, v]) => (
          <div key={k} className="flex min-w-0 flex-col gap-1">
            <dt className={dt}>{k}</dt>
            <dd className="m-0 break-words">{v}</dd>
          </div>
        ))}
      </dl>
      <MessageActions
        id={m.id}
        status={m.status}
        read={m.read}
        archived={m.archived}
        csrf={csrf}
      />
      <p className="border-ink/20 m-0 border-t pt-6 text-[18px] leading-[1.6] break-words whitespace-pre-wrap">
        {m.body}
      </p>
      {m.replies.length > 0 && (
        <section aria-label="Your replies" className="flex flex-col gap-4">
          <h2 className="font-display m-0 text-[24px] font-semibold">Your replies</h2>
          {m.replies.map((r) => (
            <article key={r.id} className="border-ink/20 flex flex-col gap-2 border-l-2 pl-4">
              <span className={dt}>Sent {formatDate(r.sentAt)}</span>
              <p className="m-0 break-words whitespace-pre-wrap">{r.body}</p>
            </article>
          ))}
        </section>
      )}
      <ReplyForm id={m.id} to={m.email} csrf={csrf} />
    </div>
  );
}
