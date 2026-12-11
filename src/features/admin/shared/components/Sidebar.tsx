"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MAIN = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/content", label: "Website text" },
  { href: "/admin/media", label: "Images" },
  { href: "/admin/inbox", label: "Messages" },
];
const MORE = [
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/activity", label: "Activity" },
  { href: "/admin/trash", label: "Trash" },
];

function Nav({ path }: { path: string }) {
  const list = (items: typeof MAIN) =>
    items.map(({ href, label }) => {
      const on = href === "/admin" ? path === href : path.startsWith(href);
      return (
        <Link
          key={href}
          href={href}
          aria-current={on ? "page" : undefined}
          className="text-paper/75 hover:text-paper hover:bg-paper/10 aria-[current=page]:bg-paper/10 aria-[current=page]:text-paper aria-[current=page]:border-accent border-l-2 border-transparent px-4 py-2.5 text-[16px]"
        >
          {label}
        </Link>
      );
    });
  return (
    <nav aria-label="Admin" className="flex flex-col gap-0.5">
      {list(MAIN)}
      <hr className="border-paper/15 mx-4 my-3 border-0 border-t" />
      {list(MORE)}
    </nav>
  );
}

/** Side menu on wide screens, a "Menu" drop-down on phones. `children` is the log-out block. */
export default function Sidebar({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const body = (
    <>
      <Nav path={path} />
      <div className="border-paper/15 flex flex-col items-start border-t pt-3">
        <a
          href="/"
          target="_blank"
          rel="noopener"
          className="text-paper/75 hover:text-paper px-4 py-2"
        >
          View website ↗
        </a>
        {children}
      </div>
    </>
  );
  return (
    <>
      {/* Keyed by path so choosing a page closes the menu. */}
      <details key={path} className="bg-ink text-paper md:hidden">
        <summary className="font-display flex cursor-pointer list-none items-center justify-between px-5 py-4 text-[18px] font-semibold">
          Admin <span className="font-sans text-[16px] font-normal">Menu ☰</span>
        </summary>
        <div className="flex flex-col gap-4 px-1 pb-5">{body}</div>
      </details>
      <aside className="bg-ink text-paper sticky top-0 hidden h-svh flex-col justify-between gap-8 overflow-y-auto px-3 py-7 md:flex">
        <div className="flex flex-1 flex-col gap-6">
          <span className="font-display px-4 text-[20px] font-semibold tracking-[-.02em]">
            Admin
          </span>
          <div className="flex flex-1 flex-col justify-between gap-8">{body}</div>
        </div>
      </aside>
    </>
  );
}
