"use client";

import { useCallback, useEffect, useState } from "react";
import { withCsrf } from "@/features/admin/media/schema";
import { timeAgo } from "@/features/admin/shared/time";
import {
  Badge,
  cardClass,
  h2Class,
  inputClass,
  primaryBtn,
  quietBtn,
  secondaryBtn,
  switchClass,
  useFeedback,
  useUnsavedGuard,
} from "@/features/admin/shared/ui";
import { firstText } from "../history";
import type { ActionResult } from "../schema";
import { HOME_LABELS, HOME_SECTIONS } from "../sections";
import { saveSectionAction } from "../server/actions";

type Json = string | boolean | Json[] | { [k: string]: Json };
type Version = { id: string; replacedAt: Date; value: unknown; summary: string };
export type CardData = {
  sectionKey: string;
  title: string;
  value: Json;
  shape: Json;
  fixed: boolean;
  savedAt: Date | null;
  versions: Version[];
  /** The home block this text appears in, if any. */
  homeBlock?: string;
};
type HomeRow = { id: (typeof HOME_SECTIONS)[number]; visible: boolean };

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
const FAILED: ActionResult = { ok: false, error: "Something went wrong. Nothing was saved." };
const small = "min-h-8 px-3 py-1 text-[12.5px]";
const arrow =
  "border-line-strong hover:border-muted flex size-[26px] cursor-pointer items-center justify-center rounded-[5px] border text-[10px] disabled:cursor-default disabled:opacity-30";

