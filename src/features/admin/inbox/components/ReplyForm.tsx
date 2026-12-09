"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef } from "react";
import { FormField, fieldProps, inputClass } from "@/features/admin/shared/ui";
import type { ActionResult } from "../schema";
import { replyAction } from "../server/actions";

const HINT = "Sent as plain text from your contact address, with their message quoted below.";

export default function ReplyForm({ id, to, csrf }: { id: string; to: string; csrf: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(replyAction, null);
  const error = state && !state.ok ? state.error : undefined;

  useEffect(() => {
    if (state?.ok) {
      form.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  return (
    <form ref={form} action={action} className="border-ink/20 flex flex-col gap-4 border-t pt-8">
      <input type="hidden" name="csrf" value={csrf} />
      <input type="hidden" name="id" value={id} />
      <FormField label={`Reply to ${to}`} name="body" hint={HINT} error={error}>
        <textarea
          {...fieldProps("body", error, HINT)}
          rows={8}
          maxLength={10_000}
          required
          className={inputClass}
        />
      </FormField>
      <span className="flex items-center gap-5">
        <button
          type="submit"
          disabled={pending}
          className="mono-label bg-ink text-paper hover:bg-accent hover:text-ink w-max cursor-pointer px-4 py-3 text-[13px] disabled:opacity-40"
        >
          {pending ? "Sending…" : "Send reply"}
        </button>
        <span aria-live="polite" className="mono-label text-[12px]">
          {state?.ok && "Sent."}
        </span>
      </span>
    </form>
  );
}
