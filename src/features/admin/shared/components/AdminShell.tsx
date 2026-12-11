import { csrfToken, logoutAction, logoutAllAction, requireAdmin } from "@/features/admin/auth";
import Sidebar from "./Sidebar";

const LOG_OUT = [
  { action: logoutAction, label: "Log out" },
  { action: logoutAllAction, label: "Log out on all devices" },
];

export default async function AdminShell({ children }: { children: React.ReactNode }) {
  const csrf = csrfToken(await requireAdmin());
  return (
    <div className="bg-paper text-ink min-h-svh md:grid md:grid-cols-[232px_minmax(0,1fr)]">
      <Sidebar>
        {LOG_OUT.map(({ action, label }) => (
          <form key={label} action={action}>
            <input type="hidden" name="csrf" value={csrf} />
            <button
              type="submit"
              className="text-paper/75 hover:text-paper cursor-pointer px-4 py-2 text-left"
            >
              {label}
            </button>
          </form>
        ))}
      </Sidebar>
      <main className="w-full max-w-[1080px] min-w-0 px-5 py-8 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
