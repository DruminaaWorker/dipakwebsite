"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import type { ProjectRow } from "../schema";
import {
  deleteProjectAction,
  duplicateProjectAction,
  reorderProjectsAction,
} from "../server/actions";

const btn = "mono-label hover:text-accent cursor-pointer text-[12px] disabled:opacity-40";

function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
}

export default function ProjectList({ rows, csrf }: { rows: ProjectRow[]; csrf: string }) {
  const [order, setOrder] = useState(rows);
  const [saved, setSaved] = useState(rows);
  const [dragging, setDragging] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [saving, startSaving] = useTransition();

  const save = (next: ProjectRow[]) => {
    setOrder(next);
    startSaving(async () => {
      const form = new FormData();
      form.set("csrf", csrf);
      for (const r of next) form.append("id", r.id);
      const ok = await reorderProjectsAction(form);
      if (ok) setSaved(next);
      else setOrder(saved);
      setStatus(ok ? "Order saved." : "Couldn't save the order. Reload and try again.");
    });
  };

  if (!order.length) return <p className="m-0">No projects yet.</p>;

  return (
    <>
      <p aria-live="polite" className="mono-label m-0 min-h-[1.5em]">
        {saving ? "Saving order…" : status}
      </p>
      <ol className="border-ink/20 m-0 list-none border-b p-0">
        {order.map((r, i) => (
          <li
            key={r.id}
            draggable
            onDragStart={() => setDragging(i)}
            onDragOver={(e) => {
              e.preventDefault();
              if (dragging === null || dragging === i) return;
              setOrder((o) => move(o, dragging, i));
              setDragging(i);
            }}
            onDragEnd={() => {
              setDragging(null);
              if (order.some((x, j) => x.id !== saved[j].id)) save(order);
            }}
            className={`border-ink/20 grid cursor-grab grid-cols-1 items-center gap-3 border-t py-4 md:grid-cols-[auto_minmax(0,1fr)_auto] ${dragging === i ? "opacity-50" : ""}`}
          >
            <span className="flex gap-1">
              <button
                type="button"
                className={btn}
                disabled={i === 0 || saving}
                onClick={() => save(move(order, i, i - 1))}
                aria-label={`Move ${r.name} up`}
              >
                ↑
              </button>
              <button
                type="button"
                className={btn}
                disabled={i === order.length - 1 || saving}
                onClick={() => save(move(order, i, i + 1))}
                aria-label={`Move ${r.name} down`}
              >
                ↓
              </button>
            </span>
            <span className="flex min-w-0 flex-col gap-1">
              <span className="font-display text-[20px] font-semibold tracking-[-.02em]">
                {r.name}
              </span>
              <span className="mono-label text-[12px] opacity-70">
                /work/{r.slug} · {r.year} · {r.status === "published" ? "Published" : "Draft"}
                {r.featured ? " · Featured" : ""}
              </span>
            </span>
            <span className="flex flex-wrap items-center gap-4">
              <Link href={`/admin/projects/${r.id}`} className={btn}>
                Edit
              </Link>
              <a
                href={`/api/admin/preview?slug=${r.slug}`}
                target="_blank"
                rel="noopener"
                className={btn}
              >
                Preview
              </a>
              <form action={duplicateProjectAction}>
                <input type="hidden" name="csrf" value={csrf} />
                <input type="hidden" name="id" value={r.id} />
                <button type="submit" className={btn}>
                  Duplicate
                </button>
              </form>
              <form
                action={deleteProjectAction}
                onSubmit={(e) => {
                  if (
                    !confirm(
                      `Delete “${r.name}”? It leaves the site now and can be restored from the trash.`,
                    )
                  )
                    e.preventDefault();
                }}
              >
                <input type="hidden" name="csrf" value={csrf} />
                <input type="hidden" name="id" value={r.id} />
                <button type="submit" className={btn}>
                  Delete
                </button>
              </form>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}
