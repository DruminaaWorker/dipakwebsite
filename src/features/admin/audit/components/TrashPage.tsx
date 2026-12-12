import { after } from "next/server";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { TRASH_DAYS, listTrash } from "../server/queries";
import { purgeTrash } from "../server/restore";
import { daysLeft } from "../timeline";
import TrashList from "./TrashList";

export default async function TrashPage() {
  const csrf = csrfToken(await requireAdmin());
  // Expired items are removed once the page has been sent, so nobody waits for it.
  after(() =>
    purgeTrash().catch((e) =>
      console.error("trash purge failed", { error: e instanceof Error ? e.name : "unknown" }),
    ),
  );
  const items = (await listTrash())
    .map((it) => ({ ...it, left: daysLeft(it.deletedAt, TRASH_DAYS) }))
    .filter((it) => it.left > 0);
  return <TrashList initial={items} days={TRASH_DAYS} csrf={csrf} />;
}
