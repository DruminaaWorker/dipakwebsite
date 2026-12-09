import { csrfToken, requireAdmin } from "@/features/admin/auth";
import Sidebar from "./Sidebar";

export default async function AdminShell({ children }: { children: React.ReactNode }) {
  const s = await requireAdmin();
  return (
    <div className="bg-paper text-ink grid min-h-svh grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)]">
      <Sidebar csrf={csrfToken(s)} />
      <main className="min-w-0 px-[4vw] py-[6vh]">{children}</main>
    </div>
  );
}
