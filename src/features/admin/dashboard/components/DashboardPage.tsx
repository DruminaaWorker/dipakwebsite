import { requireAdmin } from "@/features/admin/auth";

export default async function DashboardPage() {
  await requireAdmin();
  return <h1 className="headline text-[clamp(40px,5vw,72px)] uppercase">Dashboard</h1>;
}
