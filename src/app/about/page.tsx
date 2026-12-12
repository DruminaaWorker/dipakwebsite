import Frag from "@/components/ui/Frag";
import Highlight from "@/components/ui/Highlight";
import HoverRows from "@/components/ui/HoverRows";
import ImageSlot from "@/components/ui/ImageSlot";
import NextStep from "@/components/ui/NextStep";
import SectionHeader from "@/components/ui/SectionHeader";
import ToolkitList from "@/components/ui/ToolkitList";
import Gallery from "@/features/about/Gallery";
import { getSection } from "@/features/admin/content";
import { gallerySlot, getSiteImages } from "@/features/admin/media";
import { pageMetadata } from "@/features/admin/seo";
import { pad2 } from "@/lib/utils";

const intro =
  "I’m an independent software developer from Ahmedabad, India. I build web apps, mobile apps and internal tools, usually end to end.";

export const generateMetadata = () => pageMetadata("about");

const pad = "px-[max(20px,4vw)] section-y";
const ruled = "flex flex-col gap-3.5 border-t border-current/20 pt-[3vh]";

export default async function AboutPage() {
  const [beliefs, gallery, interests, journey, journeyMarquee, mission, vision, toolkit, images] =
    await Promise.all([
      getSection("about.beliefs"),
      getSection("about.gallery"),
      getSection("about.interests"),
      getSection("about.journey"),
      getSection("about.journey_marquee"),
      getSection("about.mission"),
      getSection("about.vision"),
      getSection("experience.toolkit"),
      getSiteImages(),
    ]);
  const portrait = images.slots.portrait;
  return (
    <main>
      <section
        data-sec="About"
        className="bg-ink text-paper grid min-h-[96vh] grid-cols-1 items-end gap-[max(28px,4vw)] px-[max(20px,4vw)] pt-[20vh] pb-[6vh] md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
      >
        <div className="flex min-w-0 flex-col gap-[5vh]">
          <span data-scr className="mono-label text-muted">
            (About) Ahmedabad, India
          </span>
          <h1 className="headline text-[min(12vw,200px)] leading-[.82] uppercase max-md:text-[22vw]">
            <Frag>Dipak</Frag>
            <Frag delay={150} className="text-accent">
              Lonkar
            </Frag>
          </h1>
          <p data-fade className="m-0 max-w-[560px] text-[clamp(18px,1.7vw,24px)] leading-[1.45]">
            {intro}
          </p>
        </div>
        <ImageSlot
          src={portrait?.src ?? null}
          position={portrait?.position}
          alt={portrait?.alt || "Portrait of Dipak Lonkar"}
          aspect="4 / 5"
          sizes="(min-width: 768px) 460px, 92vw"
          className="w-full max-w-[460px] justify-self-end"
          innerClassName="absolute inset-x-0 -inset-y-[12%]"
          parallax={12}
          priority
        />
      </section>

      <section data-sec="Journey" className="bg-paper text-ink section-y overflow-hidden">
        <div
          aria-hidden="true"
          data-hmove="-1"
          className="headline text-[min(11vw,180px)] whitespace-nowrap uppercase will-change-transform"
        >
          {journeyMarquee}
        </div>
        <div className="px-[max(20px,4vw)] pt-[12vh]">
          <SectionHeader title="Journey" label="(01) How I got here" />
          <div className="grid grid-cols-1 gap-[max(28px,3vw)] md:grid-cols-3">
            {journey.map((j) => (
              <div key={j.year} data-fade className={ruled}>
                <span className="headline text-[clamp(36px,3.6vw,60px)]">{j.year}</span>
                <span className="text-[18px] leading-[1.6]">{j.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section data-sec="Beliefs" className={`bg-ink text-paper ${pad}`}>
        <SectionHeader title="Philosophy" label="(02) What I hold to" muted />
        <HoverRows rows={beliefs.map((b, i) => ({ k: pad2(i + 1), t: b.title, d: b.desc }))} dark />
      </section>

      <section
        data-sec="Vision"
        className={`bg-paper text-ink flex min-h-[110vh] flex-col justify-center gap-[6vh] max-md:min-h-0 ${pad}`}
      >
        <div className="border-ink/20 grid grid-cols-1 gap-[max(28px,4vw)] border-t pt-[3vh] md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <span className="mono-label">(03) Vision</span>
          <p
            data-fade
            className="font-display m-0 max-w-[820px] text-[clamp(22px,2.2vw,34px)] leading-[1.3] font-medium tracking-[-.02em]"
          >
            {vision}
          </p>
        </div>
        <span className="mono-label">Mission</span>
        <Highlight
          {...mission}
          className="font-display m-0 max-w-[1400px] text-[clamp(32px,4.8vw,84px)] leading-[1.04] font-semibold tracking-[-.035em]"
        />
      </section>

      <section data-sec="Toolkit" className={`bg-ink text-paper ${pad}`}>
        <SectionHeader title="Toolkit" label="(04) Daily stack" muted />
        <ToolkitList groups={toolkit} />
      </section>

      <section data-sec="Interests" className={`bg-paper text-ink ${pad}`}>
        <SectionHeader title="Interests" label="(05) Off the clock" />
        <div className="grid grid-cols-1 gap-[max(28px,3vw)] md:grid-cols-3">
          {interests.map((x, i) => (
            <div key={x.title} data-fade className={ruled}>
              <span className="mono-label">{pad2(i + 1)}</span>
              <span className="font-display text-[clamp(26px,2.4vw,38px)] leading-[1.1] font-medium tracking-[-.025em]">
                {x.title}
              </span>
              <span className="text-[18px] leading-[1.6]">{x.desc}</span>
            </div>
          ))}
        </div>
      </section>

      <section data-sec="Gallery" className={`bg-ink text-paper ${pad}`}>
        <SectionHeader title="Gallery" label="(06) Behind the work" muted />
        <Gallery
          items={gallery.map((g, i) => ({
            ...g,
            src: images.slots[gallerySlot(i)]?.src ?? null,
          }))}
        />
      </section>

      <NextStep
        label="(07) Next step"
        note="Tell me what you’re building. I’ll reply with questions, a rough plan and a timeline."
      />
    </main>
  );
}
