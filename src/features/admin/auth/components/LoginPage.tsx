import Link from "next/link";
import { redirect } from "next/navigation";
import { primaryBtn } from "@/features/admin/shared/ui";
import { siteUrl } from "@/lib/seo";
import { readSession } from "../server/session";
import LoginForm from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ ended?: string }>;
}) {
  // No database yet: render the form; submitting it reports a generic error.
  const s = await readSession().catch(() => null);
  if (s?.mfaPassed) redirect("/admin");
  const { ended } = await searchParams;
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <div className="flex w-full max-w-[380px] flex-col gap-7">
        <Link
          href="/"
          className="text-muted hover:text-ink flex w-max items-center gap-2.5 font-mono text-[12px]"
        >
          <span aria-hidden="true" className="bg-accent size-[22px] rounded-md" />
          {new URL(siteUrl).host} / admin
        </Link>
        {ended && !s ? (
          <div className="flex flex-col gap-4">
            <h1 className="m-0 text-[26px] font-semibold tracking-[-.02em]">
              You’ve been signed out
            </h1>
            <p className="text-muted m-0 text-[14px] leading-[1.55]">
              Sessions end after 30 minutes without activity, or after 12 hours at most. Unsaved
              changes on the page you were on are lost.
            </p>
            <Link href="/admin/login" className={`${primaryBtn} h-11`}>
              Sign in again
            </Link>
          </div>
        ) : (
          <LoginForm initialStep={s ? "code" : "password"} />
        )}
      </div>
    </main>
  );
}
