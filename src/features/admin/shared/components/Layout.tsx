import Link from "next/link";

const button =
  "inline-flex items-center justify-center cursor-pointer text-[13px] transition-colors disabled:cursor-default disabled:opacity-45 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent";
/** The one main action on a screen. */
export const primaryBtn = `${button} bg-accent text-paper hover:bg-ink hover:text-paper min-h-9 rounded-lg px-3.5 py-1.5 font-semibold`;
export const secondaryBtn = `${button} border-line-strong text-ink hover:border-muted hover:text-ink min-h-9 rounded-lg border px-3 py-1.5`;
export const quietBtn = `${button} text-ink/80 hover:bg-ink/5 hover:text-ink rounded-md px-2.5 py-1.5`;
export const dangerBtn = `${button} text-danger hover:bg-danger/10 hover:text-danger rounded-md px-2.5 py-1.5`;
/** A filter pill: a button with aria-pressed. */
export const chipClass = `${button} border-line-strong text-ink/80 hover:border-muted hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper min-h-[30px] gap-1.5 rounded-full border px-3 text-[12.5px]`;

/** A checkbox drawn as an on/off switch. */
export const switchClass =
  "bg-line-strong checked:bg-accent before:bg-paper relative h-[22px] w-[38px] shrink-0 cursor-pointer appearance-none rounded-full transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-[18px] before:rounded-full before:transition-transform checked:before:translate-x-4";

export const cardClass = "border-line bg-surface overflow-hidden rounded-xl border";
export const h2Class = "m-0 text-[13px] font-semibold";
export const rowLink =
  "hover:bg-ink/[.03] hover:text-ink flex items-center gap-4 px-4 py-3 -outline-offset-2";

export function PageHeader({
  title,
  note,
  back,
  children,
}: {
  title: string;
  note?: React.ReactNode;
  back?: { href: string; label: string };
  children?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-3">
      {back && (
        <Link href={back.href} className="text-muted hover:text-ink w-max text-[13px]">
          ← {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="m-0 text-[26px] leading-[1.2] font-semibold tracking-[-.02em] break-words">
          {title}
        </h1>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
      {note && <p className="text-muted m-0 max-w-[640px] text-[14px]">{note}</p>}
    </header>
  );
}

const TONES = {
  good: "bg-accent/14 text-accent",
  strong: "bg-ink text-paper",
  plain: "bg-ink/10 text-ink",
};
export function Badge({
  tone = "plain",
  children,
}: {
  tone?: keyof typeof TONES;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}

export function Notice({ error, children }: { error?: boolean; children: React.ReactNode }) {
  return (
    <p
      role={error ? "alert" : "status"}
      className={`bg-surface m-0 rounded-xl border px-4 py-3 text-[13.5px] ${error ? "border-danger/60 text-danger" : "border-accent/50"}`}
    >
      {children}
    </p>
  );
}

export const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className={`${cardClass} text-muted m-0 px-5 py-12 text-center text-[13px]`}>{children}</p>
);

export function Pager({
  page,
  pages,
  href,
}: {
  page: number;
  pages: number;
  href: (page: number) => string;
}) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center gap-4">
      {page > 1 && (
        <Link href={href(page - 1)} className={secondaryBtn}>
          ← Newer
        </Link>
      )}
      <span className="text-faint font-mono text-[11px]">
        Page {page} of {pages}
      </span>
      {page < pages && (
        <Link href={href(page + 1)} className={secondaryBtn}>
          Older →
        </Link>
      )}
    </nav>
  );
}

/** Shown the moment a link is clicked, while the page's data loads. */
export function Loading() {
  return (
    <div role="status" className="flex flex-col gap-8">
      <span className="sr-only">Loading…</span>
      <div className="bg-ink/10 h-9 w-52 animate-pulse" />
      <div className={`${cardClass} flex flex-col gap-5 p-6`}>
        {[90, 70, 80, 60, 75].map((w) => (
          <div key={w} className="bg-ink/[.07] h-5 animate-pulse" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}