const save = (csrf: string, key: string, value: unknown) =>
  saveSectionAction(withCsrf(csrf, { key, data: JSON.stringify(value) })).catch(() => FAILED);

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
  top,
  onChange,
}: {
  value: Json;
  shape: Json | undefined;
  label: string;
  name?: string;
  fixed: boolean;
  /** The section itself: its title is already the card heading. */
  top?: boolean;
  onChange: (v: Json) => void;
}) {
  if (typeof value === "string") {
    // Ids pick which block a row controls; changing them would only fail validation.
    if (name === "id")
      return (
        <p className="m-0 text-[13.5px] font-medium">{value[0].toUpperCase() + value.slice(1)}</p>
      );
    return (
      <label className="text-muted flex flex-col gap-1.5 text-[12px]">
        <span className={top ? "sr-only" : ""}>{label}</span>
        <textarea
          value={value}
          rows={Math.min(8, Math.max(1, Math.ceil(value.length / 80)))}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} text-ink leading-[1.55]`}
        />
      </label>
    );
  }
  if (typeof value === "boolean")
    return (
      <label className="flex items-center gap-2.5 text-[13px]">
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => onChange(e.target.checked)}
          className={switchClass}
        />
        {label}
      </label>
    );
  if (Array.isArray(value)) {
    const item = (Array.isArray(shape) ? shape[0] : undefined) ?? value[0];
    return (
      <fieldset className="m-0 flex min-w-0 flex-col gap-2.5 border-0 p-0">
        <legend className={top ? "sr-only" : "text-muted mb-2 text-[12px]"}>{label}</legend>
        <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
          {value.map((v, i) => (
            <li key={i} className="border-line flex flex-col gap-2.5 rounded-[10px] border p-3">
              <Field
                value={v}
                shape={item}
                // "Highlighted words (each must…) 1" reads as "Highlighted words 1".
                label={`${top ? "Item" : label.replace(/ \(.*\)$/, "")} ${i + 1}`}
                fixed={fixed}
                onChange={(nv) => onChange(value.map((x, j) => (j === i ? nv : x)))}
              />
              <span className="-ml-2 flex flex-wrap gap-1">
                <button
                  type="button"
                  disabled={i === 0}
                  onClick={() => onChange(move(value, i, i - 1))}
                  className={`${quietBtn} ${small}`}
                >
                  ↑ Up
                </button>
                <button
                  type="button"
                  disabled={i === value.length - 1}
                  onClick={() => onChange(move(value, i, i + 1))}
                  className={`${quietBtn} ${small}`}
                >
                  ↓ Down
                </button>
                {!fixed && (
                  <button
                    type="button"
                    onClick={() => onChange(value.filter((_, j) => j !== i))}
                    className={`${quietBtn} ${small} text-danger!`}
                  >
                    Remove
                  </button>
                )}
              </span>
            </li>
          ))}
        </ol>
        {!fixed && item !== undefined && (
          <button
            type="button"
            onClick={() => onChange([...value, blank(item)])}
            className={`${quietBtn} ${small} -ml-2 w-max`}
          >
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

function SectionCard({
  card,
  csrf,
  hidden,
  onDirty,
}: {
  card: CardData;
  csrf: string;
  hidden: boolean;
  onDirty: (key: string, dirty: boolean) => void;
}) {
  const { toast } = useFeedback();
  const [value, setValue] = useState(card.value);
  const [saved, setSaved] = useState(card.value);
  const [savedAt, setSavedAt] = useState(card.savedAt);
  const [versions, setVersions] = useState(card.versions);
  const [history, setHistory] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dirty = JSON.stringify(value) !== JSON.stringify(saved);
  useEffect(() => onDirty(card.sectionKey, dirty), [card.sectionKey, dirty, onDirty]);

  const submit = async () => {
    setBusy(true);
    const r = await save(csrf, card.sectionKey, value);
    setBusy(false);
    if (!r.ok) {
      setError(r.error);
      return toast({ text: "Not saved. See the message on the card.", error: true });
    }
    setError("");
    const replaced: Version = {
      id: `new-${Date.now()}`,
      replacedAt: new Date(),
      value: saved,
      summary: firstText(saved),
    };
    setVersions((v) => [replaced, ...v].slice(0, 10));
    setSaved(value);
    setSavedAt(new Date());
    toast({ text: `${card.title}: saved. The live site is updated.` });
  };

  return (
    <section
      aria-labelledby={`${card.sectionKey}-title`}
      className={`${cardClass} flex flex-col gap-3 p-4 ${dirty ? "border-accent/50" : ""}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h2 id={`${card.sectionKey}-title`} className={h2Class}>
          {card.title}
        </h2>
        {hidden && <Badge tone="plain">Hidden on Home</Badge>}
        {/* "just now" on the server can read "1m ago" in the browser; that's not a real mismatch. */}
        <span suppressHydrationWarning className="text-faint ml-auto font-mono text-[11px]">
          {savedAt ? `saved ${timeAgo(savedAt)}` : "not edited yet"}
        </span>
      </div>
      <Field
        value={value}
        shape={card.shape}
        label={card.title}
        fixed={card.fixed}
        top
        onChange={setValue}
      />
      {error && (
        <p role="alert" className="text-danger m-0 text-[13px]">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-expanded={history}
          onClick={() => setHistory(!history)}
          className={`${quietBtn} ${small} -ml-2`}
        >
          {history ? "Hide history" : "History"} ({versions.length})
        </button>
        {dirty && (
          <span className="ml-auto flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setValue(saved);
                setError("");
              }}
              className={`${secondaryBtn} ${small}`}
            >
              Discard
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={submit}
              className={`${primaryBtn} ${small}`}
            >
              {busy ? "Saving…" : "Save"}
            </button>
          </span>
        )}
      </div>
      {history && (
        <div className="border-line flex flex-col gap-2 border-t pt-2.5">
          {!versions.length && (
            <p className="text-faint m-0 text-[12.5px]">No earlier versions yet.</p>
          )}
          {versions.map((v) => (
            <div key={v.id} className="bg-field flex items-center gap-3 rounded-lg px-2.5 py-2">
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span suppressHydrationWarning className="text-faint font-mono text-[11px]">
                  replaced {timeAgo(v.replacedAt)}
                </span>
                <span className="text-ink/80 truncate text-[12.5px]">{v.summary || "—"}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setValue(structuredClone(v.value) as Json);
                  setHistory(false);
                  toast({ text: "Older version loaded. Save to keep it." });
                }}
                className={`${secondaryBtn} min-h-7 px-2.5 py-0.5 text-[12px]`}
              >
                Restore
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/** Show, hide and reorder the home page blocks. Each change saves at once. */
function HomeSections({
  rows,
  onChange,
  csrf,
}: {
  rows: HomeRow[];
  onChange: (rows: HomeRow[]) => void;
  csrf: string;
}) {
  const { toast } = useFeedback();
  const [busy, setBusy] = useState(false);
  const apply = async (next: HomeRow[], done: string) => {
    const before = rows;
    onChange(next);
    setBusy(true);
    const r = await save(csrf, "home.sections", next);
    setBusy(false);
    if (r.ok) return toast({ text: done });
    onChange(before);
    toast({ text: r.error, error: true });
  };
  return (
    <section aria-labelledby="home-sections" className={`${cardClass} overflow-hidden`}>
      <div className="border-line border-b px-4 py-3.5">
        <h2 id="home-sections" className={h2Class}>
          Home sections
        </h2>
        <p className="text-muted m-0 mt-1 text-[12.5px]">
          Show, hide or reorder what appears on the Home page. Changes go live at once.
        </p>
      </div>
      <ol className="divide-line m-0 list-none divide-y p-0">
        {rows.map((h, i) => (
          <li key={h.id} className="flex items-center gap-3 px-4 py-2.5">
            <span className="flex gap-1">
              <button
                type="button"
                className={arrow}
                disabled={busy || i === 0}
                onClick={() => apply(move(rows, i, i - 1), `${HOME_LABELS[h.id]} moved up`)}
                aria-label={`Move ${HOME_LABELS[h.id]} up`}
              >
                ▲
              </button>
              <button
                type="button"
                className={arrow}
                disabled={busy || i === rows.length - 1}
                onClick={() => apply(move(rows, i, i + 1), `${HOME_LABELS[h.id]} moved down`)}
                aria-label={`Move ${HOME_LABELS[h.id]} down`}
              >
                ▼
              </button>
            </span>
            <label
              htmlFor={`home-${h.id}`}
              className={`flex-1 text-[13.5px] ${h.visible ? "" : "text-muted"}`}
            >
              {HOME_LABELS[h.id]}
            </label>
            <span className="text-faint font-mono text-[11px]">
              {h.visible ? "Shown" : "Hidden"}
            </span>
            <input
              id={`home-${h.id}`}
              type="checkbox"
              checked={h.visible}
              disabled={busy}
              onChange={(e) =>
                apply(
                  rows.map((x) => (x.id === h.id ? { ...x, visible: e.target.checked } : x)),
                  `${HOME_LABELS[h.id]} ${e.target.checked ? "shown" : "hidden"} on Home`,
                )
              }
              className={switchClass}
            />
          </li>
        ))}
      </ol>
    </section>
  );
}

/** A tab of section cards. Each card saves on its own; leaving asks if any card has changes. */
export default function SectionCards({
  cards,
  home,
  csrf,
  children,
}: {
  cards: CardData[];
  home?: HomeRow[];
  csrf: string;
  /** Shown above the cards, e.g. the résumé PDF. */
  children?: React.ReactNode;
}) {
  const [rows, setRows] = useState(home);
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  const onDirty = useCallback(
    (key: string, d: boolean) => setDirty((all) => (all[key] === d ? all : { ...all, [key]: d })),
    [],
  );
  useUnsavedGuard(Object.values(dirty).some(Boolean));
  const hidden = new Set(rows?.filter((r) => !r.visible).map((r) => r.id));
  return (
    <div className="flex flex-col gap-4">
      {rows && <HomeSections rows={rows} onChange={setRows} csrf={csrf} />}
      {children}
      {cards.map((c) => (
        <SectionCard
          key={c.sectionKey}
          card={c}
          csrf={csrf}
          hidden={!!c.homeBlock && hidden.has(c.homeBlock as HomeRow["id"])}
          onDirty={onDirty}
        />
      ))}
    </div>
  );
}
