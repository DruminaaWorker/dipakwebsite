import "server-only";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { requireAdmin } from "@/features/admin/auth";

/** GET /api/admin/preview?slug=… turns preview on and opens the case study; ?exit=1 turns it off. */
export async function previewGET(req: NextRequest) {
  await requireAdmin();
  const dm = await draftMode();
  const params = req.nextUrl.searchParams;
  if (params.has("exit")) {
    dm.disable();
    redirect("/admin/projects");
  }
  const slug = params.get("slug") ?? "";
  if (!/^[a-z0-9-]+$/.test(slug)) return new Response("Bad request", { status: 400 });
  dm.enable();
  redirect(`/work/${slug}`);
}
