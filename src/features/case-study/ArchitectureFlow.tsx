import ImageSlot, { type SlotImage } from "@/components/ui/ImageSlot";
import SectionHeader from "@/components/ui/SectionHeader";
import type { Project } from "@/content/schema";

export default function ArchitectureFlow({
  p,
  shots,
}: {
  p: Project;
  shots: [SlotImage | undefined, SlotImage | undefined];
}) {
  return (
    <section data-sec="Architecture" className="bg-paper text-ink px-[4vw] pt-[16vh] pb-[14vh]">
      <SectionHeader title="Architecture" label="(05) How it fits together" />
      <ol className="mb-[10vh] flex flex-wrap items-stretch gap-3">
        {p.arch.map(([k, v], i) => (
          <li key={k} data-fade className="flex items-center gap-3">
            <span className="border-ink flex min-w-[150px] flex-col gap-2 border px-[18px] py-4">
              <span className="mono-label">{k}</span>
              <span className="text-[17px]">{v}</span>
            </span>
            {i < p.arch.length - 1 && (
              <span aria-hidden="true" className="hidden font-mono text-[18px] md:inline">
                →
              </span>
            )}
          </li>
        ))}
      </ol>
      <div className="grid grid-cols-1 gap-[2vw] md:grid-cols-2">
        {shots.map((img, i) => (
          <ImageSlot
            key={i}
            src={img?.src ?? null}
            position={img?.position}
            alt={img?.alt || `${p.name} screenshot ${i + 1}`}
            aspect="4 / 3"
            sizes="(min-width: 768px) 46vw, 92vw"
            className={i ? "md:mt-[10vh]" : ""}
          />
        ))}
      </div>
    </section>
  );
}
