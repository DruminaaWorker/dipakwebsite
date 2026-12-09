import { NextResponse, type NextRequest } from "next/server";

// Must match SESSION_COOKIE in features/admin/auth/server/session.ts (not imported: that module is server-only/Node).
const SESSION_COOKIE = "__Host-admin_session";
const TOKEN = /^[A-Za-z0-9_-]{43}$/;

/** First gate only: a well-formed session cookie. Every admin page and action re-checks the session in the DB. */
export function middleware(req: NextRequest) {
  if (req.nextUrl.pathname === "/admin/login") return NextResponse.next();
  if (TOKEN.test(req.cookies.get(SESSION_COOKIE)?.value ?? "")) return NextResponse.next();
  if (req.nextUrl.pathname.startsWith("/api/"))
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  return NextResponse.redirect(new URL("/admin/login", req.url));
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
