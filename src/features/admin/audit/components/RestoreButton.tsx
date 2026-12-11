"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { quietBtn } from "@/features/admin/shared/ui";
import { restoreRevisionAction, restoreTrashAction } from "../server/actions";

const FAILED = { ok: false as const, error: "Something went wrong. Nothing was changed." };

export default function RestoreButton({
  kind,
  fields,
  label,
  confirmText,
  csrf,
}: {
  kind: "revision" | "trash";
  fields: Record<string, string>;
  label: string;
  confirmText: string;
  csrf: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [pending, start] = useTransition();
  return (
    <span className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!confirm(confirmText)) return;
          const f = new FormData();
          f.set("csrf", csrf);
          for (const [k, v] of Object.entries(fields)) f.set(k, v);
          start(async () => {
            const act = kind === "revision" ? restoreRevisionAction : restoreTrashAction;
            const r = await act(f).catch(() => FAILED);
            setStatus(r.ok ? "Restored." : r.error);
            if (r.ok) router.refresh();
          });
        }}
        className={quietBtn}
      >
        {pending ? "Restoring…" : label}
      </button>
      <span role="status" className="text-[15px]">
        {status}
      </span>
    </span>
  );
}
