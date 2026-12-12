"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const GROUPS = [
  {
    label: "Content",
    items: [
      { href: "/admin", label: "Dashboard" },
      { href: "/admin/projects", label: "Projects" },
      { href: "/admin/content", label: "Website text" },
      { href: "/admin/media", label: "Images" },
    ],
  },
  { label: "Inbox", items: [{ href: "/admin/inbox", label: "Messages" }] },
  {
    label: "System",
    items: [
      { href: "/admin/settings", label: "Settings" },
      { href: "/admin/activity", label: "Activity" },
      { href: "/admin/trash", label: "Trash" },
    ],
  },
];
const ITEMS = GROUPS.flatMap((g) => g.items);

/** 16px line icons, drawn in the text colour. */
const ICONS: Record<string, React.ReactNode> = {
  "/admin": (
    <>
      <rect x="2" y="2" width="5" height="5" rx="1" />
      <rect x="9" y="2" width="5" height="5" rx="1" />
      <rect x="2" y="9" width="5" height="5" rx="1" />
      <rect x="9" y="9" width="5" height="5" rx="1" />
    </>
  ),
  "/admin/projects": (
    <path d="M1.5 4.5a1 1 0 0 1 1-1h3.6l1.4 1.5h6a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z" />
  ),
  "/admin/content": <path d="M3 3.5h10M8 3.5v9.5M5.5 13h5" />,
  "/admin/media": (
    <>
      <rect x="1.5" y="2.5" width="13" height="11" rx="1.5" />
      <circle cx="5.5" cy="6" r="1.2" />
      <path d="m2 12 4-4 3 3 2-2 3.5 3.5" />
    </>
  ),
  "/admin/inbox": (
    <>
      <rect x="1.5" y="3" width="13" height="10" rx="1.5" />
      <path d="m2 4 6 5 6-5" />
    </>
  ),
  "/admin/settings": (
    <>
      <path d="M2 4.5h12M2 11.5h12" />
      <circle cx="5.5" cy="4.5" r="1.7" fill="var(--color-field)" />
      <circle cx="10.5" cy="11.5" r="1.7" fill="var(--color-field)" />
    </>
  ),
  "/admin/activity": <path d="M1.5 8.5h3l2-5 3 9 2-4h3" />,
  "/admin/trash": <path d="M2.5 4.5h11M6 4.5V3h4v1.5M4 4.5l.7 9h6.6l.7-9M6.8 7v4M9.2 7v4" />,
};

function Icon({ href }: { href: string }) {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      {ICONS[href]}
    </svg>
  );
}

const SESSION_MS = 12 * 60 * 60_000;

const isOn = (href: string, path: string) =>
  href === "/admin" ? path === href : path.startsWith(href);

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

/** Counts down from the server's clock, so a wrong clock on this device doesn't matter. */
function Session({ expiresAt, now }: { expiresAt: number; now: number }) {
  const [left, setLeft] = useState(expiresAt - now);
  useEffect(() => {
    const skew = now - Date.now();
    const t = setInterval(() => setLeft(Math.max(0, expiresAt - Date.now() - skew)), 30_000);
    return () => clearInterval(t);
  }, [expiresAt, now]);
  return (
    <div className="border-line bg-surface flex flex-col gap-2 rounded-[10px] border p-3">
      <div className="flex items-center justify-between">
        <span className="text-ink/70 text-[12px]">Session</span>
        <span className="text-faint font-mono text-[11px]">
          {Math.floor(left / 3_600_000)}h {Math.floor((left % 3_600_000) / 60_000)}m left
        </span>
      </div>
      <div aria-hidden="true" className="bg-line-strong h-[3px] overflow-hidden rounded-sm">
        <div className="bg-accent h-full" style={{ width: `${(left / SESSION_MS) * 100}%` }} />
      </div>
      <span className="text-faint text-[11px]">Signs out after 30 min idle</span>
    </div>
  );
}

type Props = {
  name: string;
  loginId: string;
  host: string;
  fresh: number;
  trash: number;
  expiresAt: number;
  now: number;
  /** Wide screens: start with the side menu folded (from the admin_sidebar cookie). */
  collapsed: boolean;
  /** The sign-out buttons. */
  children: React.ReactNode;
};

