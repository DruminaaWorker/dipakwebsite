"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cardClass, dangerBtn, secondaryBtn } from "@/features/admin/shared/ui";
import type { ActionResult } from "../schema";
import { deleteResumeAction } from "../server/actions";

const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };

export default function ResumePdf({ hasPdf, csrf }: { hasPdf: boolean; csrf: string }) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [pending, start] = useTransition();

  const done = (r: ActionResult, ok: string) => {
    setStatus(r.ok ? ok : r.error);
    if (r.ok) router.refresh();
  };

  const upload = (file: File) =>
    start(async () => {
      const body = new FormData();
      body.set("csrf", csrf);
      body.set("file", file);
      const res = await fetch("/api/admin/resume", { method: "POST", body }).catch(() => null);
      const r = ((await res?.json().catch(() => null)) as ActionResult | null) ?? FAILED;
      done(r, "Uploaded. The Download button appears within seconds.");
    });

  return (
    <div className={`${cardClass} flex flex-col gap-3 p-5`}>
      <p className="m-0">
        {hasPdf ? (
          <>
            A PDF is live at{" "}
            <a href="/resume/resume.pdf" className="underline">
              /resume/resume.pdf
            </a>
            .
          </>
        ) : (
          "No PDF yet. The résumé page hides its Download button until you add one."
        )}
      </p>
      <span className="flex flex-wrap items-center gap-5">
        <label className={secondaryBtn}>
          {pending ? "Working…" : hasPdf ? "Replace PDF" : "Upload PDF"}
          <input
            type="file"
            accept="application/pdf"
            disabled={pending}
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) upload(f);
            }}
          />
        </label>
        {hasPdf && (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (!confirm("Remove the résumé PDF from the site?")) return;
              const f = new FormData();
              f.set("csrf", csrf);
              start(async () => done(await deleteResumeAction(f).catch(() => FAILED), "Removed."));
            }}
            className={dangerBtn}
          >
            Remove PDF
          </button>
        )}
        <span role="status" className="text-[15px]">
          {status}
        </span>
      </span>
      <p className="text-ink/70 m-0 text-[14px]">PDF only, up to 4 MB.</p>
    </div>
  );
}
