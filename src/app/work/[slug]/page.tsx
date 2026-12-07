export const dynamicParams = false;

// Filled from content/projects.ts in Phase 3; until then every slug 404s.
export function generateStaticParams(): { slug: string }[] {
  return [];
}

export default function CaseStudyPage() {
  return <main />;
}