/** Side menu on wide screens; a top bar with a slide-in menu below 820px. */
export default function Sidebar({
  name,
  loginId,
  host,
  fresh,
  trash,
  expiresAt,
  now,
  collapsed,
  children,
}: Props) {
  const path = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  const title = ITEMS.findLast((i) => isOn(i.href, path))?.label ?? "Admin";
  const badges: Record<string, { n: number; what: string; tone: string }> = {
    "/admin/inbox": { n: fresh, what: "new", tone: "bg-accent text-paper" },
    "/admin/trash": { n: trash, what: "in the trash", tone: "bg-line-strong text-ink/70" },
  };

  useEffect(() => drawer.current?.close(), [path]);

  const [closed, setClosed] = useState(collapsed);
  const toggled = useRef(false);
  const openBtn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  // The pressed button is replaced by the other one; keep keyboard focus on it.
  useEffect(() => {
    if (toggled.current) (closed ? openBtn : closeBtn).current?.focus();
  }, [closed]);
  const toggle = () => {
    toggled.current = true;
    document.cookie = `admin_sidebar=${closed ? "open" : "closed"}; path=/admin; max-age=31536000; samesite=lax`;
    setClosed(!closed);
  };
  const panelIcon = (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <rect x="1.5" y="2.5" width="13" height="11" rx="2" />
      <path d="M6 2.5v11" />
    </svg>
  );
  const toggleClass =
    "text-muted hover:text-ink hover:bg-ink/5 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md";

  const brand = (
    <div className="flex min-w-0 items-center gap-2.5 px-1.5">
      <span
        aria-hidden="true"
        className="bg-accent text-paper flex size-[30px] shrink-0 items-center justify-center rounded-lg text-[14px] font-semibold"
      >
        {initials(name)[0]}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-[13.5px] font-semibold">{name}</span>
        <span className="text-faint text-[11.5px]">Portfolio admin</span>
      </span>
    </div>
  );

  const body = (
    <>
      <a
        href="/"
        target="_blank"
        rel="noopener"
        className="border-line bg-surface hover:border-muted hover:text-ink flex min-h-[38px] items-center gap-2.5 rounded-[9px] border px-3"
      >
        <span
          aria-hidden="true"
          className="bg-accent ring-accent/20 size-[7px] shrink-0 rounded-full ring-3"
        />
        <span className="min-w-0 flex-1 truncate font-mono text-[12px]">{host}</span>
        <span className="text-faint text-[11px]">Live ↗</span>
      </a>
      <nav aria-label="Admin" className="flex flex-col gap-4">
        {GROUPS.map((g) => (
          <div key={g.label} className="flex flex-col gap-0.5">
            <span className="text-faint px-2.5 pb-1.5 font-mono text-[10.5px] tracking-[.08em] uppercase">
              {g.label}
            </span>
            {g.items.map(({ href, label }) => {
              const badge = badges[href];
              return (
                <Link
                  key={href}
                  href={href}
                  // Choosing the page you're already on doesn't change the path, so close here too.
                  onClick={() => drawer.current?.close()}
                  aria-current={isOn(href, path) ? "page" : undefined}
                  className="group text-ink/65 hover:text-ink aria-[current=page]:bg-ink/7 aria-[current=page]:text-ink relative flex min-h-[46px] items-center gap-2.5 rounded-[7px] px-2.5 text-[15px] min-[820px]:min-h-[34px] min-[820px]:text-[13.5px]"
                >
                  <span
                    aria-hidden="true"
                    className="group-aria-[current=page]:bg-accent absolute inset-y-[9px] -left-3 w-0.5 rounded-r-sm"
                  />
                  <span className="text-faint group-hover:text-ink/80 group-aria-[current=page]:text-accent flex">
                    <Icon href={href} />
                  </span>
                  <span className="flex-1">{label}</span>
                  {badge && badge.n > 0 && (
                    <span
                      className={`flex h-[18px] min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold ${badge.tone}`}
                    >
                      {badge.n}
                      <span className="sr-only"> {badge.what}</span>
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="mt-auto flex flex-col gap-3">
        <Session key={now} expiresAt={expiresAt} now={now} />
        {/* Keyed by path so choosing Settings closes the menu. */}
        <details key={path} className="group/acct relative">
          <summary className="hover:bg-ink/5 group-open/acct:bg-ink/5 flex cursor-pointer list-none items-center gap-2.5 rounded-[9px] p-2 [&::-webkit-details-marker]:hidden">
            <span
              aria-hidden="true"
              className="bg-line-strong flex size-[30px] shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
            >
              {initials(name)}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[13px]">{name}</span>
              <span className="text-faint truncate font-mono text-[10.5px]">{loginId} · owner</span>
            </span>
            <span aria-hidden="true" className="text-muted">
              ···
            </span>
            <span className="sr-only">Account menu</span>
          </summary>
          <div className="border-line-strong bg-surface absolute inset-x-0 bottom-full z-10 mb-1.5 flex flex-col gap-0.5 rounded-[10px] border p-1.5 shadow-[0_12px_30px_rgba(0,0,0,.5)]">
            <Link
              href="/admin/settings"
              className="hover:bg-ink/5 hover:text-ink rounded-md px-2.5 py-2 text-[13px]"
            >
              Settings
            </Link>
            <div className="bg-line-strong my-1 h-px" />
            {children}
          </div>
        </details>
      </div>
    </>
  );

  return (
    <>
      <div className="border-line bg-field sticky top-0 z-20 flex h-14 items-center gap-2 border-b pr-3 pl-1 min-[820px]:hidden">
        <button
          type="button"
          aria-label="Menu"
          onClick={() => drawer.current?.showModal()}
          className="flex size-11 cursor-pointer flex-col items-center justify-center gap-1"
        >
          {[0, 1, 2].map((i) => (
            <span key={i} className="bg-ink h-[1.5px] w-[18px]" />
          ))}
        </button>
        <span className="flex-1 text-[15px] font-semibold">{title}</span>
        {fresh > 0 && title !== "Messages" && (
          <Link
            href="/admin/inbox?view=new"
            className="bg-accent text-paper hover:text-paper flex h-7 items-center rounded-full px-2.5 text-[12px] font-semibold"
          >
            {fresh} new
          </Link>
        )}
      </div>
      <dialog
        ref={drawer}
        aria-label="Menu"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="border-line bg-field text-ink m-0 h-svh max-h-none w-[280px] max-w-[85%] border-r p-0 backdrop:bg-black/60"
      >
        <div className="flex min-h-full flex-col gap-[18px] p-3">
          <div className="flex items-center justify-between">
            {brand}
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => drawer.current?.close()}
              className="size-11 cursor-pointer text-[22px]"
            >
              ×
            </button>
          </div>
          {body}
        </div>
      </dialog>
      {closed ? (
        <aside className="border-line bg-field sticky top-0 hidden h-svh w-[52px] flex-col items-center gap-4 border-r pt-4 min-[820px]:flex">
          <button
            ref={openBtn}
            type="button"
            aria-label="Open side menu"
            aria-expanded="false"
            onClick={toggle}
            className={toggleClass}
          >
            {panelIcon}
          </button>
          <nav aria-label="Admin" className="flex flex-col items-center gap-1">
            {ITEMS.map(({ href, label }) => {
              const badge = badges[href];
              const n = badge?.n ?? 0;
              return (
                <Link
                  key={href}
                  href={href}
                  title={label}
                  aria-current={isOn(href, path) ? "page" : undefined}
                  className="text-ink/60 hover:text-ink hover:bg-ink/5 aria-[current=page]:bg-ink/7 aria-[current=page]:text-accent relative flex size-9 items-center justify-center rounded-[7px]"
                >
                  <Icon href={href} />
                  <span className="sr-only">
                    {label}
                    {n > 0 && `, ${n} ${badge.what}`}
                  </span>
                  {n > 0 && (
                    <span
                      aria-hidden="true"
                      className={`absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold ${badge.tone}`}
                    >
                      {n}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>
      ) : (
        <aside className="border-line bg-field sticky top-0 hidden h-svh w-[248px] flex-col gap-[18px] overflow-y-auto border-r px-3 pt-4 pb-3 min-[820px]:flex">
          <div className="flex items-center justify-between gap-1">
            {brand}
            <button
              ref={closeBtn}
              type="button"
              aria-label="Close side menu"
              aria-expanded="true"
              onClick={toggle}
              className={toggleClass}
            >
              {panelIcon}
            </button>
          </div>
          {body}
        </aside>
      )}
    </>
  );
}
