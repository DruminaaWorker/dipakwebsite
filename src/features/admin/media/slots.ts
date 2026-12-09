// Slot names, as stored in media_slots.slot (the migration's CHECK uses the same pattern).
export const PROJECT_IMAGES = ["hero", "shot-1", "shot-2"] as const;
export type ProjectImageName = (typeof PROJECT_IMAGES)[number];

export const SLOT =
  /^(project:[0-9a-f-]{36}:(hero|shot-1|shot-2)|portrait|gallery:[0-9]{2}|chapter:[0-9]{2})$/;

const two = (n: number) => String(n).padStart(2, "0");

export const projectSlot = (id: string, name: ProjectImageName) => `project:${id}:${name}`;
/** Same numbering the old /public file names used: gallery-01, chapter-01, ... */
export const gallerySlot = (i: number) => `gallery:${two(i + 1)}`;
export const chapterSlot = (i: number) => `chapter:${two(i + 1)}`;

export function parseProjectSlot(slot: string) {
  const m = /^project:([0-9a-f-]{36}):(hero|shot-1|shot-2)$/.exec(slot);
  return m ? { projectId: m[1], name: m[2] as ProjectImageName } : null;
}

export const objectPosition = (x: number, y: number) => `${x}% ${y}%`;

/** Human label for "Used in" lists. */
export function slotLabel(slot: string, projectNames: Map<string, string>) {
  const p = parseProjectSlot(slot);
  if (p) return `${projectNames.get(p.projectId) ?? "Deleted project"} · ${p.name}`;
  if (slot === "portrait") return "Portrait";
  const [kind, n] = slot.split(":");
  return `${kind === "gallery" ? "Gallery" : "Chapter"} ${n}`;
}
