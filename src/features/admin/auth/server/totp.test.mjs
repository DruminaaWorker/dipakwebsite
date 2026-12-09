import assert from "node:assert/strict";
import { test } from "node:test";

process.env.ADMIN_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
const { base32Decode, base32Encode, hotp, verifyTotp } = await import("./totp.ts");
const { decrypt, encrypt, hashBackupCode } = await import("./crypto.ts");

const rfcSecret = Buffer.from("12345678901234567890");

test("HOTP matches the RFC 4226 test values", () => {
  const expected = [
    "755224",
    "287082",
    "359152",
    "969429",
    "338314",
    "254676",
    "287922",
    "162583",
    "399871",
    "520489",
  ];
  expected.forEach((code, counter) => assert.equal(hotp(rfcSecret, counter), code));
});

test("base32 round-trips and matches the RFC 4648 vector", () => {
  assert.equal(base32Encode(Buffer.from("foobar")), "MZXW6YTBOI");
  assert.deepEqual(base32Decode(base32Encode(rfcSecret)), rfcSecret);
});

test("TOTP accepts ±1 step, rejects replays, drift and junk", () => {
  const secret = base32Encode(rfcSecret);
  const now = 59_000; // step 1, RFC 6238 vector 94287082 -> 287082
  assert.equal(verifyTotp(secret, "287082", 0, now), 1);
  assert.equal(verifyTotp(secret, "287082", 1, now), null, "replay of the same step");
  assert.equal(verifyTotp(secret, "755224", -1, now), 0, "one step behind is fine");
  assert.equal(verifyTotp(secret, "755224", -1, now + 60_000), null, "three steps behind is not");
  assert.equal(verifyTotp(secret, "28708", 0, now), null);
  assert.equal(verifyTotp(secret, "abcdef", 0, now), null);
});

test("AES-GCM round-trips and rejects tampering", () => {
  const enc = encrypt("JBSWY3DPEHPK3PXP");
  assert.equal(decrypt(enc), "JBSWY3DPEHPK3PXP");
  const [iv, tag, ct] = enc.split(".");
  const flipped = Buffer.from(ct, "base64url");
  flipped[0] ^= 1;
  assert.throws(() => decrypt([iv, tag, flipped.toString("base64url")].join(".")));
});

test("backup code hashing ignores formatting", () => {
  assert.equal(hashBackupCode("abcd-efgh 2345-6777"), hashBackupCode("ABCDEFGH23456777"));
});
