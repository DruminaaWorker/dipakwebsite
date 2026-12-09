import type { Metadata } from "next";

export { LoginPage as default } from "@/features/admin/auth/pages";

export const metadata: Metadata = {
  title: "Admin sign-in",
  robots: { index: false, follow: false },
};
