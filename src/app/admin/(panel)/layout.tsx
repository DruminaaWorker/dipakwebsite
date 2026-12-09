import type { Metadata } from "next";

export { AdminShell as default } from "@/features/admin/shared";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
