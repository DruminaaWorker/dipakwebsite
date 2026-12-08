import NextStep from "@/components/ui/NextStep";
import AboutPreview from "@/features/home/AboutPreview";
import Capabilities from "@/features/home/Capabilities";
import Hero from "@/features/home/Hero";
import SelectedWork from "@/features/home/SelectedWork/SelectedWork";
import Solutions from "@/features/home/Solutions/Solutions";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <Solutions />
      <SelectedWork />
      <AboutPreview />
      <Capabilities />
      <NextStep
        label="(05) Next step"
        note="Tell me what you’re building. I’ll reply with questions, a rough plan and a timeline, usually within 2 days."
      />
    </main>
  );
}
