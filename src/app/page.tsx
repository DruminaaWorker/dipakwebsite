import { Fragment } from "react";
import NextStep from "@/components/ui/NextStep";
import { getSection } from "@/features/admin/content";
import AboutPreview from "@/features/home/AboutPreview";
import Capabilities from "@/features/home/Capabilities";
import Hero from "@/features/home/Hero";
import SelectedWork from "@/features/home/SelectedWork/SelectedWork";
import Solutions from "@/features/home/Solutions/Solutions";
import { pageMetadata } from "@/features/admin/seo";

export const generateMetadata = () => pageMetadata("home");

export default async function HomePage() {
  const [solutions, order] = await Promise.all([
    getSection("solutions.items"),
    getSection("home.sections"),
  ]);
  const blocks = {
    solutions: <Solutions solutions={solutions} />,
    selected: <SelectedWork />,
    about: <AboutPreview />,
    capabilities: <Capabilities />,
    next: (
      <NextStep
        label="(05) Next step"
        note="Tell me what you’re building. I’ll reply with questions, a rough plan and a timeline, usually within 2 days."
      />
    ),
  };
  return (
    <main>
      <Hero />
      {order
        .filter((s) => s.visible)
        .map((s) => (
          <Fragment key={s.id}>{blocks[s.id]}</Fragment>
        ))}
    </main>
  );
}
