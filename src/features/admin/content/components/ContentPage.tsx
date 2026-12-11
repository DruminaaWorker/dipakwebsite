import Link from "next/link";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { PageHeader, cardClass, h2Class, rowLink } from "@/features/admin/shared/ui";
import { CONTENT_GROUPS, sectionTitle } from "../sections";
import { hasResumePdf } from "../server/resume";
import ResumePdf from "./ResumePdf";

export default async function ContentPage() {
  const s = await requireAdmin();
  const hasPdf = await hasResumePdf();
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Website text" note="Choose a part of the website to edit its words." />
      <div className="grid grid-cols-1 items-start gap-x-6 gap-y-8 lg:grid-cols-2">
        {CONTENT_GROUPS.map(([group, keys]) => (
          <section key={group} className="flex flex-col gap-3">
            <h2 className={h2Class}>{group}</h2>
            <ul className={`${cardClass} divide-ink/10 m-0 list-none divide-y p-0`}>
              {keys.map((k) => (
                <li key={k}>
                  <Link href={`/admin/content/${k}`} className={`${rowLink} justify-between`}>
                    {sectionTitle(k)}
                    <span aria-hidden="true" className="text-ink/50">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section className="flex flex-col gap-3">
          <h2 className={h2Class}>Résumé PDF</h2>
          <ResumePdf hasPdf={hasPdf} csrf={csrfToken(s)} />
        </section>
      </div>
    </div>
  );
}
