import "server-only";
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

/** OWASP Argon2id baseline (19 MiB, 2 passes). 2 = Algorithm.Argon2id; its const enum can't be imported under isolatedModules. */
export const ARGON2 = { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

export const randomToken = () => randomBytes(32).toString("base64url");

export const sha256 = (s: string) => createHash("sha256").update(s).digest();

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** CSRF token bound to the session: nothing extra to store, rotates with the session. */
export const csrfFor = (sessionToken: string) =>
  createHmac("sha256", sessionToken).update("csrf").digest("base64url");

/** Backup codes are 80-bit random, so a plain SHA-256 is enough; dashes, spaces and case are ignored. */
export const hashBackupCode = (code: string) =>
  sha256(code.toUpperCase().replace(/[^A-Z2-7]/g, "")).toString("hex");

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
/** Ten single-use codes like "ABCD-EFGH-IJKL-MNOP": 80 random bits each, base32. */
export const newBackupCodes = () =>
  Array.from({ length: 10 }, () =>
    Array.from(randomBytes(16), (b) => B32[b & 31])
      .join("")
      .match(/.{4}/g)!
      .join("-"),
  );

function key() {
  const k = Buffer.from(process.env.ADMIN_ENCRYPTION_KEY ?? "", "base64");
  if (k.length !== 32) throw new Error("ADMIN_ENCRYPTION_KEY must be 32 bytes, base64-encoded");
  return k;
}

/** AES-256-GCM; output is iv.tag.ciphertext in base64url. */
export function encrypt(plain: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const ct = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), ct].map((b) => b.toString("base64url")).join(".");
}

export function decrypt(enc: string) {
  const [iv, tag, ct] = enc.split(".").map((s) => Buffer.from(s, "base64url"));
  const d = createDecipheriv("aes-256-gcm", key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(ct), d.final()]).toString("utf8");
}
