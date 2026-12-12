import SectionHeader from "@/components/ui/SectionHeader";
import { getSection } from "@/features/admin/content";

/** Line fills and dots light up with scroll (motion/reveal.ts). Reduced motion: fully lit. */
export default async function Timeline() {
  const timeline = await getSection("experience.timeline");
  return (
    <section
      data-sec="Timeline"
      className="bg-paper text-ink section-y relative z-2 px-[max(20px,4vw)]"
    >
      <SectionHeader title="Timeline" label="(06) 2022 — 2026" />
      <div data-tl className="relative pl-12">
        <span aria-hidden="true" className="bg-ink/20 absolute inset-y-0 left-[5px] w-px" />
        <span
          data-tlfill
          aria-hidden="true"
          className="bg-accent absolute inset-y-0 left-1 w-[3px] origin-top"
        />
        <ol className="flex flex-col gap-[8vh]">
          {timeline.map((t) => (
            <li
              key={t.year}
              data-fade
              className="relative grid grid-cols-1 gap-[max(28px,3vw)] md:grid-cols-[160px_minmax(0,1fr)]"
            >
              <span
                data-tld
                aria-hidden="true"
                className="bg-paper border-ink absolute top-[.6em] -left-12 size-[13px] rounded-full border transition-[background,transform] duration-300"
              />
              <span className="headline text-[clamp(40px,4.4vw,72px)]">{t.year}</span>
              <div className="flex max-w-[640px] flex-col gap-3">
                {t.items.map((i) => (
                  <p key={i} className="border-ink/20 m-0 border-t pt-3 text-[18px] leading-[1.6]">
                    {i}
                  </p>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
