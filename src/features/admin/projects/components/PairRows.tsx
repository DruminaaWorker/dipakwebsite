"use client";

import { useRef, useState } from "react";
import { inputClass } from "@/features/admin/shared/ui";

const small = "mono-label hover:text-accent cursor-pointer py-1 text-[12px]";

/** Editable "label / text" rows, posted as parallel `<name>.label` and `<name>.text` fields. */
export default function PairRows({
  name,
  legend,
  labelHint,
  initial,
  error,
}: {
  name: string;
  legend: string;
  labelHint: string;
  initial: [string, string][];
  error?: string;
}) {
  const next = useRef(0);
  const row = (pair: [string, string]) => ({ key: next.current++, pair });
  const [rows, setRows] = useState(() =>
    (initial.length ? initial : [["", ""] as [string, string]]).map(row),
  );

  return (
    <fieldset
      className="flex flex-col gap-3 border-0 p-0"
      aria-describedby={error ? `${name}-error` : undefined}
    >
      <legend className="mono-label mb-2">{legend}</legend>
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
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => setRows((r) => r.filter((x) => x.key !== key))}
            className={small}
            aria-label={`Remove ${legend} row ${i + 1}`}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => setRows((r) => [...r, row(["", ""])])}
        className={`${small} w-max`}
      >
        + Add row
      </button>
      {error && (
        <p id={`${name}-error`} className="text-accent m-0 text-[14px]">
          {error}
        </p>
      )}
    </fieldset>
  );
}
