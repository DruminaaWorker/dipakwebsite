import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Revisions } from "@/features/admin/audit/pages";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { PageHeader } from "@/features/admin/shared/ui";
import { FIXED_LENGTH, SECTIONS, SETTINGS_SECTIONS, isSectionKey, sectionTitle } from "../sections";
import { getSection } from "../server/queries";
import SectionEditor from "./SectionEditor";

export default async function SectionPage({ params }: { params: Promise<{ key: string }> }) {
  const csrf = csrfToken(await requireAdmin());
  const { key } = await params;
  if (!isSectionKey(key)) notFound();
  const value = await getSection(key);
  const back = SETTINGS_SECTIONS.includes(key)
    ? { href: "/admin/settings", label: "Settings" }
    : { href: "/admin/content", label: "Website text" };
  return (
    <div className="flex flex-col gap-7">
      <PageHeader title={sectionTitle(key)} back={back} />
      <SectionEditor
        sectionKey={key}
        title={sectionTitle(key)}
        initial={JSON.parse(JSON.stringify(value))}
        shape={JSON.parse(JSON.stringify(SECTIONS[key].fallback))}
        fixed={FIXED_LENGTH.includes(key)}
        csrf={csrf}
      />
      <Suspense fallback={null}>
        <Revisions entity="content" entityId={key} csrf={csrf} />
      </Suspense>
    </div>
  );
}
