"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { restoreTrashAction } from "@/features/admin/audit/server/actions";
import { timeAgo } from "@/features/admin/shared/time";
import {
  PageHeader,
  cardClass,
  inputClass,
  primaryBtn,
  secondaryBtn,
  useFeedback,
  useUnsavedGuard,
} from "@/features/admin/shared/ui";
import { ACCEPT, withCsrf, type ActionResult, type MediaItem, type MediaState } from "../schema";
import {
  assignSlotAction,
  deleteMediaAction,
  listMediaAction,
  updateMediaAction,
} from "../server/actions";
import { uploadImage } from "../upload";
import FocalPicker from "./FocalPicker";

export type Place = { slot: string; label: string };
type Failed = { name: string; reason: string };

const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };
const small = "min-h-[34px] px-3 py-1 text-[12.5px]";
const size = (b: number) =>
  b < 1024 * 1024 ? `${Math.round(b / 1024)} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`;
export const nameOf = (m: Pick<MediaItem, "name" | "alt">) => m.name || m.alt || "Untitled image";
const used = (n: number) => (n ? `Used in ${n} ${n === 1 ? "place" : "places"}` : "Not used");

function Detail({
  item,
  places,
  assigned,
  csrf,
  onChanged,
  onClose,
  onDirty,
}: {
  item: MediaItem;
  places: Place[];
  assigned: Record<string, string>;
  csrf: string;
  /** Reload the library; resolves once it is shown. */
  onChanged: () => Promise<void>;
  onClose: () => void;
  onDirty: (dirty: boolean) => void;
}) {
  const { confirm, toast } = useFeedback();
  const [alt, setAlt] = useState(item.alt);
  const [focal, setFocal] = useState({ x: item.focalX, y: item.focalY });
  const [busy, setBusy] = useState(false);
  const dirty = alt.trim() !== item.alt || focal.x !== item.focalX || focal.y !== item.focalY;
  useUnsavedGuard(dirty);
  useEffect(() => onDirty(dirty), [dirty, onDirty]);
  const name = nameOf(item);
  // Project images are set on each project's page; here they are listed only.
  const projectUses = item.usedIn.filter((_, i) => item.slots[i].startsWith("project:"));

  const run = async (fn: () => Promise<ActionResult>, done: string) => {
    setBusy(true);
    const r = await fn().catch(() => FAILED);
    if (r.ok) await onChanged();
    setBusy(false);
    toast(r.ok ? { text: done } : { text: r.error, error: true });
    return r.ok;
  };

  const replace = async (file: File) => {
    const ok = await confirm({
      title: `Replace ${name}?`,
      body: `${file.name} will take its place everywhere it’s used. The old file is deleted permanently and won’t go to the Trash.`,
      label: "Replace",
    });
    if (ok) run(() => uploadImage(csrf, file, item.id), "Image replaced everywhere it’s used");
  };

  const remove = async () => {
    if (item.usedIn.length)
      return confirm({
        title: "This image is in use",
        body: "Remove it from these places before deleting it:",
        items: item.usedIn,
        label: "OK",
        notice: true,
      });
    const ok = await confirm({
      title: `Delete ${name}?`,
      body: "It moves to the Trash. You can restore it for 30 days.",
      label: "Move to Trash",
    });
    if (!ok) return;
    setBusy(true);
    const r = await deleteMediaAction(withCsrf(csrf, { id: item.id })).catch(() => FAILED);
    if (!r.ok) {
      setBusy(false);
      return toast({ text: r.error, error: true });
    }
    onClose();
    await onChanged();
    toast({
      text: `${name} moved to Trash`,
      undo: async () => {
        const back = await restoreTrashAction(withCsrf(csrf, { kind: "media", id: item.id })).catch(
          () => FAILED,
        );
        if (back.ok) await onChanged();
        toast(back.ok ? { text: "Restored" } : { text: back.error, error: true });
      },
    });
  };

  return (
    <section aria-label={`Edit ${name}`} className={`${cardClass} flex flex-col overflow-hidden`}>
      <FocalPicker
        src={item.src}
        width={item.width}
        height={item.height}
        x={focal.x}
        y={focal.y}
        onChange={(x, y) => setFocal({ x, y })}
      />
      <div className="flex flex-col gap-3.5 p-4">
        <div className="flex items-start justify-between gap-2.5">
          <span className="flex min-w-0 flex-col gap-1">
            <h2 className="m-0 text-[14px] font-medium [overflow-wrap:anywhere]">{name}</h2>
            <span suppressHydrationWarning className="text-faint font-mono text-[11px]">
              {item.width}×{item.height} · {size(item.bytes)} · uploaded {timeAgo(item.createdAt)}
            </span>
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`${secondaryBtn} size-7 min-h-0 shrink-0 p-0`}
          >
            ×
          </button>
        </div>
        <label className="text-muted flex flex-col gap-1.5 text-[12px]">
          Alt text
          <textarea
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            rows={2}
            maxLength={300}
            placeholder="Describe what’s in the image"
            className={`${inputClass} text-ink ${alt.trim() ? "" : "border-warning"}`}
          />
        </label>
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0" disabled={busy}>
          <legend className="text-muted mb-2 text-[12px]">Appears in</legend>
          {places.map((p) => {
            const here = assigned[p.slot] === item.id;
            const other = !here && !!assigned[p.slot];
            return (
              <label key={p.slot} className="flex items-center gap-2.5 text-[13px]">
                <input
                  type="checkbox"
                  checked={here}
                  onChange={(e) =>
                    run(
                      () =>
                        assignSlotAction(
                          withCsrf(csrf, {
                            slot: p.slot,
                            mediaId: e.target.checked ? item.id : "",
                          }),
                        ),
                      e.target.checked ? `Now shown in ${p.label}` : `Removed from ${p.label}`,
                    )
                  }
                  className="accent-accent size-4"
                />
                <span>
                  {p.label}
                  {other && <span className="text-faint"> · replaces the image there now</span>}
                </span>
              </label>
            );
          })}
          {projectUses.map((u) => (
            <p key={u} className="text-muted m-0 flex items-center gap-2.5 text-[13px]">
              <span
                aria-hidden="true"
                className="bg-line-strong flex size-4 items-center justify-center rounded text-[11px]"
              >
                ✓
              </span>
              {u}
            </p>
          ))}
          {projectUses.length > 0 && (
            <p className="text-faint m-0 text-[12px]">
              Project images are changed on each project.
            </p>
          )}
        </fieldset>
        <div className="border-line flex flex-wrap gap-2 border-t pt-3.5">
          <button
            type="button"
            disabled={busy || !dirty}
            onClick={() =>
              run(
                () =>
                  updateMediaAction(
                    withCsrf(csrf, {
                      id: item.id,
                      alt,
                      focalX: String(focal.x),
                      focalY: String(focal.y),
                    }),
                  ),
                "Image details saved",
              )
            }
            className={`${primaryBtn} ${small}`}
          >
            Save
          </button>
          <label className={`${secondaryBtn} ${small} has-disabled:opacity-60`}>
            Replace
            <input
              type="file"
              accept={ACCEPT.join(",")}
              disabled={busy}
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) replace(f);
              }}
            />
          </label>
          <button
            type="button"
            disabled={busy}
            onClick={remove}
            className={`${secondaryBtn} ${small} text-danger! ml-auto`}
          >
            Delete
          </button>
        </div>
      </div>
    </section>
  );
}

