/** Ruled rows (key · title + text · arrow) that nudge right on hover. Used by case-study features, Education and Philosophy. */
export default function HoverRows({
  rows,
  dark = false,
}: {
  rows: { k: string; t: string; d: string }[];
  /** Dark sections get grey keys and accent titles on hover. */
  dark?: boolean;
}) {
  const accent = dark ? "group-hover:text-accent" : "";
  return (
    <div className="border-b border-current/20">
      {rows.map((r) => (
        <div
          key={r.k + r.t}
          data-row
          data-fade
          className="group ease-expo relative grid grid-cols-1 items-baseline gap-[max(12px,2vw)] border-t border-current/20 py-[3.4vh] transition-[padding] duration-450 md:grid-cols-[minmax(160px,20%)_minmax(0,1fr)_auto] md:hover:pl-[1.4vw]"
        >
          <span className={`mono-label ${dark ? "text-muted" : ""}`}>{r.k}</span>
          <span className="flex min-w-0 flex-col gap-2.5">
            <span
              data-rowt
              className={`font-display text-[clamp(24px,2.4vw,38px)] leading-[1.1] font-medium tracking-[-.025em] transition-colors duration-300 ${accent}`}
            >
              {r.t}
            </span>
            <span className="max-w-[640px] text-[17px] leading-[1.6] opacity-85">{r.d}</span>
          </span>
          <span
            aria-hidden="true"
            className={`ease-expo font-mono text-[16px] transition-transform duration-450 group-hover:translate-x-2 max-md:hidden ${accent}`}
          >
            →
          </span>
        </div>
      ))}
    </div>
  );
}
