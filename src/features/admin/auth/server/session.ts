import "server-only";
import { isIP } from "node:net";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db/client";
import { csrfFor, randomToken, safeEqual, sha256 } from "./crypto";

export const SESSION_COOKIE = "__Host-admin_session";
const ABSOLUTE_MS = 12 * 60 * 60_000;
const IDLE_MS = 30 * 60_000;
const PENDING_MS = 5 * 60_000;
const TOUCH_MS = 60_000;

export type Session = { id: string; adminId: string; mfaPassed: boolean; token: string };

/** Client IP as set by Vercel's proxy; "0.0.0.0" when absent or malformed (all such requests share one lockout bucket). */
export async function clientIp() {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  return isIP(ip) ? ip : "0.0.0.0";
}

/** Issues a new token (rotation) and sets the cookie. Pending sessions live 5 minutes, full ones 12 hours. */
export async function createSession(adminId: string, mfaPassed: boolean) {
  const token = randomToken();
  const ttl = mfaPassed ? ABSOLUTE_MS : PENDING_MS;
  const h = await headers();
  await db()`
    insert into sessions (admin_id, token_hash, mfa_passed, expires_at, ip, user_agent)
    values (${adminId}, ${sha256(token)}, ${mfaPassed}, ${new Date(Date.now() + ttl)},
            ${await clientIp()}, ${h.get("user-agent")?.slice(0, 300) ?? null})`;
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: ttl / 1000,
  });
}

/** The live session for this request, or null. Enforces absolute and idle expiry. One query per page render. */
export const readSession = cache(async (): Promise<Session | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [s] = await db()<
    { id: string; admin_id: string; mfa_passed: boolean; last_seen_at: Date }[]
  >`
    select id, admin_id, mfa_passed, last_seen_at from sessions
    where token_hash = ${sha256(token)}
      and expires_at > now()
      and last_seen_at > now() - make_interval(secs => ${IDLE_MS / 1000})`;
  if (!s) return null;
  if (Date.now() - s.last_seen_at.getTime() > TOUCH_MS)
    await db()`update sessions set last_seen_at = now() where id = ${s.id}`;
  return { id: s.id, adminId: s.admin_id, mfaPassed: s.mfa_passed, token };
});

/** Deletes this request's session row and cookie. */
export async function destroySession(id?: string) {
  if (id) await db()`delete from sessions where id = ${id}`;
  (await cookies()).delete(SESSION_COOKIE);
}

/** Full (2FA-passed) session or a redirect to the login page. Call in every admin page and action. */
export async function requireAdmin() {
  const s = await readSession();
  if (!s?.mfaPassed) redirect("/admin/login");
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
