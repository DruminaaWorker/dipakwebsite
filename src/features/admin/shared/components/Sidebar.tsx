import Link from "next/link";
import { logoutAction, logoutAllAction } from "@/features/admin/auth";

// Each admin phase adds its section here once it ships.
const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/inbox", label: "Inbox" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/activity", label: "Activity" },
  { href: "/admin/trash", label: "Trash" },
];

const item = "mono-label text-paper hover:text-accent block py-2";
const button = "mono-label text-muted hover:text-accent cursor-pointer py-2 text-left";

export default function Sidebar({ csrf }: { csrf: string }) {
  return (
    <aside className="bg-ink text-paper flex flex-col justify-between gap-[6vh] px-6 py-[5vh]">
      <nav aria-label="Admin" className="flex flex-col gap-1">
        <span className="font-display mb-6 text-[18px] font-semibold tracking-[-.03em]">Admin</span>
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={item}>
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="border-paper/20 flex flex-col border-t pt-4">
        <form action={logoutAction}>
          <input type="hidden" name="csrf" value={csrf} />
          <button type="submit" className={button}>
            Log out
          </button>
        </form>
        <form action={logoutAllAction}>
          <input type="hidden" name="csrf" value={csrf} />
          <button type="submit" className={button}>
            Log out all devices
          </button>
        </form>
      </div>
    </aside>
  );
}
