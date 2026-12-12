import Link from "next/link";
import Frag from "@/components/ui/Frag";
import { getSection, hasResumePdf } from "@/features/admin/content";
import { getPublishedProjects } from "@/features/admin/projects";
import { pageMetadata } from "@/features/admin/seo";

const summary =
  "Software developer building web apps, mobile apps and internal tools end to end, from database design to the interface, with a steady focus on security.";

export const generateMetadata = () => pageMetadata("resume");

const asideHead = "mono-label border-t border-ink/20 pt-[2vh]";
const asideLink =
  "tap text-[17px] text-ink [overflow-wrap:anywhere] hover:text-ink hover:underline hover:decoration-accent";
const row =
  "grid grid-cols-1 gap-[max(12px,2vw)] border-t border-ink/20 pt-[3vh] md:grid-cols-[150px_minmax(0,1fr)]";
const h2 = "headline text-[clamp(34px,7vw,110px)]";

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="flex max-w-[640px] flex-col gap-2.5">
      {items.map((t) => (
        <li key={t} className="grid grid-cols-[20px_minmax(0,1fr)] text-[17px] leading-[1.55]">
          <span aria-hidden="true" className="text-accent">
            /
          </span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function ResumePage() {
  const [cvExperience, cvSecurity, cvSkills, education, languages, projects, site, hasPdf] =
    await Promise.all([
      getSection("resume.experience"),
      getSection("resume.security"),
      getSection("resume.skills"),
      getSection("experience.education"),
      getSection("resume.languages"),
      getPublishedProjects(),
      getSection("site.settings"),
      hasResumePdf(),
    ]);
  return (
    <main>
      <section
        data-sec="Résumé"
        className="bg-ink text-paper flex min-h-[78vh] flex-col justify-end gap-[5vh] px-[max(20px,4vw)] pt-[22vh] pb-[7vh]"
      >
        <div className="mono-label text-muted flex flex-wrap justify-between gap-[4vw]">
          <span data-scr className="whitespace-nowrap">
            (CV) Dipak Lonkar
          </span>
          <span className="whitespace-nowrap">Updated December 2026</span>
        </div>
        <h1 className="headline text-[min(22vw,360px)] leading-[.78] uppercase">
          <Frag>Résumé</Frag>
        </h1>
        <div className="border-paper/20 grid grid-cols-1 items-end gap-[max(28px,4vw)] border-t pt-[3vh] md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <span className="mono-label text-muted leading-[1.7]">
            Independent software developer
            <br />
            Ahmedabad, India
          </span>
          <div className="flex flex-col gap-[4vh]">
            <p data-fade className="m-0 max-w-[640px] text-[clamp(18px,1.7vw,24px)] leading-[1.45]">
              {summary}
            </p>
            {(hasPdf || site.email) && (
              <div className="mono-label flex flex-wrap gap-3 text-[13px]">
                {hasPdf && (
                  <a
                    href="/resume/resume.pdf"
                    download="Dipak-Lonkar-Resume.pdf"
                    data-cursor="Get"
                    data-magnet
                    className="bg-accent text-ink hover:bg-paper hover:text-ink px-[22px] py-4 whitespace-nowrap"
                  >
                    Download PDF ↓
                  </a>
                )}
                {site.email && (
                  <a
                    href={`mailto:${site.email}`}
                    data-cursor="Mail"
                    className="border-paper/35 text-paper hover:border-accent hover:text-accent border px-[22px] py-4 whitespace-nowrap"
                  >
                    Email me
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <section data-sec="CV" className="bg-paper text-ink px-[max(20px,4vw)] py-[14vh]">
        <div className="grid grid-cols-1 items-start gap-[max(28px,5vw)] md:grid-cols-[minmax(240px,1fr)_minmax(0,2.4fr)]">
          <aside className="flex flex-col gap-[5vh] md:sticky md:top-[100px]">
            <div className="flex flex-col gap-3.5">
              <h2 className={asideHead}>Contact</h2>
              {site.email && (
                <a href={`mailto:${site.email}`} className={asideLink}>
                  {site.email}
                </a>
              )}
              {site.linkedin && (
                <a
                  href={site.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={asideLink}
                >
                  {site.linkedin.replace(/^https?:\/\/(www\.)?/, "")}
                </a>
              )}
              {site.github && (
                <a
                  href={site.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={asideLink}
                >
                  {site.github.replace(/^https?:\/\/(www\.)?/, "")}
                </a>
              )}
              <span className="text-[17px]">Ahmedabad, India</span>
            </div>
            <div className="flex flex-col gap-3.5">
              <h2 className={asideHead}>Education</h2>
              <span className="font-display text-[22px] leading-[1.2] font-semibold tracking-[-.02em]">
                {education.title}
              </span>
              <span className="text-[17px] leading-[1.5]">Silver Oak University, Ahmedabad</span>
              <span className="mono-label">{education.years}</span>
            </div>
            <div className="flex flex-col gap-3.5">
              <h2 className={asideHead}>Skills</h2>
              {cvSkills.map((k) => (
                <div key={k.group} className="flex flex-col gap-1.5">
                  <span className="font-display text-[18px] font-semibold tracking-[-.01em]">
                    {k.group}
                  </span>
                  <span className="text-[16px] leading-[1.5]">{k.items}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-3.5">
              <h2 className={asideHead}>Languages</h2>
              <span className="text-[17px] leading-[1.6]">{languages}</span>
            </div>
          </aside>

          <div className="flex min-w-0 flex-col gap-[12vh]">
            <div className="flex flex-col gap-[4vh]">
              <h2 className={h2}>
                <Frag>Experience</Frag>
              </h2>
              {cvExperience.map((e) => (
                <article key={e.role} data-fade className={row}>
                  <span className="mono-label leading-[1.7]">{e.date}</span>
                  <div className="flex flex-col gap-3">
                    <h3 className="font-display m-0 text-[clamp(24px,2.4vw,36px)] leading-[1.1] font-semibold tracking-[-.025em]">
                      {e.role}
                    </h3>
                    <span className="mono-label">{e.org}</span>
                    <div className="mt-1.5">
                      <Bullets items={e.points} />
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="flex flex-col gap-[4vh]">
              <h2 className={h2}>
                <Frag>Projects</Frag>
              </h2>
              {projects.map((p) => (
                <article key={p.slug} data-fade className={row}>
                  <span className="mono-label leading-[1.7]">{p.year}</span>
                  <div className="flex flex-col gap-2.5">
                    <h3 className="font-display m-0 text-[clamp(22px,2vw,30px)] leading-[1.15] font-semibold tracking-[-.02em]">
                      <Link
                        href={`/work/${p.slug}`}
                        data-cursor="View"
                        className="tap text-ink hover:text-ink hover:decoration-accent hover:underline hover:decoration-[3px]"
                      >
                        {p.name} →
                      </Link>
                    </h3>
                    <span className="mono-label">
                      {p.category} · {p.role}
                    </span>
                    <p className="m-0 max-w-[640px] text-[17px] leading-[1.55]">{p.desc}</p>
                    <span className="mono-label opacity-80">{p.stack.join(" · ")}</span>
                  </div>
                </article>
              ))}
            </div>
            <div className="flex flex-col gap-[4vh]">
              <h2 className={h2}>
                <Frag>Security</Frag>
              </h2>
              <article data-fade className={row}>
                <span className="mono-label leading-[1.7]">Ongoing</span>
                <Bullets items={cvSecurity} />
              </article>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
