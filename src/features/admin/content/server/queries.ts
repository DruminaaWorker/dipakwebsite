import "server-only";
import { unstable_cache } from "next/cache";
import { db, MissingRow, readOr } from "@/lib/db/client";
import { firstText } from "../history";
import { SECTIONS, type SectionKey, type SectionValue } from "../sections";

export function getSection<K extends SectionKey>(key: K): Promise<SectionValue<K>> {
  const { schema, fallback } = SECTIONS[key];
  const read = unstable_cache(
    async () => {
      const [row] = await db()<{ data: unknown }[]>`
        select data from content_sections where key = ${key}`;
      if (!row) throw new MissingRow();
      return schema.parse(row.data);
    },
    ["content", key],
    { tags: [`content:${key}`] },
  );
  return readOr(key, fallback, read) as Promise<SectionValue<K>>;
}

export type Version = { id: string; replacedAt: Date; value: unknown; summary: string };
export type SectionHistory = { savedAt: Date | null; versions: Version[] };

/** For each section: when it was last saved, and what its last 10 saves replaced. */
export async function sectionHistory(keys: SectionKey[]) {
  const sql = db();
  const rows = await sql<{ id: string; key: string; at: Date; before: unknown }[]>`
    select id::text, entity_id as key, created_at as at, before from (
      select *, row_number() over (partition by entity_id order by created_at desc, id desc) as n
      from audit_log
      where entity = 'content' and action = 'content.save' and entity_id in ${sql(keys)}
    ) a
    where n <= 10
    order by created_at desc, id desc`;
  const out = Object.fromEntries(
    keys.map((k): [string, SectionHistory] => [k, { savedAt: null, versions: [] }]),
  );
  for (const r of rows) {
    const h = out[r.key];
    h.savedAt ??= r.at;
    if (r.before !== null)
      h.versions.push({
        id: r.id,
        replacedAt: r.at,
        value: r.before,
        summary: firstText(r.before),
      });
  }
  return out;
}
