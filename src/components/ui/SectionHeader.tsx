import Frag from "./Frag";

/** Ruled section header: big title left, mono "(NN) label" right. Borders follow the section's text colour. */
export default function SectionHeader({
  title,
  label,
  large = false,
  muted = false,
}: {
  title: string;
  label: string;
  large?: boolean;
  /** Grey label: only on dark sections (grey on paper fails contrast). */
  muted?: boolean;
}) {
  return (
    <div className="mb-[7vh] flex flex-wrap items-end justify-between gap-[4vw] border-t border-current/20 pt-[2.4vh]">
      <h2
        className={`headline ${large ? "text-[clamp(42px,9vw,150px)]" : "text-[clamp(34px,7vw,110px)]"}`}
      >
        <Frag>{title}</Frag>
      </h2>
      <span data-scr className={`mono-label ${muted ? "text-muted" : ""}`}>
        {label}
      </span>
    </div>
  );
}
