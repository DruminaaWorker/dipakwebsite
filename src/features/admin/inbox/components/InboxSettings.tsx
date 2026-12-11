"use client";

import { useActionState } from "react";
import { inputClass, secondaryBtn } from "@/features/admin/shared/ui";
import { RETENTION_DAYS, type ActionResult, type InboxSettings } from "../schema";
import { saveInboxSettingsAction } from "../server/actions";

export default function InboxSettingsForm({
  initial,
  csrf,
}: {
  initial: InboxSettings;
  csrf: string;
}) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    saveInboxSettingsAction,
    null,
  );
  return (
    <form action={action} className="border-ink/10 flex max-w-[640px] flex-col gap-5 border-t p-5">
      <input type="hidden" name="csrf" value={csrf} />
      <label className="flex flex-col gap-1.5 text-[15px] font-medium">
        Keep messages for
        <select
          name="retentionDays"
          defaultValue={initial.retentionDays ? String(initial.retentionDays) : ""}
          className={inputClass}
        >
          <option value="">Forever</option>
          {RETENTION_DAYS.map((d) => (
            <option key={d} value={d}>
              {d} days
            </option>
          ))}
        </select>
      </label>
      <p className="text-ink/70 m-0 text-[14px]">
        Older messages are deleted for good, along with your replies to them.
      </p>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="alertEmail" defaultChecked={initial.alertEmail} />
        Email me when a new message arrives
      </label>
      <span className="flex items-center gap-5">
        <button type="submit" disabled={pending} className={secondaryBtn}>
          {pending ? "Saving…" : "Save settings"}
        </button>
        <span aria-live="polite">{state && (state.ok ? "Saved." : state.error)}</span>
      </span>
    </form>
  );
}
