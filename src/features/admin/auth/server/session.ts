import "server-only";
import { isIP } from "node:net";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db/client";
import { csrfFor, randomToken, safeEqual, sha256 } from "./crypto";

export const SESSION_COOKIE = "__Host-admin_session";
export const ABSOLUTE_MS = 12 * 60 * 60_000;
export const IDLE_MS = 30 * 60_000;
const PENDING_MS = 5 * 60_000;
const TOUCH_MS = 60_000;

export type Session = {
  id: string;
  adminId: string;
  loginId: string;
  mfaPassed: boolean;
  expiresAt: Date;
  token: string;
};

/** Client IP as set by Vercel's proxy; "0.0.0.0" when absent or malformed (all such requests share one lockout bucket). */
export async function clientIp() {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  return isIP(ip) ? ip : "0.0.0.0";
}

export const userAgent = async () => (await headers()).get("user-agent")?.slice(0, 300) ?? null;

/** Issues a new token (rotation) and sets the cookie. Pending sessions live 5 minutes, full ones 12 hours. */
export async function createSession(adminId: string, mfaPassed: boolean) {
  const token = randomToken();
  const ttl = mfaPassed ? ABSOLUTE_MS : PENDING_MS;
  await db()`
    insert into sessions (admin_id, token_hash, mfa_passed, expires_at, ip, user_agent)
    values (${adminId}, ${sha256(token)}, ${mfaPassed}, ${new Date(Date.now() + ttl)},
            ${await clientIp()}, ${await userAgent()})`;
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    // A full session's cookie outlives it by a day, so an ended session can be told apart from no session.
    // The database decides when it really ends.
    maxAge: (mfaPassed ? ttl + 86_400_000 : ttl) / 1000,
  });
}

/** The live session for this request, or null. Enforces absolute and idle expiry. One query per page render. */
export const readSession = cache(async (): Promise<Session | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [s] = await db()<
    {
      id: string;
      admin_id: string;
      email: string;
      mfa_passed: boolean;
      last_seen_at: Date;
      expires_at: Date;
    }[]
  >`
    select s.id, s.admin_id, a.email, s.mfa_passed, s.last_seen_at, s.expires_at
    from sessions s join admin_user a on a.id = s.admin_id
    where s.token_hash = ${sha256(token)}
      and s.expires_at > now()
      and s.last_seen_at > now() - make_interval(secs => ${IDLE_MS / 1000})`;
  if (!s) return null;
  if (Date.now() - s.last_seen_at.getTime() > TOUCH_MS)
    await db()`update sessions set last_seen_at = now() where id = ${s.id}`;
  return {
    id: s.id,
    adminId: s.admin_id,
    loginId: s.email,
    mfaPassed: s.mfa_passed,
    expiresAt: s.expires_at,
    token,
  };
});

/** Deletes this request's session row and cookie. */
export async function destroySession(id?: string) {
  if (id) await db()`delete from sessions where id = ${id}`;
  (await cookies()).delete(SESSION_COOKIE);
}

/** Full (2FA-passed) session or a redirect to the login page. Call in every admin page and action. */
export async function requireAdmin() {
  const s = await readSession();
  if (!s?.mfaPassed) {
    const ended = !s && (await cookies()).has(SESSION_COOKIE);
    redirect(ended ? "/admin/login?ended=1" : "/admin/login");
  }
  return s;
}

/** Full session or null, for places that must not redirect (e.g. draft-mode reads on public pages). */
export async function getAdminSession() {
  const s = await readSession();
  return s?.mfaPassed ? s : null;
}

export async function requireCsrf(s: Session, form: FormData) {
  const sent = form.get("csrf");
  if (typeof sent !== "string" || !safeEqual(sent, csrfFor(s.token))) redirect("/admin/login");
}

export const csrfToken = (s: Session) => csrfFor(s.token);
