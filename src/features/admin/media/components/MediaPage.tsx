import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { getSection } from "@/features/admin/content";
import { getAssignments, listMedia } from "../server/queries";
import { OG_PAGES, chapterSlot, gallerySlot, ogSlot } from "../slots";
import MediaManager, { type Place } from "./MediaManager";

export default async function MediaPage() {
  const csrf = csrfToken(await requireAdmin());
  const [items, assigned, gallery, chapters] = await Promise.all([
    listMedia(),
    getAssignments(),
    getSection("about.gallery"),
    getSection("experience.chapters"),
  ]);
  // Every place outside projects that shows one image.
  const places: Place[] = [
    { slot: "portrait", label: "Your photo (Home and About)" },
    ...gallery.map((g, i) => ({ slot: gallerySlot(i), label: `About gallery: ${g.caption}` })),
    ...chapters.map((c, i) => ({ slot: chapterSlot(i), label: `Experience: ${c.role}` })),
    ...OG_PAGES.map((p) => ({
      slot: ogSlot(p),
      label: `Link preview: ${p[0].toUpperCase()}${p.slice(1)} page`,
    })),
  ];
  return <MediaManager initial={{ items, assigned }} places={places} csrf={csrf} />;
}
