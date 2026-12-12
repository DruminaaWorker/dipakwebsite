import SectionHeader from "@/components/ui/SectionHeader";
import { getSection } from "@/features/admin/content";
import { pad2 } from "@/lib/utils";

export default async function Capabilities() {
  const [capabilities, capabilitiesMarquee] = await Promise.all([
    getSection("services.capabilities"),
    getSection("services.capabilities_marquee"),
  ]);
  return (
    <section data-sec="Capabilities" className="bg-paper text-ink section-y overflow-hidden">
      <div
        aria-hidden="true"
        data-hmove="-1"
        className="headline text-[min(13vw,210px)] whitespace-nowrap uppercase will-change-transform"
      >
        {capabilitiesMarquee}
      </div>
      <div className="px-[max(20px,4vw)] pt-[12vh]">
        <SectionHeader title="Capabilities" label="(04) What I do" />
        <ul className="border-ink/20 border-b">
          {capabilities.map((c, i) => (
            <li
              key={c.title}
              data-row
              className="group border-ink/20 relative overflow-hidden border-t"
            >
              {/* Accent fills up from the bottom on hover, drains to the top on leave. */}
              <span
                aria-hidden="true"
                className="bg-accent ease-wipe absolute inset-0 origin-top scale-y-0 transition-transform duration-550 group-hover:origin-bottom group-hover:scale-y-100"
              />
              <div
                data-fade
                className="relative grid grid-cols-1 items-baseline gap-[max(12px,2vw)] py-[3vh] md:grid-cols-[80px_minmax(0,1fr)_minmax(0,1fr)]"
              >
                <span className="mono-label">{pad2(i + 1)}</span>
                <span
                  data-rowt
                  className="font-display text-[clamp(26px,3vw,48px)] leading-[1.05] font-medium tracking-[-.03em]"
                >
                  {c.title}
                </span>
                <span className="max-w-[440px] text-[17px] leading-[1.55]">{c.desc}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
