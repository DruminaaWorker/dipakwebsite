import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { getSection } from "@/features/admin/content";
import { PageHeader, cardClass, h2Class } from "@/features/admin/shared/ui";
import { getAssignments, listMedia } from "../server/queries";
import { OG_PAGES, chapterSlot, gallerySlot, ogSlot } from "../slots";
import MediaLibrary from "./MediaLibrary";
import MediaPicker from "./MediaPicker";
import UploadButton from "./UploadButton";

export default async function MediaPage() {
  const csrf = csrfToken(await requireAdmin());
  const [items, assigned, gallery, chapters] = await Promise.all([
    listMedia(),
    getAssignments(),
    getSection("about.gallery"),
    getSection("experience.chapters"),
  ]);
  const options = items.map(({ id, src, alt }) => ({ id, src, alt }));
  const groups = [
    {
      title: "You",
      slots: [{ slot: "portrait", label: "Your photo (home and About pages)" }],
    },
    {
      title: "About page gallery",
      slots: gallery.map((g, i) => ({ slot: gallerySlot(i), label: g.caption })),
    },
    {
      title: "Experience page",
      slots: chapters.map((c, i) => ({ slot: chapterSlot(i), label: c.role })),
    },
    {
      title: "Link previews (when someone shares a page)",
      slots: OG_PAGES.map((p) => ({
        slot: ogSlot(p),
        label: `${p[0].toUpperCase()}${p.slice(1)} page`,
      })),
    },
  ];

  return (
    <div className="flex flex-col gap-9">
      <PageHeader
        title="Images"
        note="Upload images here, then choose where each one appears. Project images are set on each project’s edit page."
      >
        <UploadButton csrf={csrf} primary />
      </PageHeader>
      <section className="flex flex-col gap-4">
        <h2 className={h2Class}>Your images ({items.length})</h2>
        <MediaLibrary items={items} csrf={csrf} />
      </section>
      <section className="flex flex-col gap-4">
        <h2 className={h2Class}>Where images appear</h2>
        {groups.map((g) => (
          <details key={g.title} className={cardClass}>
            <summary className="cursor-pointer px-5 py-4 font-medium">
              {g.title}{" "}
              <span className="text-ink/70 font-normal">
                ({g.slots.filter((x) => assigned[x.slot]).length} of {g.slots.length} set)
              </span>
            </summary>
            <div className="divide-ink/10 border-ink/10 divide-y border-t">
              {g.slots.map((x) => (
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
          </details>
        ))}
      </section>
    </div>
  );
}
