// One-time creation of the single admin. Refuses if one exists. There is no web route for this.
// Run (needs ADMIN_EMAIL, ADMIN_ENCRYPTION_KEY, DATABASE_URL_DIRECT in .env.local):
//   PowerShell: $env:NODE_OPTIONS="--conditions=react-server"; npx tsx --env-file=.env.local scripts/create-admin.ts
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { hash } from "@node-rs/argon2";
import postgres from "postgres";
import { renderUnicodeCompact } from "uqr";
import { LoginSchema, NewPasswordSchema } from "@/features/admin/auth/schema";
import { ARGON2, encrypt, hashBackupCode } from "@/features/admin/auth/server/crypto";
import {
  base32Encode,
  newTotpSecret,
  otpauthUri,
  verifyTotp,
} from "@/features/admin/auth/server/totp";

/** Reads a line from the terminal without echoing it. */
function askHidden(question: string) {
  const stdin = process.stdin;
  if (!stdin.isTTY) throw new Error("Run this in an interactive terminal.");
  process.stdout.write(question);
  return new Promise<string>((resolve, reject) => {
    let s = "";
    const done = () => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.off("data", onData);
      process.stdout.write("\n");
    };
    const onData = (chunk: string) => {
      for (const c of chunk) {
        if (c === "\r" || c === "\n") return (done(), resolve(s));
        if (c === "\u0003") return (done(), reject(new Error("Cancelled.")));
        s = c === "\u007f" || c === "\b" ? s.slice(0, -1) : s + c;
      }
    };
    stdin.setRawMode(true);
    stdin.setEncoding("utf8");
    stdin.resume();
    stdin.on("data", onData);
  });
}

async function ask(question: string) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

async function main() {
  const url = process.env.DATABASE_URL_DIRECT;
  if (!url) throw new Error("DATABASE_URL_DIRECT is not set.");
  const email = LoginSchema.shape.email.safeParse(process.env.ADMIN_EMAIL ?? "");
  if (!email.success) throw new Error("ADMIN_EMAIL (the login ID) is missing.");
  encrypt("check"); // fails fast on a bad ADMIN_ENCRYPTION_KEY

  const sql = postgres(url, { max: 1 });
  try {
    const [existing] = await sql`select 1 from admin_user`;
    if (existing) throw new Error("An admin already exists. Delete that row first to recreate it.");

    const password = await askHidden("Password (9+ characters): ");
    if (!NewPasswordSchema.safeParse(password).success)
      throw new Error("Password must be 9 to 256 characters.");
    if ((await askHidden("Repeat password: ")) !== password) throw new Error("Passwords differ.");

    const secret = newTotpSecret();
    console.log("\nScan this with your authenticator app:\n");
    // Explicit white-on-black, so the code isn't inverted on a light terminal theme.
    for (const line of renderUnicodeCompact(otpauthUri("Portfolio Admin", email.data, secret), {
      border: 2,
    }).split("\n"))
      console.log(`\x1b[38;2;255;255;255;48;2;0;0;0m${line}\x1b[0m`);
    console.log("\nCan't scan it? Enter the key manually:");
    console.log(`  Account: ${email.data}`);
    console.log(`  Key:     ${secret.match(/.{1,4}/g)!.join(" ")}\n`);
    const step = verifyTotp(secret, await ask("Enter the 6-digit code it shows: "), 0);
    if (step === null) throw new Error("That code didn't match. Nothing was saved; run again.");

    const codes = Array.from({ length: 10 }, () =>
      base32Encode(randomBytes(10)).match(/.{4}/g)!.join("-"),
    );
    await sql.begin(async (tx) => {
      const [admin] = await tx<{ id: string }[]>`
        insert into admin_user (email, password_hash, totp_secret_enc, totp_last_step, backup_codes)
        values (${email.data}, ${await hash(password, ARGON2)}, ${encrypt(secret)}, ${step},
                ${codes.map(hashBackupCode)})
        returning id`;
      await tx`insert into audit_log (actor_id, action) values (${admin.id}, 'auth.admin_created')`;
    });

    console.log(
      "\nAdmin created. Backup codes (each works once; store them offline, they are not shown again):",
    );
    for (const c of codes) console.log(`  ${c}`);
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : "create-admin failed");
  process.exit(1);
});
