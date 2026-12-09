import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { getSection } from "@/features/admin/content";
import { getAssignments, listMedia } from "../server/queries";
import { OG_PAGES, chapterSlot, gallerySlot, ogSlot } from "../slots";
import MediaLibrary from "./MediaLibrary";
import MediaPicker from "./MediaPicker";
import UploadButton from "./UploadButton";

const h2 = "font-display m-0 text-[28px] font-semibold tracking-[-.02em]";

export default async function MediaPage() {
  const s = await requireAdmin();
  const csrf = csrfToken(s);
  const [items, assigned, gallery, chapters] = await Promise.all([
    listMedia(),
    getAssignments(),
    getSection("about.gallery"),
    getSection("experience.chapters"),
  ]);
  const options = items.map(({ id, src, alt }) => ({ id, src, alt }));
  const slots = [
    { slot: "portrait", label: "Portrait (home and About)" },
    ...gallery.map((g, i) => ({ slot: gallerySlot(i), label: `About gallery: ${g.caption}` })),
    ...chapters.map((c, i) => ({ slot: chapterSlot(i), label: `Experience chapter: ${c.role}` })),
    ...OG_PAGES.map((p) => ({ slot: ogSlot(p), label: `Share image: ${p} page (1200×630 crop)` })),
  ];

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="headline text-[clamp(40px,5vw,72px)] uppercase">Media</h1>
        <UploadButton csrf={csrf} />
      </div>
      <section className="flex flex-col gap-2">
        <h2 className={h2}>Site images</h2>
        <p className="m-0 max-w-[640px] opacity-80">
          Project images are set on each project’s edit page.
        </p>
        <div>
          {slots.map((x) => (
            <MediaPicker
              key={x.slot}
              slot={x.slot}
              label={x.label}
              options={options}
              current={assigned[x.slot]}
              csrf={csrf}
            />
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-6">
        <h2 className={h2}>Library</h2>
        <MediaLibrary items={items} csrf={csrf} />
      </section>
    </div>
  );
}
