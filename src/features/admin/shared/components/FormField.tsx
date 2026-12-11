export const inputClass =
  "border-ink/25 focus:border-ink aria-[invalid=true]:border-danger w-full border bg-white px-3 py-2.5 text-[16px] text-ink";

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
      <label htmlFor={name} className="text-[15px] font-medium">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${name}-hint`} className="text-ink/70 m-0 text-[14px]">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="text-danger m-0 text-[14px]">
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
