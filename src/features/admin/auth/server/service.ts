import "server-only";
import { hash, verify } from "@node-rs/argon2";
import { record } from "@/features/admin/audit";
import { db } from "@/lib/db/client";
import { lockState, type Failure } from "../lockout";
import { ARGON2, decrypt, hashBackupCode } from "./crypto";
import {
  clientIp,
  createSession,
  destroySession,
  readSession,
  userAgent,
  type Session,
} from "./session";
import { verifyTotp } from "./totp";

/** `wait` is the seconds until a locked sign-in opens again. */
export type AuthResult =
  | { status: "ok" | "expired" }
  | { status: "invalid"; triesLeft: number }
  | { status: "locked"; wait: number };

// Verified against when the email is unknown, so both paths cost one Argon2 run.
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= hash("unused-dummy-password", ARGON2));

async function checkLock(ip: string) {
  return lockState(
    await db()<Failure[]>`
      select extract(epoch from now() - created_at)::float8 as ago, ip = ${ip} as mine
      from login_attempts
      where not success and created_at > now() - interval '1 hour'`,
  );
}

/** Logs a wrong password or code, and says what that leaves. */
async function failed(ip: string, actorId: string | null, action: string): Promise<AuthResult> {
  await record({ actorId, action, ip, userAgent: await userAgent() });
  const { wait, triesLeft } = await checkLock(ip);
  return wait ? { status: "locked", wait } : { status: "invalid", triesLeft };
}

async function attempt(ip: string, success: boolean) {
  const sql = db();
  await sql`insert into login_attempts (ip, success) values (${ip}, ${success})`;
  await sql`delete from login_attempts where created_at < now() - interval '1 day'`;
}

/** Step 1: password. On success the caller holds a 5-minute pending session. */
export async function loginPassword(email: string, password: string): Promise<AuthResult> {
  const ip = await clientIp();
  const { wait } = await checkLock(ip);
  if (wait) return { status: "locked", wait };
  const [admin] = await db()<{ id: string; password_hash: string }[]>`
    select id, password_hash from admin_user where email = ${email}`;
  const ok = await verify(admin?.password_hash ?? (await getDummyHash()), password);
  await attempt(ip, ok && !!admin);
  if (!admin || !ok) return failed(ip, null, "auth.password_failed");
  await createSession(admin.id, false);
  return { status: "ok" };
}

/** Step 2: authenticator code or one-time backup code. Rotates the pending session into a full one. */
export async function loginSecondFactor(code: string): Promise<AuthResult> {
  const ip = await clientIp();
  const pending = await readSession();
  if (!pending || pending.mfaPassed) return { status: "expired" };
  const { wait } = await checkLock(ip);
  if (wait) return { status: "locked", wait };

  const sql = db();
  const [admin] = await sql<{ totp_secret_enc: string; totp_last_step: string }[]>`
    select totp_secret_enc, totp_last_step from admin_user where id = ${pending.adminId}`;
  if (!admin) return { status: "expired" };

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
  if (!method) return failed(ip, pending.adminId, "auth.code_failed");
  await destroySession(pending.id);
  await createSession(pending.adminId, true);
  await record({
    actorId: pending.adminId,
    action: "auth.login",
    ip,
    userAgent: await userAgent(),
    after: { method },
  });
  return { status: "ok" };
}

/** "Back" on the code step: drops the half-finished sign-in. */
export async function cancelSecondFactor() {
  const s = await readSession();
  if (s && !s.mfaPassed) await destroySession(s.id);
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
