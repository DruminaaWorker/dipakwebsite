"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { quietBtn, secondaryBtn, useFeedback } from "@/features/admin/shared/ui";
import { withCsrf, type ActionResult, type MediaOption } from "../schema";
import { assignSlotAction, listMediaAction } from "../server/actions";
import { uploadImage } from "../upload";

const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };

/** One image slot: current thumbnail, choose from the library (or upload), or clear it. */
export default function MediaPicker({
  slot,
  label,
  options: initialOptions,
  current: initialCurrent,
  csrf,
}: {
  slot: string;
  label: string;
  options: MediaOption[];
  current?: string;
  csrf: string;
}) {
  const { toast } = useFeedback();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  // Kept here, not refreshed from the server: the answer to each action is enough.
  const [options, setOptions] = useState(initialOptions);
  const [current, setCurrent] = useState(initialCurrent);
  const [busy, setBusy] = useState(false);
  const cur = options.find((o) => o.id === current);

  const assign = async (mediaId: string) => {
    setBusy(true);
    const r = await assignSlotAction(withCsrf(csrf, { slot, mediaId })).catch(() => FAILED);
    setBusy(false);
    if (!r.ok) return toast({ text: r.error, error: true });
    setCurrent(mediaId || undefined);
    dialog.current?.close();
    toast({ text: mediaId ? `${label}: image set` : `${label}: image removed` });
  };

  const upload = async (file: File) => {
    setBusy(true);
    const r = await uploadImage(csrf, file);
    const list = r.ok ? await listMediaAction(withCsrf(csrf)).catch(() => null) : null;
    setBusy(false);
    if (!r.ok) return toast({ text: `${file.name}: ${r.error}`, error: true });
    if (list) setOptions(list.items.map(({ id, src, alt }) => ({ id, src, alt })));
    await assign(r.id);
  };

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
      <div className="bg-ink/10 relative size-14 shrink-0 overflow-hidden rounded-md">
        {cur && <Image src={cur.src} alt="" fill sizes="64px" className="object-cover" />}
      </div>
      <span className="min-w-[120px] flex-1 text-[13px]">{label}</span>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
        className={secondaryBtn}
      >
        {cur ? "Change" : "Choose"}
      </button>
      {cur && (
        <button
          type="button"
          disabled={busy}
          onClick={() => assign("")}
          className={`${quietBtn} text-danger!`}
        >
          Remove
        </button>
      )}
      <dialog
        ref={dialog}
        aria-label={`Choose an image: ${label}`}
        onClose={() => setOpen(false)}
        className="border-line-strong bg-surface text-ink m-auto w-[min(900px,92vw)] rounded-[14px] border p-6 backdrop:bg-black/70"
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <label className={`${secondaryBtn} has-disabled:opacity-60`}>
            {busy ? "Uploading…" : "Upload new image"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={busy}
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) upload(f);
              }}
            />
          </label>
          <button type="button" onClick={() => dialog.current?.close()} className={quietBtn}>
            Close
          </button>
        </div>
        {/* The pictures are only built while the window is open: there is one window per slot. */}
        {!open ? null : options.length ? (
          <ul className="m-0 grid list-none grid-cols-3 gap-3 p-0 md:grid-cols-5">
            {options.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => assign(o.id)}
                  aria-label={`Use ${o.alt || "image without alt text"}`}
                  aria-pressed={o.id === current}
                  className="bg-ink/10 aria-pressed:outline-accent relative block aspect-square w-full cursor-pointer overflow-hidden rounded-md aria-pressed:outline-3"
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
