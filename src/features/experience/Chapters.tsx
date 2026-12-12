import ImageSlot from "@/components/ui/ImageSlot";
import { getSection } from "@/features/admin/content";
import { chapterSlot, getSiteImages } from "@/features/admin/media";
import { pad2 } from "@/lib/utils";

/** Full-height chapters that stick and stack (≥768px); the covered one shrinks and darkens. */
export default async function Chapters() {
  const [chapters, { slots }] = await Promise.all([
    getSection("experience.chapters"),
    getSiteImages(),
  ]);
  return (
    <div>
      {chapters.map((c, i) => {
        const dark = i % 2 === 1;
        const n = pad2(i + 1);
        const img = slots[chapterSlot(i)];
        return (
          <section
            key={c.role}
            data-chap
            data-sec="Chapters"
            className={`relative top-0 overflow-hidden md:sticky md:h-svh motion-reduce:md:relative motion-reduce:md:h-auto ${dark ? "bg-ink text-paper" : "bg-paper text-ink"}`}
          >
            <div
              className={`grid h-full origin-top grid-cols-1 gap-[max(28px,4vw)] px-[max(20px,4vw)] pt-[14vh] pb-[8vh] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] ${dark ? "bg-ink" : "bg-paper"}`}
            >
              <div className="flex min-w-0 flex-col justify-end gap-[3vh]">
                <span
                  data-zoom
                  className="font-display origin-left text-[clamp(70px,9vw,150px)] leading-[.8] font-light tracking-[-.05em]"
                >
                  {n}
                  <span className="text-accent">.</span>
                </span>
                <h2 data-fade className="headline text-[clamp(40px,5vw,88px)] leading-[.95]">
                  {c.role}
                </h2>
                <span className={`mono-label ${dark ? "text-muted" : ""}`}>{c.org}</span>
                <ol className="mt-[1vh] flex max-w-[560px] flex-col gap-[2vh]">
                  {c.points.map((t, j) => (
                    <li
                      key={t}
                      data-fade
                      className="grid grid-cols-[40px_minmax(0,1fr)] gap-3 text-[18px] leading-[1.55]"
                    >
                      <span className={`mono-label pt-1 ${dark ? "text-accent" : ""}`}>
                        {pad2(j + 1)}
                      </span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div
                className={`relative min-w-0 items-center justify-end ${img ? "flex" : "hidden md:flex"}`}
              >
                <ImageSlot
                  src={img?.src ?? null}
                  position={img?.position}
                  alt={img?.alt || `${c.role} photo`}
                  aspect="4 / 5"
                  sizes="(min-width: 768px) 500px, 92vw"
                  className="max-h-[64vh] w-full max-w-[500px]"
                />
                <span
                  aria-hidden="true"
                  className="headline pointer-events-none absolute right-0 -bottom-[3vh] text-[clamp(140px,22vw,360px)] font-bold opacity-[.08] max-md:hidden"
                >
                  {n}
                </span>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
