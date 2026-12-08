export const dynamicParams = false;

import { projects } from "@/content/projects";

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export default function CaseStudyPage() {
  return <main />;
}
