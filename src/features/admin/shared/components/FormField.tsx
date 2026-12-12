export const inputClass =
  "border-line-strong bg-field text-ink placeholder:text-faint focus:border-accent aria-[invalid=true]:border-danger w-full rounded-lg border px-3 py-2 text-[16px] md:text-[14px]";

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
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-muted text-[12px]">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${name}-hint`} className="text-faint m-0 text-[12px]">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="text-danger m-0 text-[13px]">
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
