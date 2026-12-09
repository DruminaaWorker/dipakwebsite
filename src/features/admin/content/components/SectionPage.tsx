import Link from "next/link";
import { notFound } from "next/navigation";
import { Revisions } from "@/features/admin/audit/pages";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { getSection } from "../server/queries";
import { FIXED_LENGTH, SECTIONS, SETTINGS_SECTIONS, isSectionKey, sectionTitle } from "../sections";
import SectionEditor from "./SectionEditor";

export default async function SectionPage({ params }: { params: Promise<{ key: string }> }) {
  const s = await requireAdmin();
  const { key } = await params;
  if (!isSectionKey(key)) notFound();
  const value = await getSection(key);
  const back = SETTINGS_SECTIONS.includes(key)
    ? { href: "/admin/settings", label: "Settings" }
    : { href: "/admin/content", label: "Content" };
  return (
    <div className="flex flex-col gap-8">
      <Link href={back.href} className="mono-label hover:text-accent w-max text-[13px]">
        ← {back.label}
      </Link>
      <h1 className="headline text-[clamp(32px,4vw,56px)] uppercase">{sectionTitle(key)}</h1>
      <SectionEditor
        sectionKey={key}
        title={sectionTitle(key)}
        initial={JSON.parse(JSON.stringify(value))}
        shape={JSON.parse(JSON.stringify(SECTIONS[key].fallback))}
        fixed={FIXED_LENGTH.includes(key)}
        csrf={csrfToken(s)}
      />
      <Revisions entity="content" entityId={key} csrf={csrfToken(s)} />
    </div>
  );
}
