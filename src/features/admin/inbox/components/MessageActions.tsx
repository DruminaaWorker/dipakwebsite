"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { STATUSES, type ActionResult, type Status } from "../schema";
import { deleteMessageAction, updateMessageAction } from "../server/actions";

const btn =
  "mono-label border-ink/30 hover:border-accent hover:text-accent aria-pressed:bg-ink aria-pressed:text-paper cursor-pointer border px-3 py-2 text-[12px] disabled:opacity-40";
const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };

export default function MessageActions({
  id,
  status,
  read,
  archived,
  csrf,
}: {
  id: string;
  status: Status;
  read: boolean;
  archived: boolean;
  csrf: string;
}) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<ActionResult>, done: () => void) =>
    start(async () => {
      const r = await fn().catch(() => FAILED);
      setMsg(r.ok ? "Saved." : r.error);
      if (r.ok) done();
    });

  // Each button is its own small form: the CSRF token and values travel as hidden fields.
  const flag = (field: string, value: string, text: string, pressed?: boolean) => (
    <form
      key={`${field}:${value}`}
      action={(f) => run(() => updateMessageAction(f), () => router.refresh())}
    >
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="field" value={field} />
      <input type="hidden" name="value" value={value} />
      <button type="submit" disabled={pending} aria-pressed={pressed} className={btn}>
        {text}
      </button>
    </form>
  );

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Status" className="flex flex-wrap gap-2">
        {STATUSES.map((st) => flag("status", st, st, st === status))}
      </div>
      <div className="flex flex-wrap gap-2">
        {flag("read", read ? "0" : "1", read ? "Mark unread" : "Mark read")}
        {flag("archived", archived ? "0" : "1", archived ? "Unarchive" : "Archive")}
        <form
          action={(f) => {
            if (confirm("Delete this message? It stays in the trash for 30 days."))
              run(() => deleteMessageAction(f), () => router.push("/admin/inbox"));
          }}
        >
          <input type="hidden" name="csrf" value={csrf} />
          <input type="hidden" name="id" value={id} />
          <button type="submit" disabled={pending} className={btn}>
            Delete
          </button>
        </form>
      </div>
      <p aria-live="polite" className="mono-label m-0 min-h-[1.5em] text-[12px]">
        {msg}
      </p>
    </div>
  );
}
