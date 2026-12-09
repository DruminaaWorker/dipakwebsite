"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { inputClass } from "@/features/admin/shared/ui";
import { withCsrf, type ActionResult, type MediaItem } from "../schema";
import { deleteMediaAction, updateMediaAction } from "../server/actions";
import FocalPicker from "./FocalPicker";
import UploadButton from "./UploadButton";

const btn = "mono-label hover:text-accent cursor-pointer text-[12px] disabled:opacity-40";
const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };

function MediaCard({ item, csrf }: { item: MediaItem; csrf: string }) {
  const router = useRouter();
  const [focal, setFocal] = useState({ x: item.focalX, y: item.focalY });
  const [status, setStatus] = useState("");
  const [pending, start] = useTransition();
  const used = item.usedIn.length > 0;

  const run = (fn: () => Promise<ActionResult>, done: string) =>
    start(async () => {
      const r = await fn().catch(() => FAILED);
      setStatus(r.ok ? done : r.error);
      if (r.ok) router.refresh();
    });

  return (
    <li className="flex flex-col gap-3">
      <FocalPicker
        src={item.src}
        width={item.width}
        height={item.height}
        x={focal.x}
        y={focal.y}
        onChange={(x, y) => setFocal({ x, y })}
      />
      <span className="mono-label text-[12px] opacity-70">
        {item.width}×{item.height} · {used ? `Used in: ${item.usedIn.join(", ")}` : "Not used"}
      </span>
      <form
        action={(f) => run(() => updateMediaAction(f), "Saved.")}
        className="flex flex-col gap-2"
      >
        <input type="hidden" name="csrf" value={csrf} />
        <input type="hidden" name="id" value={item.id} />
        <input type="hidden" name="focalX" value={focal.x} />
        <input type="hidden" name="focalY" value={focal.y} />
        <label className="mono-label flex flex-col gap-2 text-[12px]">
          Alt text (what the image shows)
          <input name="alt" defaultValue={item.alt} maxLength={300} className={inputClass} />
        </label>
        <button type="submit" disabled={pending} className={`${btn} w-max`}>
          Save alt text and focus
        </button>
      </form>
      <span className="flex flex-wrap items-center gap-5">
        <UploadButton csrf={csrf} replaceId={item.id} label="Replace file" />
        <button
          type="button"
          disabled={used || pending}
          title={used ? "Remove it from the places it's used first." : undefined}
          onClick={() =>
            confirm("Delete this image? It can be restored from the trash for 30 days.") &&
            run(() => deleteMediaAction(withCsrf(csrf, { id: item.id })), "Deleted.")
          }
          className={btn}
        >
          Delete
        </button>
      </span>
      <p aria-live="polite" className="mono-label m-0 min-h-[1.5em] text-[12px]">
        {status}
      </p>
    </li>
  );
}

export default function MediaLibrary({ items, csrf }: { items: MediaItem[]; csrf: string }) {
  if (!items.length) return <p className="m-0">No images yet. Upload one to start.</p>;
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-10 p-0 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((m) => (
        // Keyed by src too, so a replaced file resets the card.
        <MediaCard key={`${m.id}:${m.src}`} item={m} csrf={csrf} />
      ))}
    </ul>
  );
}
