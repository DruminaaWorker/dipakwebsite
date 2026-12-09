import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedProjects, getVisibleProjects } from "@/features/admin/projects";
import ArchitectureFlow from "@/features/case-study/ArchitectureFlow";
import CaseHero from "@/features/case-study/CaseHero";
import NextProject from "@/features/case-study/NextProject";
import {
  Approach,
  Challenges,
  Features,
  Goals,
  Overview,
  Problem,
  Results,
} from "@/features/case-study/Sections";
import { getSiteImages } from "@/features/admin/media";
import { pad2 } from "@/lib/utils";

// New slugs render on first request; unknown or unpublished ones 404 (drafts show only in admin preview).
export const generateStaticParams = async () =>
  (await getPublishedProjects()).map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getVisibleProjects()).find((x) => x.slug === slug);
  return p ? { title: p.metaTitle ?? p.name, description: p.metaDescription ?? p.desc } : {};
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const [projects, images] = await Promise.all([getVisibleProjects(), getSiteImages()]);
  const i = projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = projects[i];
  const img = images.projects[slug] ?? {};
  return (
    <main>
      <CaseHero p={p} n={pad2(i + 1)} hero={img.hero} />
      <Overview p={p} />
      <Problem p={p} />
      <Goals p={p} />
      <Approach p={p} />
      <ArchitectureFlow
        p={p}
        shots={[img["shot-1"], img["shot-2"]]}
      />
      <Features p={p} />
      <Challenges p={p} />
      <Results p={p} />
      <NextProject p={projects[(i + 1) % projects.length]} />
    </main>
  );
}
