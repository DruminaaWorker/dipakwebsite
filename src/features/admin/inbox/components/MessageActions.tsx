"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { dangerBtn, secondaryBtn } from "@/features/admin/shared/ui";
import { STATUSES, statusLabel, type ActionResult, type Status } from "../schema";
import { deleteMessageAction, updateMessageAction } from "../server/actions";

const btn = `${secondaryBtn} aria-pressed:bg-ink aria-pressed:text-paper`;
const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };

export default function MessageActions({
  id,
  status,
  archived,
  csrf,
}: {
  id: string;
  status: Status;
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
  const flag = (
    field: string,
    value: string,
    text: string,
    pressed?: boolean,
    done = () => router.refresh(),
  ) => (
    <form key={`${field}:${value}`} action={(f) => run(() => updateMessageAction(f), done)}>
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
      <div role="group" aria-label="Status" className="flex flex-wrap items-center gap-2">
        <span className="text-ink/70 mr-1">Status</span>
        {STATUSES.map((st) => flag("status", st, statusLabel(st), st === status))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {/* Back to the list: staying here would open the message again and mark it read. */}
        {flag("read", "0", "Mark unread", undefined, () => router.push("/admin/inbox"))}
        {flag("archived", archived ? "0" : "1", archived ? "Unarchive" : "Archive")}
        <form
          action={(f) => {
            if (confirm("Delete this message? It stays in the trash for 30 days."))
              run(
                () => deleteMessageAction(f),
                () => router.push("/admin/inbox"),
              );
          }}
        >
          <input type="hidden" name="csrf" value={csrf} />
          <input type="hidden" name="id" value={id} />
          <button type="submit" disabled={pending} className={dangerBtn}>
            Delete
          </button>
        </form>
      </div>
      <p aria-live="polite" className="m-0 min-h-[1.5em] text-[15px]">
        {msg}
      </p>
    </div>
  );
}
