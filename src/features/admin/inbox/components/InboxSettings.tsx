"use client";

import { useActionState } from "react";
import { inputClass } from "@/features/admin/shared/ui";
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
    <form action={action} className="border-ink/20 flex max-w-[640px] flex-col gap-5 border-t pt-8">
      <h2 className="font-display m-0 text-[28px] font-semibold tracking-[-.02em]">Settings</h2>
      <input type="hidden" name="csrf" value={csrf} />
      <label className="mono-label flex flex-col gap-2 text-[12px]">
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
      <p className="m-0 text-[14px] opacity-70">
        Older messages are deleted for good, along with your replies to them.
      </p>
      <label className="mono-label flex items-center gap-2 text-[12px]">
        <input type="checkbox" name="alertEmail" defaultChecked={initial.alertEmail} />
        Email me when a new message arrives
      </label>
      <span className="flex items-center gap-5">
        <button
          type="submit"
          disabled={pending}
          className="mono-label bg-ink text-paper hover:bg-accent hover:text-ink w-max cursor-pointer px-4 py-3 text-[13px] disabled:opacity-40"
        >
          Save settings
        </button>
        <span aria-live="polite" className="mono-label text-[12px]">
          {state && (state.ok ? "Saved." : state.error)}
        </span>
      </span>
    </form>
  );
}
