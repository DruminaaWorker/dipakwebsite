import "server-only";
import { unstable_cache } from "next/cache";
import { db, MissingRow, readOr } from "@/lib/db/client";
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
