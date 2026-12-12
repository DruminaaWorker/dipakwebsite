import "server-only";
import { renderSVG } from "uqr";
import { record } from "@/features/admin/audit";
import { db } from "@/lib/db/client";
import { ALL_LIMIT, ALL_WINDOW, IP_LIMIT, IP_WINDOW } from "../lockout";
import { decrypt, encrypt, hashBackupCode, newBackupCodes } from "./crypto";
import { ABSOLUTE_MS, IDLE_MS } from "./session";
import { newTotpSecret, otpauthUri, verifyTotp } from "./totp";

export type Actor = { adminId: string; ip: string };
export type SetupStart = { secret: string; qr: string };
export type CodesResult = { ok: true; codes: string[] } | { ok: false; error: string };

const ISSUER = "Portfolio Admin";

/**
 * Step 1 of "Set up again": a new secret waits in totp_pending_enc.
 * The current authenticator keeps working until confirmSetup accepts a code from the new one.
 */
export async function startSetup(actor: Actor): Promise<SetupStart> {
  const secret = newTotpSecret();
  const [admin] = await db()<{ email: string }[]>`
    update admin_user set totp_pending_enc = ${encrypt(secret)}, updated_at = now()
    where id = ${actor.adminId} returning email`;
  const qr = renderSVG(otpauthUri(ISSUER, admin.email, secret), { border: 2 });
  return { secret, qr: `data:image/svg+xml;base64,${Buffer.from(qr).toString("base64")}` };
}

/** Step 2: a correct code makes the pending secret the active one and issues new backup codes. */
export async function confirmSetup(actor: Actor, code: string): Promise<CodesResult> {
  return db().begin(async (tx): Promise<CodesResult> => {
    const [admin] = await tx<{ pending: string | null }[]>`
      select totp_pending_enc as pending from admin_user where id = ${actor.adminId} for update`;
    if (!admin?.pending) return { ok: false, error: "Setup timed out. Start again." };
    const step = verifyTotp(decrypt(admin.pending), code.trim(), 0);
    if (step === null)
      return { ok: false, error: "That code didn’t match. Check the app shows “Portfolio Admin”." };
    const codes = newBackupCodes();
    await tx`
      update admin_user
      set totp_secret_enc = totp_pending_enc, totp_pending_enc = null, totp_last_step = ${step},
          backup_codes = ${codes.map(hashBackupCode)}, updated_at = now()
      where id = ${actor.adminId}`;
    await record({ actorId: actor.adminId, ip: actor.ip, action: "auth.totp_reset" }, tx);
    return { ok: true, codes };
  });
}

/** Replaces every backup code; the old ones stop working at once. */
export async function regenerateCodes(actor: Actor): Promise<string[]> {
  const codes = newBackupCodes();
  await db().begin(async (tx) => {
    await tx`
      update admin_user set backup_codes = ${codes.map(hashBackupCode)}, updated_at = now()
      where id = ${actor.adminId}`;
    await record({ actorId: actor.adminId, ip: actor.ip, action: "auth.backup_codes" }, tx);
  });
  return codes;
}

/** For Settings › Security: when 2FA was last set up, and how many backup codes are left. */
export async function securityInfo(adminId: string) {
  const [r] = await db()<{ set_at: Date; codes_left: number }[]>`
    select coalesce(
             (select max(created_at) from audit_log
              where actor_id = a.id and action in ('auth.totp_reset', 'auth.admin_created')),
             a.created_at) as set_at,
           coalesce(array_length(a.backup_codes, 1), 0)::int as codes_left
    from admin_user a where a.id = ${adminId}`;
  return { setAt: r.set_at, codesLeft: r.codes_left };
}

/** The fixed sign-in rules, worded from the values the code enforces. */
export const SECURITY_RULES = [
  { label: "Account", value: "One owner account" },
  { label: "Sign-in", value: "Password, then a code from your app or a backup code" },
  {
    label: "Signed out after",
    value: `${IDLE_MS / 60_000} min idle, or ${ABSOLUTE_MS / 3_600_000} h at most`,
  },
  { label: "Locks your address", value: `${IP_LIMIT} failed tries in ${IP_WINDOW / 60} min` },
  { label: "Locks all sign-ins", value: `${ALL_LIMIT} failed tries in ${ALL_WINDOW / 60} min` },
  { label: "Password stored as", value: "Argon2id hash" },
];
