import { redirect } from "next/navigation";

/** Old message links (/admin/inbox/<id>) open in the inbox beside the list. */
export default async function MessagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/admin/inbox?m=${encodeURIComponent(id)}`);
}
