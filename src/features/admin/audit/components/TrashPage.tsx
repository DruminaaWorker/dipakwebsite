import Image from "next/image";
import { csrfToken, requireAdmin } from "@/features/admin/auth";
import { TRASH_DAYS, listTrash } from "../server/queries";
import { purgeTrash } from "../server/restore";
import RestoreButton from "./RestoreButton";

const KIND = { project: "Project", media: "Image", message: "Message" };
const DAY = 86_400_000;

export default async function TrashPage() {
  const s = await requireAdmin();
  await purgeTrash().catch((e) =>
    console.error("trash purge failed", { error: e instanceof Error ? e.name : "unknown" }),
  );
  const items = await listTrash();
  const csrf = csrfToken(s);
  return (
    <div className="flex max-w-[1000px] flex-col gap-8">
      <h1 className="headline text-[clamp(40px,5vw,72px)] uppercase">Trash</h1>
      <p className="m-0 opacity-80">
        Deleted items stay here for {TRASH_DAYS} days, then they are removed for good.
      </p>
      {items.length ? (
        <ul className="m-0 list-none p-0">
          {items.map((it) => {
            const left = Math.max(0, TRASH_DAYS - Math.floor((Date.now() - it.deletedAt.getTime()) / DAY));
            return (
              <li
                key={`${it.kind}:${it.id}`}
                className="border-ink/20 flex flex-wrap items-center justify-between gap-4 border-t py-3"
              >
                <span className="flex items-center gap-4">
                  {it.src && (
                    <span className="bg-ink relative size-12 shrink-0 overflow-hidden">
                      <Image src={it.src} alt="" fill sizes="48px" className="object-cover" />
                    </span>
                  )}
                  <span>
                    <span className="mono-label text-[12px] opacity-70">{KIND[it.kind]} · </span>
                    {it.label}
                    <span className="mono-label block text-[12px] opacity-70">
                      {left} {left === 1 ? "day" : "days"} left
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
            );
          })}
        </ul>
      ) : (
        <p className="m-0">The trash is empty.</p>
      )}
    </div>
  );
}
