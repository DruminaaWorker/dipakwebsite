"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Badge, Empty, cardClass, dangerBtn, quietBtn } from "@/features/admin/shared/ui";
import type { ProjectRow } from "../schema";
import {
  deleteProjectAction,
  duplicateProjectAction,
  reorderProjectsAction,
} from "../server/actions";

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

  if (!order.length) return <Empty>No projects yet. Click “New project” to add one.</Empty>;

  return (
    <div className="flex flex-col gap-2">
      <p aria-live="polite" className="text-ink/70 m-0 min-h-[1.5em] text-[15px]">
        {saving ? "Saving order…" : status}
      </p>
      <ol className={`${cardClass} divide-ink/10 m-0 list-none divide-y p-0`}>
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
            className={`grid cursor-grab grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 px-4 py-4 lg:grid-cols-[auto_minmax(0,1fr)_auto] ${dragging === i ? "opacity-50" : ""}`}
          >
            <span className="flex">
              <button
                type="button"
                className={quietBtn}
                disabled={i === 0 || saving}
                onClick={() => save(move(order, i, i - 1))}
                aria-label={`Move ${r.name} up`}
              >
                ↑
              </button>
              <button
                type="button"
                className={quietBtn}
                disabled={i === order.length - 1 || saving}
                onClick={() => save(move(order, i, i + 1))}
                aria-label={`Move ${r.name} down`}
              >
                ↓
              </button>
            </span>
            <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
              <Link
                href={`/admin/projects/${r.id}`}
                className="hover:text-ink text-[17px] font-medium hover:underline"
              >
                {r.name}
              </Link>
              <span className="text-ink/70 text-[15px]">{r.year}</span>
              <Badge tone={r.status === "published" ? "good" : "plain"}>
                {r.status === "published" ? "Published" : "Draft"}
              </Badge>
              {r.featured && <Badge tone="strong">On home page</Badge>}
            </span>
            <span className="col-start-2 -ml-2.5 flex flex-wrap items-center lg:col-start-3 lg:ml-0">
              <Link href={`/admin/projects/${r.id}`} className={quietBtn}>
                Edit
              </Link>
              <a
                href={`/api/admin/preview?slug=${r.slug}`}
                target="_blank"
                rel="noopener"
                className={quietBtn}
              >
                View
              </a>
              <form action={duplicateProjectAction}>
                <input type="hidden" name="csrf" value={csrf} />
                <input type="hidden" name="id" value={r.id} />
                <button type="submit" className={quietBtn}>
                  Copy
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
                <button type="submit" className={dangerBtn}>
                  Delete
                </button>
              </form>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