/** The image library: upload, a grid, and a detail panel for the selected image. */
export default function MediaManager({
  initial,
  places,
  csrf,
}: {
  initial: MediaState;
  places: Place[];
  csrf: string;
}) {
  const { toast } = useFeedback();
  const [state, setState] = useState(initial);
  const [selected, setSelected] = useState<string | null>(null);
  const [failed, setFailed] = useState<Failed[]>([]);
  const [uploading, setUploading] = useState(0);
  const [over, setOver] = useState(false);
  const [editing, setEditing] = useState(false);
  const onDirty = useCallback((d: boolean) => setEditing(d), []);
  const { confirm } = useFeedback();
  const select = async (id: string | null) => {
    const leave =
      !editing ||
      (await confirm({
        title: "Discard your changes?",
        body: "The alt text or focal point you changed on this image isn’t saved.",
        label: "Discard changes",
      }));
    if (leave) setSelected(id);
  };
  const item = state.items.find((m) => m.id === selected);

  const reload = async () => {
    const next = await listMediaAction(withCsrf(csrf)).catch(() => null);
    if (next) setState(next);
    else toast({ text: "Couldn’t reload the images. Reload the page.", error: true });
  };

  const upload = async (files: File[]) => {
    if (!files.length) return;
    setFailed([]);
    setUploading(files.length);
    const added: string[] = [];
    const errs: Failed[] = [];
    for (const f of files) {
      const r = await uploadImage(csrf, f);
      if (r.ok) added.push(r.id);
      else errs.push({ name: f.name, reason: r.error });
      setUploading((n) => n - 1);
    }
    if (added.length) {
      await reload();
      setSelected(added[0]);
      toast({
        text: `Uploaded ${added.length} ${added.length === 1 ? "image" : "images"}. Add alt text next.`,
      });
    }
    setFailed(errs);
  };

  const picker = (label: string, className: string) => (
    <label className={className}>
      {label}
      <input
        type="file"
        multiple
        accept={ACCEPT.join(",")}
        disabled={uploading > 0}
        className="sr-only"
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          upload(files);
        }}
      />
    </label>
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Images"
        note="JPG, PNG, WebP or AVIF, up to 10 MB. Project images are set on each project."
      >
        {picker(
          uploading ? "Uploading…" : "Upload images",
          `${primaryBtn} has-disabled:cursor-wait has-disabled:opacity-60`,
        )}
      </PageHeader>
      {failed.length > 0 && (
        <div
          role="alert"
          className="border-danger/60 bg-danger/10 flex items-start gap-3 rounded-[12px] border px-4 py-3.5"
        >
          <div className="flex flex-1 flex-col gap-1.5">
            <span className="text-[13.5px] font-semibold">
              {failed.length === 1
                ? "1 file wasn’t uploaded"
                : `${failed.length} files weren’t uploaded`}
            </span>
            {failed.map((f, i) => (
              <span key={i} className="text-ink/80 text-[13px] leading-[1.45]">
                <span className="font-mono text-[12px]">{f.name}</span> — {f.reason}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setFailed([])}
            className="text-ink/80 hover:text-ink cursor-pointer text-[12.5px]"
          >
            Dismiss
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-3">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              if (!uploading) upload([...e.dataTransfer.files]);
            }}
            className={`flex flex-wrap items-center justify-center gap-2 rounded-[12px] border-[1.5px] border-dashed px-4 py-[22px] text-center text-[13.5px] ${over ? "border-accent bg-accent/5" : "border-line-strong"} text-ink/70`}
          >
            <span>
              {uploading
                ? `Uploading… ${uploading} left`
                : over
                  ? "Drop to upload"
                  : "Drag images here, or"}
            </span>
            {!uploading && picker("browse files", "text-accent cursor-pointer underline")}
            <span className="text-faint w-full font-mono text-[11px]">
              JPG, PNG, WebP or AVIF · up to 10 MB each
            </span>
          </div>
          {!state.items.length && (
            <div className="border-line-strong flex flex-col gap-2 rounded-[12px] border border-dashed px-5 py-12 text-center">
              <span className="text-[15px] font-medium">No images yet</span>
              <span className="text-muted text-[13px]">
                Upload one to use it as a project cover or on your pages.
              </span>
            </div>
          )}
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3 p-0">
            {state.items.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  aria-pressed={m.id === selected}
                  onClick={() => select(m.id === selected ? null : m.id)}
                  className="border-line bg-surface aria-pressed:border-accent aria-pressed:ring-accent/40 hover:border-muted flex w-full cursor-pointer flex-col overflow-hidden rounded-[10px] border text-left aria-pressed:ring-2"
                >
                  <span className="bg-ink/5 relative block aspect-[4/3] w-full">
                    <Image
                      src={m.src}
                      alt=""
                      fill
                      sizes="200px"
                      className="object-cover"
                      style={{ objectPosition: `${m.focalX}% ${m.focalY}%` }}
                    />
                    {!m.alt && (
                      <span className="bg-warning text-paper absolute top-1.5 left-1.5 rounded-full px-1.5 py-px text-[10px] font-semibold">
                        No alt text
                      </span>
                    )}
                  </span>
                  <span className="flex flex-col gap-1 px-2.5 py-2">
                    <span className="truncate text-[12.5px]">{nameOf(m)}</span>
                    <span
                      className={`font-mono text-[10.5px] ${m.slots.length ? "text-accent" : "text-faint"}`}
                    >
                      {used(m.slots.length)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {/* On narrow screens the open image comes first, so it isn't below a long grid. */}
        <div className={item ? "order-first lg:order-none" : ""}>
          {item ? (
            <Detail
              // A new file, or saved details, start the panel from the stored values.
              key={`${item.id}:${item.src}:${item.alt}:${item.focalX}:${item.focalY}`}
              item={item}
              places={places}
              assigned={state.assigned}
              csrf={csrf}
              onChanged={reload}
              onClose={() => setSelected(null)}
              onDirty={onDirty}
            />
          ) : (
            <p className="border-line-strong text-muted m-0 rounded-[12px] border border-dashed px-[18px] py-7 text-[13px] leading-[1.5]">
              Select an image to edit its alt text, focal point and where it appears.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
