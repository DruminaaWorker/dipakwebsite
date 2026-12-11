import Link from "next/link";
import { redirect } from "next/navigation";
import { readSession } from "../server/session";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  // No database yet: render the form; submitting it reports a generic error.
  const s = await readSession().catch(() => null);
  if (s?.mfaPassed) redirect("/admin");
  return (
    <main className="bg-ink text-paper grid min-h-svh grid-rows-[auto_1fr] md:grid-cols-2 md:grid-rows-1">
      <div className="bg-accent text-ink flex flex-col justify-between gap-[5vh] px-[6vw] py-[4vh] md:px-[4vw]">
        <div className="flex items-center justify-between gap-4">
          <span className="font-display text-[18px] font-semibold tracking-[-.03em]">
            Dipak Lonkar
          </span>
          <Link
            href="/"
            className="mono-label hover:text-ink focus-visible:outline-ink py-2 underline-offset-4 hover:underline"
          >
            Back to site
          </Link>
        </div>
        <h1 className="headline text-[clamp(64px,15vw,220px)]">Admin</h1>
      </div>
      <div className="flex items-start px-[6vw] py-[7vh] md:items-center md:px-[6vw]">
        <LoginForm initialStep={s ? "code" : "password"} />
      </div>
    </main>
  );
}
