// One-time import of src/content into Supabase. Insert-only: rows that already exist are left untouched.
// Run: npx tsx --env-file=.env.local scripts/import-content.ts   (needs DATABASE_URL_DIRECT)
import postgres from "postgres";
import { projects } from "@/content/projects";
import { SECTIONS } from "@/features/admin/content/sections";

async function main() {
  const url = process.env.DATABASE_URL_DIRECT;
  if (!url) throw new Error("DATABASE_URL_DIRECT is not set");
  const sql = postgres(url, { max: 1 });
  try {
    const [p, s] = await sql.begin(async (tx) => {
      let p = 0;
      let s = 0;
      for (const [i, { slug, featured, ...data }] of projects.entries()) {
        const r = await tx`
          insert into projects (slug, status, featured, sort_order, data)
          values (${slug}, 'published', ${featured}, ${i}, ${tx.json(data)})
          on conflict (slug) do nothing`;
        p += r.count;
      }
      for (const [key, { schema, fallback }] of Object.entries(SECTIONS)) {
        const data = schema.parse(fallback) as postgres.JSONValue;
        const r = await tx`
          insert into content_sections (key, data) values (${key}, ${tx.json(data)})
          on conflict (key) do nothing`;
        s += r.count;
      }
      return [p, s];
    });
    console.log(
      `Inserted ${p}/${projects.length} projects and ${s}/${Object.keys(SECTIONS).length} sections.`,
    );
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error("import failed:", e instanceof Error ? e.message : "unknown");
  process.exit(1);
});
