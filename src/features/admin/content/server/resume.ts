import "server-only";
import { unstable_cache } from "next/cache";
import { db, readOr } from "@/lib/db/client";

const hasPdf = unstable_cache(
  async () => {
    const [row] = await db()`select 1 from files where key = 'resume'`;
    return !!row;
  },
  ["files:resume"],
  { tags: ["files:resume"] },
);

/** Whether the résumé page shows its Download button. */
export const hasResumePdf = () => readOr("resume pdf", false, hasPdf);

/** Size and upload time of the live PDF, for the admin. */
export async function resumeInfo() {
  const [row] = await db()<{ bytes: number; updatedAt: Date }[]>`
    select bytes, updated_at as "updatedAt" from files where key = 'resume'`;
  return row ?? null;
}

export const readResumePdf = () =>
  readOr<Buffer | null>("resume pdf", null, async () => {
    const [row] = await db()<{ content: Buffer }[]>`select content from files where key = 'resume'`;
    return row?.content ?? null;
  });
