"use client";

import { useEffect, useRef, useState } from "react";
import { inputClass, quietBtn } from "@/features/admin/shared/ui";

/** Editable "label / text" rows, posted as parallel `<name>.label` and `<name>.text` fields. */
export default function PairRows({
  name,
  legend,
  labelHint,
  initial,
  error,
  onRowsChange,
}: {
  name: string;
  legend: string;
  labelHint: string;
  initial: [string, string][];
  error?: string;
  /** Removing a row fires no input event, so the form is told here. */
  onRowsChange: () => void;
}) {
  const next = useRef(0);
  const row = (pair: [string, string]) => ({ key: next.current++, pair });
  const [rows, setRows] = useState(() =>
    (initial.length ? initial : [["", ""] as [string, string]]).map(row),
  );

  useEffect(() => onRowsChange(), [rows.length, onRowsChange]);

  return (
    <fieldset
      className="flex flex-col gap-3 border-0 p-0"
      aria-describedby={error ? `${name}-error` : undefined}
    >
      <legend className="text-muted mb-2 text-[12px]">{legend}</legend>
      {rows.map(({ key, pair }, i) => (
        <div
          key={key}
          className="grid grid-cols-1 gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]"
        >
          <input
            name={`${name}.label`}
            defaultValue={pair[0]}
            aria-label={`${legend} ${i + 1}: ${labelHint}`}
            placeholder={labelHint}
            className={inputClass}
          />
          <input
            name={`${name}.text`}
            defaultValue={pair[1]}
            aria-label={`${legend} ${i + 1}: description`}
            placeholder="Description"
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => setRows((r) => r.filter((x) => x.key !== key))}
            className={quietBtn}
            aria-label={`Remove ${legend} row ${i + 1}`}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => setRows((r) => [...r, row(["", ""])])}
        className={`${quietBtn} -ml-2.5 w-max`}
      >
        + Add another
      </button>
      {error && (
        <p id={`${name}-error`} className="text-danger m-0 text-[13px]">
          {error}
        </p>
      )}
    </fieldset>
  );
}
