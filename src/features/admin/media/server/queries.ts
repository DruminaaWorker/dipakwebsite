import "server-only";
import { unstable_cache } from "next/cache";
import { deliveryUrl } from "@/lib/cloudinary";
import { db, readOr } from "@/lib/db/client";
import type { MediaItem, SiteImages } from "../schema";
import { objectPosition, parseProjectSlot, slotLabel } from "../slots";

const readSiteImages = unstable_cache(
  async (): Promise<SiteImages> => {
    const sql = db();
    const [rows, projects] = await Promise.all([
      sql<{ slot: string; public_id: string; alt: string; focal_x: number; focal_y: number }[]>`
        select s.slot, m.public_id, m.alt, m.focal_x, m.focal_y
        from media_slots s join media m on m.id = s.media_id
        where m.deleted_at is null`,
      sql<{ id: string; slug: string }[]>`select id, slug from projects where deleted_at is null`,
    ]);
    const slugOf = new Map(projects.map((p) => [p.id, p.slug]));
    const out: SiteImages = { slots: {}, projects: {} };
    for (const r of rows) {
      const img = {
        src: deliveryUrl(r.public_id),
        alt: r.alt,
        position: objectPosition(r.focal_x, r.focal_y),
      };
      const p = parseProjectSlot(r.slot);
      if (!p) out.slots[r.slot] = img;
      else {
        const slug = slugOf.get(p.projectId);
        if (slug) (out.projects[slug] ??= {})[p.name] = img;
      }
    }
    return out;
  },
  ["media:site"],
  // Project images are keyed by slug, so a slug change must refresh this too.
  { tags: ["media", "projects"] },
);

/** Every assigned image on the public site; empty (placeholders) when there is no DB. */
export const getSiteImages = () =>
  readOr<SiteImages>("media", { slots: {}, projects: {} }, readSiteImages);

export async function listMedia(): Promise<MediaItem[]> {
  const sql = db();
  const [rows, projects] = await Promise.all([
    sql<
      {
        id: string;
        public_id: string;
        name: string;
        alt: string;
        bytes: number;
        created_at: Date;
        width: number;
        height: number;
        focal_x: number;
        focal_y: number;
        slots: string[];
      }[]
    >`
      select m.id, m.public_id, m.name, m.alt, m.bytes, m.created_at, m.width, m.height, m.focal_x, m.focal_y,
             coalesce(array_agg(s.slot order by s.slot) filter (where s.slot is not null), '{}') as slots
      from media m left join media_slots s on s.media_id = m.id
      where m.deleted_at is null
      group by m.id
      order by m.created_at desc`,
    sql<{ id: string; name: string }[]>`select id, data->>'name' as name from projects`,
  ]);
  const names = new Map(projects.map((p) => [p.id, p.name]));
  return rows.map((r) => ({
    id: r.id,
    src: deliveryUrl(r.public_id),
    name: r.name,
    alt: r.alt,
    bytes: r.bytes,
    createdAt: r.created_at,
    width: r.width,
    height: r.height,
    focalX: r.focal_x,
    focalY: r.focal_y,
    slots: r.slots,
    usedIn: r.slots.map((s) => slotLabel(s, names)),
  }));
}

/** slot -> media id, for the pickers. */
export async function getAssignments(): Promise<Record<string, string>> {
  const rows = await db()<{ slot: string; media_id: string }[]>`
    select slot, media_id from media_slots`;
  return Object.fromEntries(rows.map((r) => [r.slot, r.media_id]));
}
