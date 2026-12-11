import { notFound } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { clientIp, csrfToken, requireAdmin } from "@/features/admin/auth";
import { Badge, PageHeader, cardClass, h2Class } from "@/features/admin/shared/ui";
import { formatDate } from "../schema";
import { getMessage } from "../server/queries";
import { markReadOnOpen } from "../server/service";
import MessageActions from "./MessageActions";
import ReplyForm from "./ReplyForm";

/** Visitor text is rendered only as React text nodes (escaped), never as HTML or auto-links. */
export default async function MessagePage({ params }: { params: Promise<{ id: string }> }) {
  const s = await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [m, ip] = await Promise.all([getMessage(id), clientIp()]);
  if (!m) notFound();
  if (!m.read)
    after(() =>
      markReadOnOpen({ adminId: s.adminId, ip }, id).catch((e) =>
        console.error("inbox: mark read failed", {
          error: e instanceof Error ? e.name : "unknown",
        }),
      ),
    );
  const csrf = csrfToken(s);
  const meta = [
    ["Email", m.email],
    ["Received", formatDate(m.createdAt)],
    ["Project type", m.projectType || "Not given"],
    ["Budget", m.budget || "Not given"],
  ];

  return (
    <div className="flex max-w-[820px] flex-col gap-6">
      <PageHeader title={m.name} back={{ href: "/admin/inbox", label: "Messages" }}>
        {m.archived && <Badge>Archived</Badge>}
      </PageHeader>
      <article className={cardClass}>
        <dl className="border-ink/10 m-0 grid grid-cols-1 gap-x-6 gap-y-4 border-b p-5 sm:grid-cols-2">
          {meta.map(([k, v]) => (
            <div key={k} className="flex min-w-0 flex-col">
              <dt className="text-ink/70 text-[14px]">{k}</dt>
              <dd className="m-0 break-words">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="m-0 p-5 text-[17px] leading-[1.6] break-words whitespace-pre-wrap">
          {m.body}
        </p>
      </article>
      <MessageActions id={m.id} status={m.status} archived={m.archived} csrf={csrf} />
      {m.replies.length > 0 && (
        <section aria-label="Your replies" className="flex flex-col gap-3">
          <h2 className={h2Class}>Your replies</h2>
          {m.replies.map((r) => (
            <article key={r.id} className={`${cardClass} flex flex-col gap-2 p-5`}>
              <span className="text-ink/70 text-[14px]">Sent {formatDate(r.sentAt)}</span>
              <p className="m-0 break-words whitespace-pre-wrap">{r.body}</p>
            </article>
          ))}
        </section>
      )}
      <ReplyForm id={m.id} to={m.email} csrf={csrf} />
    </div>
  );
}
