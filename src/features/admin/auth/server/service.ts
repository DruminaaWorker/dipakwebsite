import "server-only";
import { hash, verify } from "@node-rs/argon2";
import { record } from "@/features/admin/audit";
import { db } from "@/lib/db/client";
import { ARGON2, decrypt, hashBackupCode } from "./crypto";
import { clientIp, createSession, destroySession, readSession, type Session } from "./session";
import { verifyTotp } from "./totp";

const IP_LIMIT = 5; // failures per IP in 15 minutes
const GLOBAL_LIMIT = 20; // failures from anywhere in 1 hour

export type AuthResult = "ok" | "invalid" | "locked" | "expired";

// Verified against when the email is unknown, so both paths cost one Argon2 run.
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= hash("unused-dummy-password", ARGON2));

async function isLocked(ip: string) {
  const [r] = await db()<{ ip_fails: number; all_fails: number }[]>`
    select
      count(*) filter (where ip = ${ip} and created_at > now() - interval '15 minutes')::int as ip_fails,
      count(*)::int as all_fails
    from login_attempts
    where not success and created_at > now() - interval '1 hour'`;
  return r.ip_fails >= IP_LIMIT || r.all_fails >= GLOBAL_LIMIT;
}

async function attempt(ip: string, success: boolean) {
  const sql = db();
  await sql`insert into login_attempts (ip, success) values (${ip}, ${success})`;
  await sql`delete from login_attempts where created_at < now() - interval '1 day'`;
}

/** Step 1: password. On success the caller holds a 5-minute pending session. */
export async function loginPassword(email: string, password: string): Promise<AuthResult> {
  const ip = await clientIp();
  if (await isLocked(ip)) return "locked";
  const [admin] = await db()<{ id: string; password_hash: string }[]>`
    select id, password_hash from admin_user where email = ${email}`;
  const ok = await verify(admin?.password_hash ?? (await getDummyHash()), password);
  await attempt(ip, ok && !!admin);
  if (!admin || !ok) {
    await record({ actorId: null, action: "auth.password_failed", ip });
    return "invalid";
  }
  await createSession(admin.id, false);
  return "ok";
}

/** Step 2: authenticator code or one-time backup code. Rotates the pending session into a full one. */
export async function loginSecondFactor(code: string): Promise<AuthResult> {
  const ip = await clientIp();
  const pending = await readSession();
  if (!pending || pending.mfaPassed) return "expired";
  if (await isLocked(ip)) return "locked";

  const sql = db();
  const [admin] = await sql<{ totp_secret_enc: string; totp_last_step: string }[]>`
    select totp_secret_enc, totp_last_step from admin_user where id = ${pending.adminId}`;
  if (!admin) return "invalid";

  let method: "totp" | "backup_code" | null = null;
  const step = verifyTotp(decrypt(admin.totp_secret_enc), code, Number(admin.totp_last_step));
  if (step !== null) {
    // Conditional update: a code replayed concurrently matches zero rows.
    const r = await sql`
      update admin_user set totp_last_step = ${step}
      where id = ${pending.adminId} and totp_last_step < ${step}`;
    if (r.count === 1) method = "totp";
  } else {
    const h = hashBackupCode(code);
    const r = await sql`
      update admin_user set backup_codes = array_remove(backup_codes, ${h})
      where id = ${pending.adminId} and ${h} = any(backup_codes)`;
    if (r.count === 1) method = "backup_code";
  }

  await attempt(ip, method !== null);
  if (!method) {
    await record({ actorId: pending.adminId, action: "auth.code_failed", ip });
    return "invalid";
  }
  await destroySession(pending.id);
  await createSession(pending.adminId, true);
  await record({ actorId: pending.adminId, action: "auth.login", ip, after: { method } });
  return "ok";
}

export async function logout(s: Session) {
  await destroySession(s.id);
  await record({ actorId: s.adminId, action: "auth.logout", ip: await clientIp() });
}

export async function logoutAll(s: Session) {
  await db()`delete from sessions where admin_id = ${s.adminId}`;
  await destroySession();
  await record({ actorId: s.adminId, action: "auth.logout_all", ip: await clientIp() });
}
