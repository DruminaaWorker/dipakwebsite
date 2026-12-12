import { notFound } from "next/navigation";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { PageHeader } from "@/features/admin/shared/ui";
import { SETTINGS_SECTIONS, isSectionKey, sectionTitle } from "../sections";
import { cardsFor } from "./ContentPage";
import SectionCards from "./SectionCards";

/** One section on its own page; Settings links here until it gets its own screen. */
export default async function SectionPage({ params }: { params: Promise<{ key: string }> }) {
  const csrf = csrfToken(await requireAdmin());
  const { key } = await params;
  if (!isSectionKey(key)) notFound();
  const back = SETTINGS_SECTIONS.includes(key)
    ? { href: "/admin/settings", label: "Settings" }
    : { href: "/admin/content", label: "Website text" };
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={sectionTitle(key)} back={back} />
      <SectionCards cards={await cardsFor([key])} csrf={csrf} />
    </div>
  );
}
