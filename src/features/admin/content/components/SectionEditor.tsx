"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { inputClass } from "@/features/admin/shared/ui";
import type { ActionResult } from "../schema";
import { saveSectionAction } from "../server/actions";

type Json = string | boolean | Json[] | { [k: string]: Json };

const LABELS: Record<string, string> = {
  keys: "Highlighted words (each must appear in the text)",
  desc: "Description",
  front: "Front text",
  how: "How it works",
  icon: "Icon: truck, clock, chart, smile, cash or signpost",
  aspect: "Aspect ratio, e.g. 4 / 5",
  href: "Link, e.g. /work",
  visible: "Show on the site",
  id: "Section",
};
const labelFor = (k: string) => LABELS[k] ?? k[0].toUpperCase() + k.slice(1);
const small = "mono-label hover:text-accent cursor-pointer text-[12px] disabled:opacity-30";
const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };

/** Empty value with the same shape, for a new list item. */
function blank(shape: Json): Json {
  if (typeof shape === "string") return "";
  if (typeof shape === "boolean") return true;
  if (Array.isArray(shape)) return shape.length ? [blank(shape[0])] : [];
  return Object.fromEntries(Object.entries(shape).map(([k, v]) => [k, blank(v)]));
}

function move<T>(a: T[], i: number, j: number) {
  const b = [...a];
  [b[i], b[j]] = [b[j], b[i]];
  return b;
}

function Field({
  value,
  shape,
  label,
  name,
  fixed,
  onChange,
}: {
  value: Json;
  shape: Json | undefined;
  label: string;
  name?: string;
  fixed: boolean;
  onChange: (v: Json) => void;
}) {
  if (typeof value === "string") {
    // Ids pick which block a row controls; changing them would only fail validation.
    if (name === "id")
      return (
        <p className="m-0">
          <span className="mono-label text-[12px] opacity-70">{label}: </span>
          {value}
        </p>
      );
    return (
      <label className="mono-label flex flex-col gap-2 text-[12px]">
        {label}
        <textarea
          value={value}
          rows={Math.min(8, Math.max(1, Math.ceil(value.length / 80)))}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} font-sans normal-case`}
        />
      </label>
    );
  }
  if (typeof value === "boolean")
    return (
      <label className="mono-label flex items-center gap-2 text-[12px]">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
        {label}
      </label>
    );
  if (Array.isArray(value)) {
    const item = (Array.isArray(shape) ? shape[0] : undefined) ?? value[0];
    return (
      <fieldset className="border-ink/20 m-0 flex flex-col gap-3 border p-4">
        <legend className="mono-label px-1 text-[12px]">{label}</legend>
        <ol className="m-0 flex list-none flex-col gap-4 p-0">
          {value.map((v, i) => (
            <li key={i} className="flex flex-col gap-2">
              <Field
                value={v}
                shape={item}
                label={`${label} ${i + 1}`}
                fixed={fixed}
                onChange={(nv) => onChange(value.map((x, j) => (j === i ? nv : x)))}
              />
              <span className="flex gap-4">
                <button type="button" disabled={i === 0} onClick={() => onChange(move(value, i, i - 1))} className={small}>
                  ↑ Up
                </button>
                <button
                  type="button"
                  disabled={i === value.length - 1}
                  onClick={() => onChange(move(value, i, i + 1))}
                  className={small}
                >
                  ↓ Down
                </button>
                {!fixed && (
                  <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className={small}>
                    Remove
                  </button>
                )}
              </span>
            </li>
          ))}
        </ol>
        {!fixed && item !== undefined && (
          <button type="button" onClick={() => onChange([...value, blank(item)])} className={`${small} w-max`}>
            + Add
          </button>
        )}
      </fieldset>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {Object.entries(value).map(([k, v]) => (
        <Field
          key={k}
          name={k}
          value={v}
          shape={shape && typeof shape === "object" && !Array.isArray(shape) ? shape[k] : undefined}
          label={labelFor(k)}
          fixed={fixed}
          onChange={(nv) => onChange({ ...value, [k]: nv })}
        />
      ))}
    </div>
  );
}

/** Edits any content section; the server validates the whole value with the section's schema. */
export default function SectionEditor({
  sectionKey,
  title,
  initial,
  shape,
  fixed,
  csrf,
}: {
  sectionKey: string;
  title: string;
  initial: Json;
  shape: Json;
  fixed: boolean;
  csrf: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [status, setStatus] = useState("");
  const [pending, start] = useTransition();

  const save = () =>
    start(async () => {
      const f = new FormData();
      f.set("csrf", csrf);
      f.set("key", sectionKey);
      f.set("data", JSON.stringify(value));
      const r = await saveSectionAction(f).catch(() => FAILED);
      setStatus(r.ok ? "Saved. The site updates within seconds." : r.error);
      if (r.ok) router.refresh();
    });

  return (
    <div className="flex max-w-[880px] flex-col gap-6">
      <Field value={value} shape={shape} label={title} fixed={fixed} onChange={setValue} />
      <span className="flex flex-wrap items-center gap-5">
        <button
          type="button"
          disabled={pending}
          onClick={save}
          className="mono-label bg-ink text-paper hover:bg-accent hover:text-ink cursor-pointer px-4 py-3 text-[13px] disabled:opacity-40"
        >
          {pending ? "Saving…" : "Save"}
        </button>
        <span role="status" className="mono-label text-[12px]">
          {status}
        </span>
      </span>
    </div>
  );
}
