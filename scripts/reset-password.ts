// Sets a new sign-in password for the admin and signs out every session. There is no web route for this.
// 2FA and backup codes are untouched: you still need your authenticator app to sign in.
// Run (needs DATABASE_URL_DIRECT in .env.local):
//   PowerShell: $env:NODE_OPTIONS="--conditions=react-server"; npx tsx --env-file=.env.local scripts/reset-password.ts
import { hash } from "@node-rs/argon2";
import postgres from "postgres";
import { NewPasswordSchema } from "@/features/admin/auth/schema";
import { ARGON2 } from "@/features/admin/auth/server/crypto";
import { askHidden } from "./ask-hidden";

async function main() {
  const url = process.env.DATABASE_URL_DIRECT;
  if (!url) throw new Error("DATABASE_URL_DIRECT is not set.");

  const sql = postgres(url, { max: 1 });
  try {
    const [admin] = await sql<{ id: string; email: string }[]>`select id, email from admin_user`;
    if (!admin) throw new Error("No admin exists yet. Run scripts/create-admin.ts instead.");
    console.log(`Login ID: ${admin.email}`);

    const password = await askHidden("New password (9+ characters): ");
    if (!NewPasswordSchema.safeParse(password).success)
      throw new Error("Password must be 9 to 256 characters. Nothing was changed.");
    if ((await askHidden("Repeat password: ")) !== password)
      throw new Error("Passwords differ. Nothing was changed.");

    const passwordHash = await hash(password, ARGON2);
    const ended = await sql.begin(async (tx) => {
      await tx`update admin_user set password_hash = ${passwordHash}, updated_at = now() where id = ${admin.id}`;
      const gone = await tx`delete from sessions where admin_id = ${admin.id}`;
      await tx`insert into audit_log (actor_id, action) values (${admin.id}, 'auth.password_reset')`;
      return gone.count;
    });
    console.log(
      `\nPassword changed. Signed out of ${ended} ${ended === 1 ? "session" : "sessions"}.`,
    );
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : "reset-password failed");
  process.exit(1);
});
