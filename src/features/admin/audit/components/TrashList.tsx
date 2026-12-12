"use client";

import Image from "next/image";
import { useState } from "react";
import { withCsrf } from "@/features/admin/media/schema";
import { timeAgo } from "@/features/admin/shared/time";
import { PageHeader, cardClass, secondaryBtn, useFeedback } from "@/features/admin/shared/ui";
import type { TrashItem } from "../server/queries";
import { deleteForeverAction, emptyTrashAction, restoreTrashAction } from "../server/actions";

type Item = TrashItem & { left: number };
const KIND = { project: "Project", media: "Image", message: "Message" };
const FAILED = { ok: false as const, error: "Something went wrong. Nothing was changed." };
const small = "min-h-[30px] rounded-md px-2.5 py-0.5 text-[12px]";

/** Restore, delete for good, or empty everything; each row updates here from the action's reply. */
export default function TrashList({
  initial,
  days,
  csrf,
}: {
  initial: Item[];
  days: number;
  csrf: string;
}) {
  const { confirm, toast } = useFeedback();
  const [items, setItems] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const drop = (it: Item) => setItems((xs) => xs.filter((x) => x.id !== it.id));

  const restore = async (it: Item) => {
    setBusy(it.id);
    const r = await restoreTrashAction(withCsrf(csrf, { kind: it.kind, id: it.id })).catch(
      () => FAILED,
    );
    setBusy(null);
    if (!r.ok) return toast({ text: r.error, error: true });
    drop(it);
    toast({ text: `${KIND[it.kind]} restored` });
  };

  const purge = async (it: Item) => {
    const ok = await confirm({
      title: `Delete “${it.label}” for good?`,
      body: "It can’t be restored after this.",
      label: "Delete forever",
    });
    if (!ok) return;
    setBusy(it.id);
    const r = await deleteForeverAction(withCsrf(csrf, { kind: it.kind, id: it.id })).catch(
      () => FAILED,
    );
    setBusy(null);
    if (!r.ok) return toast({ text: r.error, error: true });
    drop(it);
    toast({ text: "Deleted for good" });
  };

  const empty = async () => {
    const ok = await confirm({
      title: "Empty the trash?",
      body: `All ${items.length} ${items.length === 1 ? "item is" : "items are"} deleted for good. This can’t be undone.`,
      label: "Empty trash",
    });
    if (!ok) return;
    setBusy("all");
    const r = await emptyTrashAction(withCsrf(csrf)).catch(() => FAILED);
    setBusy(null);
    if (!r.ok) return toast({ text: r.error, error: true });
    // An image still placed on a trashed project, or one Cloudinary didn't delete, stays listed.
    const kept = "kept" in r ? (r.kept ?? []) : [];
    setItems((xs) => xs.filter((x) => kept.includes(x.id)));
    toast(
      kept.length
        ? {
            text: `${kept.length} ${kept.length === 1 ? "item" : "items"} couldn’t be deleted. Try again later.`,
            error: true,
          }
        : { text: "Trash emptied" },
    );
  };

  return (
    <div className="flex flex-col gap-[18px]">
      <PageHeader
        title="Trash"
        note={`Deleted projects, images and messages stay here for ${days} days.`}
      >
        {items.length > 0 && (
          <button
            type="button"
            disabled={!!busy}
            onClick={empty}
            className={`${secondaryBtn} text-danger!`}
          >
            Empty trash
          </button>
        )}
      </PageHeader>
      <div className={cardClass}>
        {items.length === 0 ? (
          <div className="flex flex-col gap-2 px-5 py-14 text-center">
            <span className="text-[15px] font-medium">Trash is empty</span>
            <span className="text-muted text-[13px]">Anything you delete shows up here first.</span>
          </div>
        ) : (
          <ul aria-label="Deleted items" className="divide-line m-0 list-none divide-y p-0">
            {items.map((it) => (
              <li
                key={`${it.kind}:${it.id}`}
                className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3"
              >
                <span className="bg-line text-ink/70 flex h-5 w-[72px] items-center justify-center rounded-full text-[11px]">
                  {KIND[it.kind]}
                </span>
                {it.src && (
                  <span className="bg-ink/10 relative size-9 shrink-0 overflow-hidden rounded-md">
                    <Image src={it.src} alt="" fill sizes="36px" className="object-cover" />
                  </span>
                )}
                <span className="flex min-w-0 flex-[1_1_200px] flex-col gap-[3px]">
                  <span className="truncate text-[13.5px]">{it.label}</span>
                  <span
                    suppressHydrationWarning
                    className={`font-mono text-[11px] ${it.left <= 5 ? "text-warning" : "text-faint"}`}
                  >
                    Deleted {timeAgo(it.deletedAt)} · {it.left} {it.left === 1 ? "day" : "days"}{" "}
                    left
                  </span>
                </span>
                <span className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => restore(it)}
                    className={`${secondaryBtn} ${small}`}
                  >
                    {busy === it.id ? "Working…" : "Restore"}
                  </button>
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => purge(it)}
                    className={`${secondaryBtn} ${small} text-danger!`}
                  >
                    Delete forever
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
