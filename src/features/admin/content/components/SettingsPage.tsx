import Link from "next/link";
import { requireAdmin } from "@/features/admin/auth";
import { PageHeader, cardClass, rowLink } from "@/features/admin/shared/ui";
import { SETTINGS_SECTIONS, sectionTitle } from "../sections";

const ABOUT: Record<string, string> = {
  "site.settings": "Your name, contact email, LinkedIn and GitHub.",
  "site.primary_nav": "The links at the top of the website.",
  "site.menu_nav": "The links in the menu that covers the screen.",
  "seo.pages": "What each page shows in search results.",
};

export default async function SettingsPage() {
  await requireAdmin();
  return (
    <div className="flex flex-col gap-7">
      <PageHeader title="Settings" />
      <ul className={`${cardClass} divide-ink/10 m-0 list-none divide-y p-0`}>
        {SETTINGS_SECTIONS.map((k) => (
          <li key={k}>
            <Link href={`/admin/content/${k}`} className={`${rowLink} justify-between`}>
              <span className="flex flex-col gap-0.5">
                <span className="font-medium">{sectionTitle(k)}</span>
                <span className="text-ink/70 text-[15px]">{ABOUT[k]}</span>
              </span>
              <span aria-hidden="true" className="text-ink/50">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-ink/75 m-0 max-w-[640px]">
        The pictures shown when someone shares a link are under{" "}
        <Link href="/admin/media" className="hover:text-ink underline">
          Images
        </Link>
        , and on each project’s edit page.
      </p>
    </div>
  );
}
