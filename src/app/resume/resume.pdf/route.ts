import { readResumePdf } from "@/features/admin/content";

export async function GET() {
  const pdf = await readResumePdf();
  if (!pdf) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Dipak-Lonkar-Resume.pdf"',
      "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
