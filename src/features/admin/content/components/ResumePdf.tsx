"use client";

import { useState } from "react";
import { withCsrf } from "@/features/admin/media/schema";
import { timeAgo } from "@/features/admin/shared/time";
import {
  cardClass,
  h2Class,
  quietBtn,
  secondaryBtn,
  useFeedback,
} from "@/features/admin/shared/ui";
import type { ActionResult } from "../schema";
import { deleteResumeAction } from "../server/actions";

const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };
const MAX = 4 * 1024 * 1024;
const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
const size = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : mb(bytes);

type Info = { bytes: number; updatedAt: Date } | null;

export default function ResumePdf({ info: initial, csrf }: { info: Info; csrf: string }) {
  const { confirm, toast } = useFeedback();
  const [info, setInfo] = useState(initial);
  const [busy, setBusy] = useState(false);

  const upload = async (file: File) => {
    // Checked here too, so a wrong file gets a clear answer before a 4 MB upload.
    if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name))
      return toast({ text: `${file.name} isn’t a PDF. Choose a PDF file.`, error: true });
    if (file.size > MAX)
      return toast({ text: `${file.name} is ${mb(file.size)}. The limit is 4 MB.`, error: true });
    setBusy(true);
    const body = withCsrf(csrf);
    body.set("file", file);
    const res = await fetch("/api/admin/resume", { method: "POST", body }).catch(() => null);
    const r = ((await res?.json().catch(() => null)) as ActionResult | null) ?? FAILED;
    setBusy(false);
    if (!r.ok) return toast({ text: r.error, error: true });
    setInfo({ bytes: file.size, updatedAt: new Date() });
    toast({ text: "Résumé PDF updated. The Download button uses it now." });
  };

  const remove = async () => {
    const ok = await confirm({
      title: "Remove the résumé PDF?",
      body: "It comes off the site and is deleted for good. It doesn’t go to the Trash.",
      label: "Remove PDF",
    });
    if (!ok) return;
    setBusy(true);
    const r = await deleteResumeAction(withCsrf(csrf)).catch(() => FAILED);
    setBusy(false);
    if (!r.ok) return toast({ text: r.error, error: true });
    setInfo(null);
    toast({ text: "Résumé PDF removed. The Download button is hidden." });
  };

  return (
    <section
      aria-labelledby="resume-pdf"
      className={`${cardClass} flex flex-wrap items-center gap-3.5 p-4`}
    >
      <span
        aria-hidden="true"
        className="border-line-strong text-muted flex h-[54px] w-11 shrink-0 items-end justify-center rounded-md border pb-1.5 font-mono text-[9px]"
      >
        PDF
      </span>
      <span className="flex min-w-0 flex-[1_1_200px] flex-col gap-1">
        <h2 id="resume-pdf" className={h2Class}>
          {info ? (
            <a
              href="/resume/resume.pdf"
              target="_blank"
              rel="noopener"
              className="hover:text-accent"
            >
              resume.pdf
            </a>
          ) : (
            "No résumé PDF"
          )}
        </h2>
        <span suppressHydrationWarning className="text-faint font-mono text-[11px]">
          {info
            ? `${size(info.bytes)} · uploaded ${timeAgo(info.updatedAt)}`
            : "The résumé page hides its Download button until you add one."}
        </span>
      </span>
      <span className="flex flex-wrap items-center gap-2">
        {info && (
          <button
            type="button"
            disabled={busy}
            onClick={remove}
            className={`${quietBtn} text-danger!`}
          >
            Remove
          </button>
        )}
        <label className={`${secondaryBtn} has-disabled:cursor-wait has-disabled:opacity-60`}>
          {busy ? "Working…" : info ? "Replace PDF" : "Upload PDF"}
          <input
            type="file"
            accept="application/pdf,.pdf"
            disabled={busy}
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) upload(f);
            }}
          />
        </label>
      </span>
      <p className="text-faint m-0 w-full text-[12px]">PDF only, up to 4 MB.</p>
    </section>
  );
}
