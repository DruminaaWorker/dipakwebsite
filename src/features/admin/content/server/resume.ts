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

export const readResumePdf = () =>
  readOr<Buffer | null>("resume pdf", null, async () => {
    const [row] = await db()<{ content: Buffer }[]>`select content from files where key = 'resume'`;
    return row?.content ?? null;
  });
