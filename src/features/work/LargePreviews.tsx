import Link from "next/link";
import ImageSlot from "@/components/ui/ImageSlot";
import SectionHeader from "@/components/ui/SectionHeader";
import { getSiteImages } from "@/features/admin/media";
import { getPublishedProjects } from "@/features/admin/projects";
import { pad2 } from "@/lib/utils";

export default async function LargePreviews() {
  const [projects, images] = await Promise.all([getPublishedProjects(), getSiteImages()]);
  const featuredProjects = projects.filter((p) => p.featured);
  return (
    <section data-sec="Featured" className="bg-ink text-paper section-y px-[max(20px,4vw)]">
      <SectionHeader title="Featured" label="(02) Large previews" large muted />
      <div className="grid grid-cols-1 items-start gap-[max(28px,4vw)] md:grid-cols-2">
        {featuredProjects.map((p, i) => (
          <Link
            key={p.slug}
            href={`/work/${p.slug}`}
            data-cursor="View"
            data-tilt
            className={`text-paper hover:text-paper flex flex-col gap-[2vh] ${i % 2 ? "md:mt-[18vh]" : ""}`}
          >
            <ImageSlot
              src={images.projects[p.slug]?.hero?.src ?? null}
              position={images.projects[p.slug]?.hero?.position}
              alt={images.projects[p.slug]?.hero?.alt || `${p.name} screenshot`}
              aspect="4 / 5"
              sizes="(min-width: 768px) 46vw, 92vw"
            />
            <span className="mono-label flex justify-between gap-[max(12px,2vw)]">
              <span>
                {pad2(projects.indexOf(p) + 1)} {p.name}
              </span>
              <span className="text-muted">{p.year}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
