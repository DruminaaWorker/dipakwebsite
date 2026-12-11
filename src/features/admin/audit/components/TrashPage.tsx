import Image from "next/image";
import { after } from "next/server";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { Empty, PageHeader, cardClass } from "@/features/admin/shared/ui";
import { TRASH_DAYS, listTrash } from "../server/queries";
import { purgeTrash } from "../server/restore";
import RestoreButton from "./RestoreButton";

const KIND = { project: "Project", media: "Image", message: "Message" };
const DAY = 86_400_000;

export default async function TrashPage() {
  const csrf = csrfToken(await requireAdmin());
  // Expired items are removed once the page has been sent, so nobody waits for it.
  after(() =>
    purgeTrash().catch((e) =>
      console.error("trash purge failed", { error: e instanceof Error ? e.name : "unknown" }),
    ),
  );
  const items = (await listTrash())
    .map((it) => ({
      ...it,
      left: TRASH_DAYS - Math.floor((Date.now() - it.deletedAt.getTime()) / DAY),
    }))
    .filter((it) => it.left > 0);
  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        title="Trash"
        note={`Deleted items stay here for ${TRASH_DAYS} days, then they are removed for good.`}
      />
      {items.length ? (
        <ul className={`${cardClass} divide-ink/10 m-0 list-none divide-y p-0`}>
          {items.map((it) => (
            <li
              key={`${it.kind}:${it.id}`}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5"
            >
              <span className="flex min-w-0 items-center gap-4">
                {it.src && (
                  <span className="bg-ink/10 relative size-12 shrink-0 overflow-hidden">
                    <Image src={it.src} alt="" fill sizes="48px" className="object-cover" />
                  </span>
                )}
                <span className="min-w-0 break-words">
                  <span className="font-medium">{it.label}</span>
                  <span className="text-ink/70 block text-[15px]">
                    {KIND[it.kind]} · {it.left} {it.left === 1 ? "day" : "days"} left
                  </span>
                </span>
              </span>
              <RestoreButton
                kind="trash"
                fields={{ kind: it.kind, id: it.id }}
                label="Restore"
                confirmText={`Restore this ${KIND[it.kind].toLowerCase()}?`}
                csrf={csrf}
              />
            </li>
          ))}
        </ul>
      ) : (
        <Empty>The trash is empty.</Empty>
      )}
    </div>
  );
}
