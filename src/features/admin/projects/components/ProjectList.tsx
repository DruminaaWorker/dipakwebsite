"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { withCsrf } from "@/features/admin/media/schema";
import {
  Badge,
  Empty,
  cardClass,
  chipClass,
  secondaryBtn,
  useFeedback,
  type Toast,
} from "@/features/admin/shared/ui";
import type { ProjectRow } from "../schema";
import {
  deleteProjectAction,
  duplicateProjectAction,
  featureProjectAction,
  reorderProjectsAction,
  restoreProjectAction,
} from "../server/actions";

type Show = "all" | ProjectRow["status"];
const CHIPS: [Show, string][] = [
  ["all", "All"],
  ["published", "Published"],
  ["draft", "Drafts"],
];

const FAILED: Toast = { text: "That didn’t work. Reload the page and try again.", error: true };
const rowBtn = `${secondaryBtn} min-h-[30px] rounded-md px-2.5 py-1 text-[12px]`;
const arrow =
  "border-line-strong hover:border-muted flex h-5 w-6 cursor-pointer items-center justify-center rounded border text-[10px] disabled:cursor-default disabled:opacity-30";

function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
}

export default function ProjectList({
  rows,
  csrf,
  show: initialShow,
}: {
  rows: ProjectRow[];
  csrf: string;
  show: Show;
}) {
  const { confirm, toast } = useFeedback();
  const [show, setShow] = useState(initialShow);
  const [dragging, setDragging] = useState<number | null>(null);
  // Actions are awaited directly rather than in a transition: Next 15.5 often left
  // a transition pending until the next keystroke. Row actions return the new list.
  const [pending, setPending] = useState(false);
  const [fresh, setFresh] = useState<ProjectRow[] | null>(null);
  // The order being dragged or saved.
  const [order, setOrder] = useState<ProjectRow[] | null>(null);
  const [seen, setSeen] = useState(rows);
  if (rows !== seen) {
    setSeen(rows);
    setFresh(null);
    setOrder(null);
  }
  const list = order ?? fresh ?? rows;
  const shown = show === "all" ? list : list.filter((r) => r.status === show);

  const save = (next: ProjectRow[]) => {
    setOrder(next);
    setPending(true);
    const form = withCsrf(csrf);
    for (const r of next) form.append("id", r.id);
    void reorderProjectsAction(form)
      .catch(() => false)
      .then((ok) => {
        setPending(false);
        if (ok) return;
        setOrder(null);
        toast(FAILED);
      });
  };

  const run = (
    action: (form: FormData) => Promise<ProjectRow[] | false>,
    fields: Record<string, string>,
    done: Toast,
  ) => {
    setPending(true);
    void action(withCsrf(csrf, fields))
      .catch(() => false as const)
      .then((next) => {
        setPending(false);
        if (next) {
          setFresh(next);
          setOrder(null);
        }
        toast(next ? done : FAILED);
      });
  };

  const remove = async (r: ProjectRow) => {
    const ok = await confirm({
      title: `Delete “${r.name}”?`,
      body: "It moves to the Trash and comes off the live site. You can restore it for 30 days.",
      label: "Move to Trash",
    });
    if (!ok) return;
    const undo = () => run(restoreProjectAction, { id: r.id }, { text: "Restored" });
    run(deleteProjectAction, { id: r.id }, { text: `“${r.name}” moved to Trash`, undo });
  };

  if (!list.length) return <Empty>No projects yet. Click “New project” to add one.</Empty>;

  return (
    <div className="flex flex-col gap-5">
      <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-1.5">
        {CHIPS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={show === key}
            onClick={() => setShow(key)}
            className={chipClass}
          >
            {label}
            <span className="opacity-60">
              {key === "all" ? rows.length : rows.filter((r) => r.status === key).length}
            </span>
          </button>
        ))}
      </div>
      {!shown.length && <Empty>No projects match this filter.</Empty>}
      {shown.length > 0 && (
        <ol className={`${cardClass} divide-line m-0 list-none divide-y p-0`}>
          {shown.map((r, i) => (
            <li
              key={r.id}
              draggable={show === "all" && !pending}
              onDragStart={() => setDragging(i)}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragging === null || dragging === i) return;
                setOrder(move(list, dragging, i));
                setDragging(i);
              }}
              onDragEnd={() => {
                setDragging(null);
                if (order?.some((x, j) => x.id !== rows[j]?.id)) save(order);
              }}
              className={`flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5 ${show === "all" ? "cursor-grab" : ""} ${dragging === i ? "opacity-50" : ""}`}
            >
              <span className="flex items-center gap-2.5">
                {show === "all" && (
                  <span className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      className={arrow}
                      disabled={i === 0 || pending}
                      onClick={() => save(move(list, i, i - 1))}
                      aria-label={`Move ${r.name} up`}
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      className={arrow}
                      disabled={i === list.length - 1 || pending}
                      onClick={() => save(move(list, i, i + 1))}
                      aria-label={`Move ${r.name} down`}
                    >
                      ▼
                    </button>
                  </span>
                )}
                <span className="text-faint w-[18px] font-mono text-[11px]">
                  {String(list.indexOf(r) + 1).padStart(2, "0")}
                </span>
                <span className="border-line bg-ink/5 relative h-11 w-16 shrink-0 overflow-hidden rounded-md border">
                  {r.src && (
                    <Image
                      src={r.src}
                      alt=""
                      fill
                      sizes="64px"
                      draggable={false}
                      className="object-cover"
                    />
                  )}
                </span>
              </span>
              <span className="flex min-w-0 flex-[1_1_200px] flex-col gap-1">
                <span className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/projects/${r.id}`}
                    className="hover:text-accent text-[15px] font-medium"
                  >
                    {r.name}
                  </Link>
                  <Badge tone={r.status === "published" ? "good" : "plain"}>
                    {r.status === "published" ? "Published" : "Draft"}
                  </Badge>
                </span>
                <span className="text-faint font-mono text-[11px] break-words">
                  /work/{r.slug} · {r.year} · edited {r.edited}
                </span>
              </span>
              <span className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={pending}
                  aria-pressed={r.featured}
                  onClick={() =>
                    run(
                      featureProjectAction,
                      { id: r.id, featured: r.featured ? "0" : "1" },
                      { text: r.featured ? "Removed from featured" : "Featured" },
                    )
                  }
                  className={`${rowBtn} aria-pressed:text-accent`}
                >
                  {r.featured ? "★ Featured" : "☆ Feature"}
                </button>
                <a
                  href={`/api/admin/preview?slug=${r.slug}`}
                  target="_blank"
                  rel="noopener"
                  className={rowBtn}
                >
                  Preview
                </a>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    run(duplicateProjectAction, { id: r.id }, { text: "Duplicated as a draft" })
                  }
                  className={rowBtn}
                >
                  Duplicate
                </button>
                <Link href={`/admin/projects/${r.id}`} className={rowBtn}>
                  Edit
                </Link>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => remove(r)}
                  className={`${rowBtn} text-danger! hover:border-danger`}
                >
                  Delete
                </button>
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
