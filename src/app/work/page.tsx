import type { Metadata } from "next";
import { getPublishedProjects } from "@/features/admin/projects";
import LargePreviews from "@/features/work/LargePreviews";
import ProjectIndex from "@/features/work/ProjectIndex";
import WorkHead from "@/features/work/WorkHead";
import { projectImage } from "@/lib/images";
import { pad2 } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Web apps, mobile apps and internal tools I’ve designed and built end to end, from the database to the interface.",
};

export default async function WorkPage() {
  const items = (await getPublishedProjects()).map((p, i) => ({
    slug: p.slug,
    n: pad2(i + 1),
    name: p.name,
    category: p.category,
    type: p.type,
    year: p.year,
    stack: p.stack,
    img: projectImage(p.slug, "hero"),
  }));
  return (
    <main>
      <WorkHead />
      <ProjectIndex items={items} />
      <LargePreviews />
    </main>
  );
}
