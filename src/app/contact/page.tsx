import Frag from "@/components/ui/Frag";
import SectionHeader from "@/components/ui/SectionHeader";
import { getSection } from "@/features/admin/content";
import ContactForm from "@/features/contact/ContactForm";
import CopyEmail from "@/features/contact/CopyEmail";
import { pageMetadata } from "@/features/admin/seo";
import { pad2, whatsappLink } from "@/lib/utils";

export const generateMetadata = () => pageMetadata("contact");

const info = "flex flex-col gap-2.5 border-t border-paper/20 pt-[2vh]";

export default async function ContactPage() {
  const [services, site] = await Promise.all([
    getSection("services.services"),
    getSection("site.settings"),
  ]);
  const socials = [
    [
      "LinkedIn",
      site.linkedin,
      site.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, ""),
    ],
    ["GitHub", site.github, site.github.replace(/^https?:\/\/(www\.)?github\.com\//, "")],
    ["WhatsApp", site.whatsapp && whatsappLink(site.whatsapp), site.whatsapp],
  ].filter(([, href]) => href);

  return (
    <main>
      <section
        data-sec="Contact"
        className="bg-ink text-paper flex min-h-screen flex-col justify-end gap-[6vh] px-[max(20px,4vw)] pt-[20vh] pb-[8vh]"
      >
        <div className="mono-label flex flex-wrap justify-between gap-[4vw]">
          <span className="flex items-center gap-2.5">
            <span className="bg-accent animate-pulse-dot size-2 rounded-full" />
            Available for new projects
          </span>
          <span className="text-muted">Usually replies within 2 days</span>
        </div>
        <h1 className="headline text-[clamp(52px,10.5vw,200px)] leading-[.84] uppercase max-md:text-[15vw]">
          <Frag>Let’s make</Frag>
          <Frag delay={150}>something</Frag>
          <Frag delay={300} className="text-accent">
            meaningful.
          </Frag>
        </h1>
        {site.email && <CopyEmail email={site.email} />}
        <div className="grid grid-cols-1 gap-[max(12px,2vw)] md:grid-cols-3">
          {socials.map(([k, href, handle]) => (
            <a
              key={k}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              data-scrh
              className={`${info} text-paper hover:text-accent`}
            >
              <span className="mono-label text-muted">{k}</span>
              <span data-scrt className="text-[24px]">
                {handle} ↗
              </span>
            </a>
          ))}
          <div className={info}>
            <span className="mono-label text-muted">Based in</span>
            <span className="text-[24px]">Ahmedabad, India</span>
          </div>
        </div>
      </section>
      <section data-sec="Services" className="bg-paper text-ink section-y px-[max(20px,4vw)]">
        <SectionHeader title="Services" label="(01) What I can help with" />
        <div className="grid grid-cols-1 gap-[max(28px,3vw)] sm:grid-cols-2 md:grid-cols-4">
          {services.map((s, i) => (
            <div
              key={s.title}
              data-fade
              className="border-ink/20 flex flex-col gap-3 border-t pt-[3vh]"
            >
              <span className="mono-label">{pad2(i + 1)}</span>
              <span className="font-display text-[26px] font-medium tracking-[-.02em]">
                {s.title}
              </span>
              <span className="text-[17px] leading-[1.55]">{s.desc}</span>
            </div>
          ))}
        </div>
      </section>
      <ContactForm />
    </main>
  );
}
