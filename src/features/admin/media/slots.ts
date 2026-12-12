// Slot names, as stored in media_slots.slot (the migrations' CHECK uses the same pattern).
export const PROJECT_IMAGES = ["hero", "shot-1", "shot-2", "og"] as const;
export type ProjectImageName = (typeof PROJECT_IMAGES)[number];

/** Pages that can have their own share image. */
export const OG_PAGES = ["home", "work", "experience", "about", "contact", "resume"] as const;
export type OgPage = (typeof OG_PAGES)[number];

export const SLOT =
  /^(project:[0-9a-f-]{36}:(hero|shot-1|shot-2|og)|portrait|gallery:[0-9]{2}|chapter:[0-9]{2}|og:(home|work|experience|about|contact|resume))$/;

const two = (n: number) => String(n).padStart(2, "0");

export const projectSlot = (id: string, name: ProjectImageName) => `project:${id}:${name}`;
/** Same numbering the old /public file names used: gallery-01, chapter-01, ... */
export const gallerySlot = (i: number) => `gallery:${two(i + 1)}`;
export const chapterSlot = (i: number) => `chapter:${two(i + 1)}`;
export const ogSlot = (page: OgPage) => `og:${page}`;

export function parseProjectSlot(slot: string) {
  const m = /^project:([0-9a-f-]{36}):(hero|shot-1|shot-2|og)$/.exec(slot);
  return m ? { projectId: m[1], name: m[2] as ProjectImageName } : null;
}

export const objectPosition = (x: number, y: number) => `${x}% ${y}%`;

/** Cloudinary crop to the 1200×630 share-card size. */
export const ogImageUrl = (src: string) =>
  src.replace("/image/upload/", "/image/upload/c_fill,g_auto,w_1200,h_630,f_jpg,q_auto/");

const PROJECT_LABEL: Record<ProjectImageName, string> = {
  hero: "Cover",
  "shot-1": "Screenshot 1",
  "shot-2": "Screenshot 2",
  og: "Link preview",
};

/** Human label for "Used in" lists. */
export function slotLabel(slot: string, projectNames: Map<string, string>) {
  const p = parseProjectSlot(slot);
  if (p)
    return `${PROJECT_LABEL[p.name]} of “${projectNames.get(p.projectId) ?? "a deleted project"}”`;
  if (slot === "portrait") return "Your photo";
  const [kind, n] = slot.split(":");
  if (kind === "og") return `Link preview · ${n[0].toUpperCase()}${n.slice(1)} page`;
  return `${kind === "gallery" ? "About gallery" : "Experience chapter"} ${n}`;
}
