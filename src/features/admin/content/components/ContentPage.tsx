import Link from "next/link";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { hasResumePdf } from "../server/resume";
import { CONTENT_GROUPS, sectionTitle } from "../sections";
import ResumePdf from "./ResumePdf";

const h2 = "font-display m-0 text-[28px] font-semibold tracking-[-.02em]";

export default async function ContentPage() {
  const s = await requireAdmin();
  const hasPdf = await hasResumePdf();
  return (
    <div className="flex flex-col gap-10">
      <h1 className="headline text-[clamp(40px,5vw,72px)] uppercase">Content</h1>
      {CONTENT_GROUPS.map(([group, keys]) => (
        <section key={group} className="flex flex-col gap-3">
          <h2 className={h2}>{group}</h2>
          <ul className="m-0 list-none p-0">
            {keys.map((k) => (
              <li key={k} className="border-ink/20 border-t">
                <Link href={`/admin/content/${k}`} className="hover:text-accent block py-3">
                  {sectionTitle(k)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="flex flex-col gap-3">
        <h2 className={h2}>Résumé PDF</h2>
        <ResumePdf hasPdf={hasPdf} csrf={csrfToken(s)} />
      </section>
    </div>
  );
}
