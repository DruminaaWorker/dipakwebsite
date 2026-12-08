import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getNextProject, getProject, projects } from "@/content/projects";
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
import { projectImage } from "@/lib/images";
import { pad2 } from "@/lib/utils";

export const dynamicParams = false;

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  return p ? { title: p.name, description: p.desc } : {};
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  return (
    <main>
      <CaseHero p={p} n={pad2(projects.indexOf(p) + 1)} hero={projectImage(slug, "hero")} />
      <Overview p={p} />
      <Problem p={p} />
      <Goals p={p} />
      <Approach p={p} />
      <ArchitectureFlow
        p={p}
        shots={[projectImage(slug, "shot-1"), projectImage(slug, "shot-2")]}
      />
      <Features p={p} />
      <Challenges p={p} />
      <Results p={p} />
      <NextProject p={getNextProject(slug)} />
    </main>
  );
}
