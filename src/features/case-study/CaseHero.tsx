import Link from "next/link";
import StackLogos from "@/components/StackLogos";
import ImageSlot, { type SlotImage } from "@/components/ui/ImageSlot";
import type { Project } from "@/content/schema";

export default function CaseHero({ p, n, hero }: { p: Project; n: string; hero?: SlotImage }) {
  const meta = [
    ["Role", p.role],
    ["Year", p.year],
    ["Type", p.category],
  ];
  return (
    <>
      <section
        data-sec="Case study"
        className="bg-ink text-paper flex flex-col gap-[5vh] px-[max(20px,4vw)] pt-[20vh] pb-[6vh]"
      >
        <Link
          href="/work"
          data-cursor="Back"
          className="tap mono-label text-paper hover:text-accent w-max whitespace-nowrap"
        >
          ← All work
        </Link>
        <span className="mono-label text-muted">
          {n} / {p.category} · {p.year}
        </span>
        <h1 data-mask className="headline overflow-hidden pb-[.06em] text-[min(11vw,200px)]">
          <span className="block">{p.name}</span>
        </h1>
        <p data-fade className="m-0 max-w-[640px] text-[clamp(18px,1.7vw,24px)] leading-[1.45]">
          {p.desc}
        </p>
        <dl className="border-paper/20 grid grid-cols-2 gap-x-[2vw] gap-y-[3vh] border-t pt-[3vh] md:grid-cols-4">
          {meta.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-2">
              <dt className="mono-label text-muted">{k}</dt>
              <dd className="m-0 text-[17px] leading-[1.5]">{v}</dd>
            </div>
          ))}
          <div className="flex flex-col gap-2 max-md:col-span-2">
            <dt className="mono-label text-muted">Stack</dt>
            <dd className="m-0">
              <StackLogos stack={p.stack} />
            </dd>
          </div>
        </dl>
      </section>
      <section className="bg-ink text-paper px-[max(20px,4vw)] pb-[12vh]">
        <ImageSlot
          src={hero?.src ?? null}
          position={hero?.position}
          alt={hero?.alt || `${p.name} screenshot`}
          aspect="var(--hero-ar)"
          className="[--hero-ar:4/5] md:[--hero-ar:21/9]"
          innerClassName="absolute inset-x-0 -inset-y-[10%]"
          parallax={10}
          sizes="92vw"
          priority
        />
      </section>
    </>
  );
}
