import { getSiteImages } from "@/features/admin/media";
import { getPublishedProjects } from "@/features/admin/projects";
import LargePreviews from "@/features/work/LargePreviews";
import ProjectIndex from "@/features/work/ProjectIndex";
import WorkHead from "@/features/work/WorkHead";
import { pageMetadata } from "@/features/admin/seo";
import { pad2 } from "@/lib/utils";

export const generateMetadata = () => pageMetadata("work");

export default async function WorkPage() {
  const [projects, images] = await Promise.all([getPublishedProjects(), getSiteImages()]);
  const items = projects.map((p, i) => ({
    slug: p.slug,
    n: pad2(i + 1),
    name: p.name,
    category: p.category,
    type: p.type,
    year: p.year,
    stack: p.stack,
    img: images.projects[p.slug]?.hero?.src ?? null,
  }));
  return (
    <main>
      <WorkHead />
      <ProjectIndex items={items} />
      <LargePreviews />
    </main>
  );
}
