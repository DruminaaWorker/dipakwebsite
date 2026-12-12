"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { restoreTrashAction } from "@/features/admin/audit/server/actions";
import { withCsrf } from "@/features/admin/media/schema";
import { timeAgo } from "@/features/admin/shared/time";
import {
  cardClass,
  inputClass,
  primaryBtn,
  secondaryBtn,
  useFeedback,
  useUnsavedGuard,
} from "@/features/admin/shared/ui";
import {
  STATUSES,
  formatDate,
  statusLabel,
  type ActionResult,
  type Message,
  type Status,
} from "../schema";
import { deleteMessageAction, replyAction, updateMessageAction } from "../server/actions";

const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };
const small = "min-h-7 rounded-md px-2.5 py-0.5 text-[12px]";
const DOT: Record<Status, string> = {
  new: "bg-accent",
  replied: "bg-muted",
  client: "bg-warning",
  spam: "bg-danger",
};

/**
 * One message with its actions. Changes show here at once from each reply;
 * the list beside it catches up with a refresh.
 * Visitor text is rendered only as React text nodes (escaped), never as HTML or auto-links.
 */
export default function MessageDetail({
  message,
  csrf,
  back,
}: {
  message: Message;
  csrf: string;
  /** The list this message was opened from. */
  back: string;
}) {
  const router = useRouter();
  const { confirm, toast } = useFeedback();
  const [m, setM] = useState(message);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useUnsavedGuard(!!reply.trim() && !busy);

  const run = async (fields: Record<string, string>, change: Partial<Message>, done: string) => {
    setBusy(true);
    const r = await updateMessageAction(withCsrf(csrf, { id: m.id, ...fields })).catch(
      () => FAILED,
    );
    setBusy(false);
    if (!r.ok) return toast({ text: r.error, error: true });
    setM((x) => ({ ...x, ...change }));
    toast({ text: done });
    router.refresh();
  };

  const remove = async () => {
    const ok = await confirm({
      title: "Delete this message?",
      body: "It moves to the Trash. You can restore it for 30 days.",
      label: "Move to Trash",
    });
    if (!ok) return;
    setBusy(true);
    const r = await deleteMessageAction(withCsrf(csrf, { id: m.id })).catch(() => FAILED);
    setBusy(false);
    if (!r.ok) return toast({ text: r.error, error: true });
    const here = `${back}${back.includes("?") ? "&" : "?"}m=${m.id}`;
    router.push(back);
    toast({
      text: `Message from ${m.name} moved to Trash`,
      undo: async () => {
        const res = await restoreTrashAction(withCsrf(csrf, { kind: "message", id: m.id })).catch(
          () => FAILED,
        );
        if (!res.ok) return toast({ text: res.error, error: true });
        toast({ text: "Restored" });
        router.push(here);
      },
    });
  };

  const send = async () => {
    setBusy(true);
    const r = await replyAction(null, withCsrf(csrf, { id: m.id, body: reply })).catch(
      () => FAILED,
    );
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setError("");
    setM((x) => ({
      ...x,
      status: x.status === "client" ? "client" : "replied",
      replies: [...x.replies, { id: `new-${Date.now()}`, body: reply.trim(), sentAt: new Date() }],
    }));
    setReply("");
    toast({ text: `Reply sent to ${m.email}` });
    router.refresh();
  };

  return (
    <article aria-labelledby="message-title" className={`${cardClass} flex min-w-0 flex-col`}>
      <div className="border-line flex flex-col gap-3 border-b px-[18px] py-4">
        <Link href={back} className="text-muted hover:text-ink w-max text-[13px] lg:hidden">
          ← All messages
        </Link>
        <h2 id="message-title" className="m-0 text-[18px] font-semibold tracking-[-.01em]">
          {m.projectType || "Message"}
          {m.budget && <span className="text-muted font-normal"> · {m.budget}</span>}
        </h2>
        <p className="text-muted m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
          <span className="text-ink">{m.name}</span>
          <a href={`mailto:${m.email}`} className="hover:text-ink break-all underline">
            {m.email}
          </a>
          <time
            dateTime={m.createdAt.toISOString()}
            title={formatDate(m.createdAt)}
            // "just now" on the server can read "1m ago" here; that's not a real mismatch.
            suppressHydrationWarning
            className="font-mono text-[11px]"
          >
            {timeAgo(m.createdAt)}
          </time>
          {m.archived && <span className="font-mono text-[11px]">· archived</span>}
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <div role="group" aria-label="Status" className="flex flex-wrap gap-1.5">
            {STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                disabled={busy}
                aria-pressed={st === m.status}
                onClick={() =>
                  st !== m.status &&
                  run(
                    { field: "status", value: st },
                    { status: st },
                    `Marked as ${statusLabel(st)}`,
                  )
                }
                className="border-line-strong text-ink/80 hover:border-muted aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[12px]"
              >
                <span aria-hidden="true" className={`size-1.5 rounded-full ${DOT[st]}`} />
                {statusLabel(st)}
              </button>
            ))}
          </div>
          <span className="ml-auto flex gap-1.5">
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                run(
                  { field: "archived", value: m.archived ? "0" : "1" },
                  { archived: !m.archived },
                  m.archived ? "Back in the inbox" : "Archived",
                )
              }
              className={`${secondaryBtn} ${small}`}
            >
              {m.archived ? "Unarchive" : "Archive"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={remove}
              className={`${secondaryBtn} ${small} text-danger!`}
            >
              Delete
            </button>
          </span>
        </div>
      </div>
      <p className="text-ink/90 m-0 px-[18px] py-[18px] text-[14.5px] leading-[1.65] break-words whitespace-pre-wrap">
        {m.body}
      </p>
      {m.replies.map((r) => (
        <div
          key={r.id}
          className="border-line bg-field mx-[18px] mb-3.5 flex flex-col gap-1.5 rounded-[10px] border px-3.5 py-3"
        >
          <span className="text-faint font-mono text-[11px]">
            You replied ·{" "}
            <span title={formatDate(r.sentAt)} suppressHydrationWarning>
              {timeAgo(r.sentAt)}
            </span>
          </span>
          <p className="text-ink/80 m-0 text-[13.5px] leading-[1.55] break-words whitespace-pre-wrap">
            {r.body}
          </p>
        </div>
      ))}
      <div className="border-line flex flex-col gap-2.5 border-t px-[18px] pt-3.5 pb-[18px]">
        <label htmlFor="reply" className="sr-only">
          Reply to {m.email}
        </label>
        <textarea
          id="reply"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          rows={4}
          maxLength={10_000}
          placeholder={`Write a reply to ${m.name}. It’s sent by email from your contact address, with their message quoted below.`}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? "reply-error" : undefined}
          className={`${inputClass} leading-[1.5]`}
        />
        {error && (
          <p id="reply-error" role="alert" className="text-danger m-0 text-[13px]">
            {error}
          </p>
        )}
        <button
          type="button"
          disabled={busy || !reply.trim()}
          onClick={send}
          className={`${primaryBtn} self-end`}
        >
          {busy ? "Sending…" : "Send reply"}
        </button>
      </div>
    </article>
  );
}
