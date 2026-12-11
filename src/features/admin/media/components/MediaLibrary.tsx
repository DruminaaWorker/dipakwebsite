"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  Badge,
  Empty,
  cardClass,
  dangerBtn,
  inputClass,
  quietBtn,
  secondaryBtn,
} from "@/features/admin/shared/ui";
import { withCsrf, type ActionResult, type MediaItem } from "../schema";
import { deleteMediaAction, updateMediaAction } from "../server/actions";
import FocalPicker from "./FocalPicker";
import UploadButton from "./UploadButton";

const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };

function MediaCard({ item, csrf }: { item: MediaItem; csrf: string }) {
  const router = useRouter();
  const [focal, setFocal] = useState({ x: item.focalX, y: item.focalY });
  const [editing, setEditing] = useState(false);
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
    <li className={`${cardClass} flex flex-col`}>
      {editing ? (
        <FocalPicker
          src={item.src}
          width={item.width}
          height={item.height}
          x={focal.x}
          y={focal.y}
          onChange={(x, y) => setFocal({ x, y })}
        />
      ) : (
        <span className="bg-ink/10 relative block aspect-[4/3] overflow-hidden">
          <Image
            src={item.src}
            alt={item.alt}
            fill
            sizes="(min-width: 1024px) 320px, 50vw"
            className="object-cover"
          />
        </span>
      )}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <span className="flex flex-wrap items-center justify-between gap-2">
          <span className="min-w-0 truncate text-[15px]">{item.alt || "No description yet"}</span>
          <Badge tone={used ? "good" : "plain"}>{used ? "In use" : "Not used"}</Badge>
        </span>
        {editing && (
          <>
            <p className="text-ink/70 m-0 text-[14px]">
              Click the most important part of the picture, so it stays visible when the picture is
              cropped.
            </p>
            {used && (
              <p className="text-ink/70 m-0 text-[14px]">Used in: {item.usedIn.join(", ")}</p>
            )}
            <form
              action={(f) => run(() => updateMediaAction(f), "Saved.")}
              className="flex flex-col gap-3"
            >
              <input type="hidden" name="csrf" value={csrf} />
              <input type="hidden" name="id" value={item.id} />
              <input type="hidden" name="focalX" value={focal.x} />
              <input type="hidden" name="focalY" value={focal.y} />
              <label className="flex flex-col gap-1.5 text-[15px] font-medium">
                What the picture shows
                <input
                  name="alt"
                  defaultValue={item.alt}
                  maxLength={300}
                  className={`${inputClass} font-normal`}
                />
              </label>
              <button type="submit" disabled={pending} className={`${secondaryBtn} w-max`}>
                {pending ? "Saving…" : "Save"}
              </button>
            </form>
            <UploadButton csrf={csrf} replaceId={item.id} label="Replace picture" />
          </>
        )}
        <span className="mt-auto -ml-2.5 flex flex-wrap items-center gap-1">
          <button
            type="button"
            aria-expanded={editing}
            onClick={() => setEditing(!editing)}
            className={quietBtn}
          >
            {editing ? "Close" : "Edit"}
          </button>
          <button
            type="button"
            disabled={used || pending}
            title={used ? "Remove it from the places it's used first." : undefined}
            onClick={() =>
              confirm("Delete this image? It can be restored from the trash for 30 days.") &&
              run(() => deleteMediaAction(withCsrf(csrf, { id: item.id })), "Deleted.")
            }
            className={dangerBtn}
          >
            Delete
          </button>
          <span aria-live="polite" className="text-[15px]">
            {status}
          </span>
        </span>
      </div>
    </li>
  );
}

export default function MediaLibrary({ items, csrf }: { items: MediaItem[]; csrf: string }) {
  if (!items.length) return <Empty>No images yet. Click “Upload image” to add one.</Empty>;
  return (
    <ul className="m-0 grid list-none grid-cols-1 items-start gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((m) => (
        // Keyed by src too, so a replaced file resets the card.
        <MediaCard key={`${m.id}:${m.src}`} item={m} csrf={csrf} />
      ))}
    </ul>
  );
}
