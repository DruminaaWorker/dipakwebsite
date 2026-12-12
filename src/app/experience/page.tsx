import Frag from "@/components/ui/Frag";
import HoverRows from "@/components/ui/HoverRows";
import SectionHeader from "@/components/ui/SectionHeader";
import ToolkitList from "@/components/ui/ToolkitList";
import { getSection } from "@/features/admin/content";
import Chapters from "@/features/experience/Chapters";
import Timeline from "@/features/experience/Timeline";
import { pageMetadata } from "@/features/admin/seo";

const intro =
  "Four years of building real products while studying Computer Engineering in Ahmedabad: client software, my own apps, and a steady focus on security.";

export const generateMetadata = () => pageMetadata("experience");

export default async function ExperiencePage() {
  const [education, toolkit] = await Promise.all([
    getSection("experience.education"),
    getSection("experience.toolkit"),
  ]);
  return (
    <main>
      <section
        data-sec="Experience"
        className="bg-ink text-paper flex min-h-[92vh] flex-col justify-end gap-[6vh] px-[max(20px,4vw)] pt-[22vh] pb-[6vh]"
      >
        <div className="mono-label text-muted flex flex-wrap justify-between gap-[4vw]">
          <span data-scr>(Journey) 2022 — Now</span>
          <span data-scr>Freelance · Products · Security</span>
        </div>
        <h1 className="headline text-[min(15vw,260px)] leading-[.8] uppercase">
          <Frag>Experience</Frag>
        </h1>
        <div className="border-paper/20 grid grid-cols-1 gap-[max(28px,4vw)] border-t pt-[3vh] md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <span className="mono-label text-muted">Introduction</span>
          <p data-fade className="m-0 max-w-[640px] text-[clamp(18px,1.7vw,24px)] leading-[1.45]">
            {intro}
          </p>
        </div>
      </section>
      <Chapters />
      <section
        data-sec="Education"
        className="bg-paper text-ink section-y relative z-2 px-[max(20px,4vw)]"
      >
        <SectionHeader title="Education" label="(04) Degree" />
        <HoverRows rows={[{ k: education.years, t: education.title, d: education.desc }]} />
      </section>
      <section
        data-sec="Skills"
        className="bg-ink text-paper section-y relative z-2 px-[max(20px,4vw)]"
      >
        <SectionHeader title="Skills & tools" label="(05) Daily stack" muted />
        <ToolkitList groups={toolkit} />
      </section>
      <Timeline />
    </main>
  );
}
