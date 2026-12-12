import Link from "next/link";
import ImageSlot from "@/components/ui/ImageSlot";
import SectionHeader from "@/components/ui/SectionHeader";
import { getSiteImages } from "@/features/admin/media";
import { getPublishedProjects } from "@/features/admin/projects";
import { pad2 } from "@/lib/utils";
import LiquidImage from "./LiquidImage";

const caseLink =
  "tap mono-label text-ink hover:text-ink inline-flex w-max items-center gap-2.5 border-b border-current pb-1.5 text-[13px] transition-colors hover:border-accent";

export default async function SelectedWork() {
  const [projects, images] = await Promise.all([getPublishedProjects(), getSiteImages()]);
  const featuredProjects = projects.filter((p) => p.featured);
  return (
    <section
      id="selected"
      data-sec="Selected work"
      className="bg-paper text-ink section-y scroll-mt-0 px-[max(20px,4vw)]"
    >
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <filter id="liquid" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.008 0.02"
            numOctaves="2"
            seed="4"
            result="n"
          />
          <feDisplacementMap
            id="liquid-disp"
            in="SourceGraphic"
            in2="n"
            scale="0"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <SectionHeader title="Selected work" label="(02) Three featured projects" large />
      <div className="flex flex-col gap-[10vh]">
        {featuredProjects.map((p) => {
          const href = `/work/${p.slug}`;
          const hero = images.projects[p.slug]?.hero;
          return (
            <article
              key={p.slug}
              data-card
              className="bg-paper border-ink/20 relative border-t md:sticky md:top-[10vh] motion-reduce:md:relative motion-reduce:md:top-auto"
            >
              <div className="bg-paper grid origin-top grid-cols-1 items-center gap-[max(28px,4vw)] pt-[4vh] pb-[5vh] md:min-h-[80vh] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <Link
                  href={href}
                  tabIndex={-1}
                  aria-hidden="true"
                  data-cursor="View"
                  data-zoom
                  className="block min-w-0 md:order-2"
                >
                  <LiquidImage>
                    <ImageSlot
                      src={hero?.src ?? null}
                      position={hero?.position}
                      alt={hero?.alt || `${p.name} screenshot`}
                      aspect="16 / 10"
                      sizes="(min-width: 768px) 58vw, 92vw"
                    />
                  </LiquidImage>
                </Link>
                <div className="flex min-w-0 flex-col gap-[3vh]">
                  <span className="mono-label">
                    {pad2(projects.indexOf(p) + 1)} / {p.category}
                  </span>
                  <h3 className="headline text-[clamp(40px,5vw,92px)]">
                    <Link href={href} className="text-ink hover:text-ink no-underline">
                      {p.name}
                    </Link>
                  </h3>
                  <p data-fade className="m-0 max-w-[460px] text-[18px] leading-[1.6]">
                    {p.desc}
                  </p>
                  <span className="mono-label max-w-[460px] leading-[1.7]">
                    {[p.kind, p.role, p.year, p.status].filter(Boolean).join(" · ")}
                  </span>
                  <ul aria-label="Tech stack" className="flex flex-wrap gap-2">
                    {p.stack.map((t) => (
                      <li
                        key={t}
                        className="mono-label border-ink/40 rounded-full border px-2.5 py-1.5 text-[11px] max-md:text-[12px]"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                  <Link href={href} data-cursor="View" className={caseLink}>
                    View case study →
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div className="border-ink/20 mt-[12vh] flex flex-wrap items-center justify-between gap-6 border-t pt-[3vh]">
        <span className="mono-label">
          {featuredProjects.length} of {projects.length} projects shown
        </span>
        <Link
          href="/work"
          data-cursor="Open"
          className="tap mono-label text-ink hover:text-ink hover:border-accent border-b border-current pb-1.5 text-[13px]"
        >
          All projects →
        </Link>
      </div>
    </section>
  );
}
