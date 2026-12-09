import { NextResponse, type NextRequest } from "next/server";
import { ContactSchema } from "@/content/schema";
import { saveContactMessage } from "@/features/admin/inbox";
import { dbConfigured } from "@/lib/db/client";
import { emailConfigured, sendContactEmail } from "@/lib/email";
import { allow } from "@/lib/rate-limit";

const MAX_BYTES = 16_000;
const fail = (status: number, error: string, extra?: object) =>
  NextResponse.json({ ok: false, error, ...extra }, { status });

export async function POST(req: NextRequest) {
  // Same-origin only: browsers always send Origin on cross-site POSTs.
  const origin = req.headers.get("origin");
  if (origin && URL.parse(origin)?.host !== req.headers.get("host")) return fail(403, "forbidden");

  if (!req.headers.get("content-type")?.includes("application/json"))
    return fail(415, "unsupported");
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) return fail(413, "too_large");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!allow(ip)) return fail(429, "rate_limited");

  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BYTES) return fail(413, "too_large");
    body = JSON.parse(raw);
  } catch {
    return fail(400, "invalid_json");
  }

  // Honeypot filled: pretend success so bots learn nothing.
  if (body && typeof body === "object" && "website" in body && body.website)
    return NextResponse.json({ ok: true });

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return fail(400, "invalid", { fields });
  }

  // Saved before emailing, so a failed email never loses a message. Without a DB: email only, as before.
  let saved = false;
  let alert = true;
  if (dbConfigured()) {
    try {
      const r = await saveContactMessage(parsed.data, ip);
      if (r.limited) return fail(429, "rate_limited");
      saved = true;
      alert = r.alert;
    } catch (e) {
      console.error("contact: save failed:", e instanceof Error ? e.name : "unknown");
    }
  }
  if (!alert) return NextResponse.json({ ok: true });

  if (!emailConfigured()) return saved ? NextResponse.json({ ok: true }) : fail(503, "not_configured");

  try {
    await sendContactEmail(parsed.data);
  } catch (e) {
    // Status only; never the visitor's data.
    // Name and SMTP code only: messages can echo addresses.
    const code = e && typeof e === "object" && "code" in e ? String(e.code) : undefined;
    console.error("contact: delivery failed", { error: e instanceof Error ? e.name : "unknown", code });
    if (!saved) return fail(502, "delivery_failed");
  }
  return NextResponse.json({ ok: true });
}
