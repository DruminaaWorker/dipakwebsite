"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { withCsrf, type ActionResult, type MediaOption } from "../schema";
import { assignSlotAction } from "../server/actions";
import UploadButton from "./UploadButton";

const btn = "mono-label hover:text-accent cursor-pointer text-[12px] disabled:opacity-40";
const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };

/** One image slot: current thumbnail, choose from the library (or upload), or clear it. */
export default function MediaPicker({
  slot,
  label,
  options,
  current,
  csrf,
}: {
  slot: string;
  label: string;
  options: MediaOption[];
  current?: string;
  csrf: string;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState("");
  const [pending, start] = useTransition();
  const cur = options.find((o) => o.id === current);

  const assign = (mediaId: string) =>
    start(async () => {
      const r = await assignSlotAction(withCsrf(csrf, { slot, mediaId })).catch(() => FAILED);
      setStatus(r.ok ? (mediaId ? "Saved." : "Removed.") : r.error);
      if (r.ok) {
        dialog.current?.close();
        router.refresh();
      }
    });

  return (
    <div className="border-ink/20 flex flex-wrap items-center gap-4 border-t py-3">
      <div className="bg-ink relative size-16 shrink-0 overflow-hidden">
        {cur && <Image src={cur.src} alt="" fill sizes="64px" className="object-cover" />}
      </div>
      <span className="min-w-[160px] flex-1">{label}</span>
      <button
        type="button"
        disabled={pending}
        onClick={() => dialog.current?.showModal()}
        className={btn}
      >
        {cur ? "Change" : "Choose"}
      </button>
      {cur && (
        <button type="button" disabled={pending} onClick={() => assign("")} className={btn}>
          Remove
        </button>
      )}
      <span aria-live="polite" className="mono-label text-[12px]">
        {status}
      </span>
      <dialog
        ref={dialog}
        aria-label={`Choose an image: ${label}`}
        className="bg-paper text-ink m-auto w-[min(900px,92vw)] p-6 backdrop:bg-[rgba(17,17,17,.8)]"
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <UploadButton csrf={csrf} onDone={assign} />
          <button type="button" onClick={() => dialog.current?.close()} className={btn}>
            Close
          </button>
        </div>
        {options.length ? (
          <ul className="m-0 grid list-none grid-cols-3 gap-3 p-0 md:grid-cols-5">
            {options.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => assign(o.id)}
                  aria-label={`Use ${o.alt || "image without alt text"}`}
                  aria-pressed={o.id === current}
                  className="bg-ink aria-pressed:outline-accent relative block aspect-square w-full cursor-pointer overflow-hidden aria-pressed:outline-3"
                >
                  <Image src={o.src} alt="" fill sizes="160px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0">No images yet. Upload one.</p>
        )}
      </dialog>
    </div>
  );
}
