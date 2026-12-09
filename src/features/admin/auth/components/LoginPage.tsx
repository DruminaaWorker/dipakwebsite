import { redirect } from "next/navigation";
import { readSession } from "../server/session";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  // No database yet: render the form; submitting it reports a generic error.
  const s = await readSession().catch(() => null);
  if (s?.mfaPassed) redirect("/admin");
  return (
    <main className="bg-ink text-paper flex min-h-svh flex-col items-center justify-center gap-[6vh] px-[4vw]">
      <h1 className="headline text-[clamp(48px,7vw,96px)] uppercase">Admin</h1>
      <LoginForm initialStep={s ? "code" : "password"} />
    </main>
  );
}
