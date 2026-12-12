import Frag from "@/components/ui/Frag";
import HeroCanvas from "./HeroCanvas";

export default function Hero() {
  return (
    <section
      data-sec="Intro"
      className="bg-ink text-paper relative flex min-h-svh flex-col justify-between overflow-hidden px-[max(20px,4vw)] pt-[92px] pb-[4vh]"
    >
      <HeroCanvas />
      <div className="mono-label text-muted pointer-events-none relative flex flex-wrap justify-between gap-[4vw]">
        <span data-scr>Independent software developer</span>
        <span className="text-paper flex items-center gap-2">
          <span className="bg-accent size-1.5 rounded-full" />
          <span>
            <span className="pointer-coarse:hidden">Click</span>
            <span className="hidden pointer-coarse:inline">Tap</span> the particles to rebuild
          </span>
        </span>
        <span data-scr className="max-md:hidden">
          Ahmedabad, IN · 23.02°N 72.57°E
        </span>
      </div>
      <div className="pointer-events-none relative flex flex-col gap-[5vh]">
        <h1 className="headline text-[clamp(44px,8vw,148px)] uppercase">
          <span className="block">Designing ideas.</span>
          <Frag delay={100} className="text-accent">
            Building digital experiences.
          </Frag>
        </h1>
        <div className="grid grid-cols-1 items-end gap-[max(28px,4vw)] md:grid-cols-2">
          <p data-fade className="m-0 max-w-[470px] text-[clamp(17px,1.4vw,20px)] leading-[1.55]">
            I’m Dipak Lonkar, an independent software developer building digital products, web
            applications, and meaningful experiences.
          </p>
          <div className="mono-label flex items-end justify-between gap-6 max-md:flex-col max-md:items-stretch">
            <span className="flex items-center gap-2.5">
              <span className="bg-accent animate-pulse-dot size-2 rounded-full" />
              Available for new projects
            </span>
            <a
              href="#selected"
              data-cursor="View"
              className="bg-accent text-ink hover:bg-paper hover:text-ink pointer-events-auto px-[18px] py-3.5 whitespace-nowrap max-md:py-4.5 max-md:text-center"
            >
              View work ↓
            </a>
            <span className="text-muted flex flex-col items-center gap-2.5 max-md:hidden">
              Scroll
              <span className="bg-paper/20 relative block h-14 w-px overflow-hidden">
                <span className="bg-accent animate-scroll-cue absolute inset-0" />
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
