"use client";

import { usePathname } from "next/navigation";

/** Renders the public site's chrome everywhere except /admin. Adds no markup of its own. */
export default function PublicChrome({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/admin") ? null : children;
}
