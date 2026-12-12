import Frag from "@/components/ui/Frag";
import { getPublishedProjects } from "@/features/admin/projects";
import { pad2 } from "@/lib/utils";

export default async function WorkHead() {
  const projects = await getPublishedProjects();
  return (
    <section
      data-sec="Work"
      className="bg-paper text-ink flex min-h-[88vh] flex-col justify-end gap-[6vh] px-[max(20px,4vw)] pt-[22vh] pb-[8vh]"
    >
      <div className="mono-label flex flex-wrap justify-between gap-[4vw]">
        <span data-scr>(Index) Work 2023 — 2026</span>
        <span data-scr>{pad2(projects.length)} projects</span>
      </div>
      <h1 className="headline text-[min(26vw,420px)] leading-[.78] uppercase">
        <Frag>Work</Frag>
      </h1>
      <div className="border-ink/20 grid grid-cols-1 gap-[max(28px,4vw)] border-t pt-[3vh] md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <span className="mono-label">Selected projects</span>
        <p data-fade className="m-0 max-w-[640px] text-[clamp(18px,1.7vw,24px)] leading-[1.45]">
          Web apps, mobile apps and internal tools I’ve designed and built end to end, from the
          database to the interface.
        </p>
      </div>
    </section>
  );
}
