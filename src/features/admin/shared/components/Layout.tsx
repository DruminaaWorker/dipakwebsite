import Link from "next/link";

const button =
  "inline-flex items-center justify-center cursor-pointer text-[15px] transition-colors disabled:cursor-default disabled:opacity-45 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent";
/** The one main action on a screen. */
export const primaryBtn = `${button} bg-ink text-paper hover:bg-accent hover:text-ink px-5 py-2.5 font-medium`;
export const secondaryBtn = `${button} border-ink/25 text-ink hover:border-ink hover:text-ink border bg-white px-4 py-2`;
export const quietBtn = `${button} text-ink/75 hover:bg-ink/5 hover:text-ink px-2.5 py-1.5`;
export const dangerBtn = `${button} text-danger hover:bg-danger/10 hover:text-danger px-2.5 py-1.5`;

export const cardClass = "border-ink/10 border bg-white";
export const h2Class = "font-display m-0 text-[20px] font-semibold tracking-[-.01em]";
export const rowLink = "hover:bg-ink/[.03] hover:text-ink flex items-center gap-4 px-5 py-4";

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
        <Link href={back.href} className="text-ink/70 hover:text-ink w-max text-[15px]">
          ← {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display m-0 text-[32px] leading-[1.15] font-semibold tracking-[-.02em] break-words">
          {title}
        </h1>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
      {note && <p className="text-ink/75 m-0 max-w-[640px] text-[16px]">{note}</p>}
    </header>
  );
}

const TONES = {
  good: "bg-[#dcefe0] text-[#1d5a2c]",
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
    <span className={`px-2 py-0.5 text-[13px] font-medium whitespace-nowrap ${TONES[tone]}`}>
      {children}
    </span>
  );
}

export function Notice({ error, children }: { error?: boolean; children: React.ReactNode }) {
  return (
    <p
      role={error ? "alert" : "status"}
      className={`m-0 border-l-4 bg-white px-4 py-3 ${error ? "border-danger text-danger" : "border-[#2f7d43]"}`}
    >
      {children}
    </p>
  );
}

export const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className={`${cardClass} text-ink/70 m-0 px-5 py-10 text-center`}>{children}</p>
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
      <span className="text-ink/70 text-[15px]">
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
