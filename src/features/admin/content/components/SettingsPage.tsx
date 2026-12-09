import Link from "next/link";
import { requireAdmin } from "@/features/admin/auth";
import { SETTINGS_SECTIONS, sectionTitle } from "../sections";

const ABOUT: Record<string, string> = {
  "site.settings": "Your name, contact email, LinkedIn and GitHub.",
  "site.primary_nav": "Links in the header.",
  "site.menu_nav": "Links in the full-screen menu.",
  "seo.pages": "Search title and description for each page.",
};

export default async function SettingsPage() {
  await requireAdmin();
  return (
    <div className="flex flex-col gap-8">
      <h1 className="headline text-[clamp(40px,5vw,72px)] uppercase">Settings</h1>
      <ul className="m-0 max-w-[880px] list-none p-0">
        {SETTINGS_SECTIONS.map((k) => (
          <li key={k} className="border-ink/20 border-t">
            <Link href={`/admin/content/${k}`} className="hover:text-accent flex flex-col gap-1 py-4">
              <span>{sectionTitle(k)}</span>
              <span className="text-[14px] opacity-70">{ABOUT[k]}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="m-0 max-w-[640px] opacity-80">
        Share images for link previews are chosen under{" "}
        <Link href="/admin/media" className="underline">
          Media
        </Link>{" "}
        (pages) and on each project’s edit page. Drafts never appear in the sitemap, and /admin is
        blocked in robots.txt.
      </p>
    </div>
  );
}
