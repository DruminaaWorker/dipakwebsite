export const inputClass =
  "border-ink/30 focus:border-accent aria-[invalid=true]:border-accent w-full border bg-transparent px-3 py-2.5 text-[16px] outline-none";

/** Label + control + hint + error. The control must use id={name} and fieldProps(name, ...) for ARIA wiring. */
export default function FormField({
  label,
  name,
  hint,
  error,
  children,
}: {
  label: string;
  name: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="mono-label">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${name}-hint`} className="m-0 text-[14px] opacity-70">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="text-accent m-0 text-[14px]">
          {error}
        </p>
      )}
    </div>
  );
}

export const fieldProps = (name: string, error?: string, hint?: string) => ({
  id: name,
  name,
  "aria-invalid": error ? true : undefined,
  "aria-describedby":
    [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ") || undefined,
});
