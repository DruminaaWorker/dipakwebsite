import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { clientIp, requireAdmin, requireCsrf } from "@/features/admin/auth";
import { saveResumePdf } from "./service";

// A route, not a server action: the PDF needs a larger body than the 1 MB server-action limit.
const MAX_BODY = 4.5 * 1024 * 1024;

export async function resumeUploadPOST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin || URL.parse(origin)?.host !== req.headers.get("host"))
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  if (Number(req.headers.get("content-length") ?? MAX_BODY + 1) > MAX_BODY)
    return NextResponse.json(
      { ok: false, error: "Upload a PDF file of 4 MB or less." },
      { status: 413 },
    );

  const s = await requireAdmin();
  const form = await req.formData();
  await requireCsrf(s, form);
  const file = form.get("file");
  if (!(file instanceof File))
    return NextResponse.json({ ok: false, error: "Choose a PDF file." }, { status: 400 });

  try {
    const r = await saveResumePdf(
      { adminId: s.adminId, ip: await clientIp() },
      Buffer.from(await file.arrayBuffer()),
    );
    return NextResponse.json(r, { status: r.ok ? 200 : 400 });
  } catch (e) {
    console.error("resume upload failed", { error: e instanceof Error ? e.name : "unknown" });
    return NextResponse.json(
      { ok: false, error: "Something went wrong. Nothing was saved." },
      { status: 500 },
    );
  }
}
