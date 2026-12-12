import Link from "next/link";
import type { Project } from "@/content/schema";

/** Long names wrap (never clip); only the arrow moves on hover. */
export default function NextProject({ p }: { p: Project }) {
  return (
    <section
      data-sec="Next"
      className="bg-ink text-paper overflow-hidden px-[max(20px,4vw)] py-[14vh]"
    >
      <Link
        href={`/work/${p.slug}`}
        data-cursor="Next"
        className="group text-paper hover:text-paper flex flex-col gap-[3vh]"
      >
        <span className="mono-label text-muted">Next project</span>
        <h2 className="font-display group-hover:text-accent m-0 max-w-full pb-[.08em] text-[clamp(40px,8vw,150px)] leading-none font-semibold tracking-[-.04em] text-balance [overflow-wrap:break-word] transition-colors duration-300">
          {p.name}
          <span
            aria-hidden="true"
            className="ease-expo ml-[.25em] inline-block transition-transform duration-700 md:group-hover:translate-x-[.3em]"
          >
            →
          </span>
        </h2>
        <span className="mono-label">
          {p.category} · {p.year}
        </span>
      </Link>
    </section>
  );
}
