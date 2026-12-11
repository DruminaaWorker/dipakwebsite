"use client";

import LoadError from "@/features/admin/shared/components/LoadError";

/** Catches what (panel)/error.tsx can't: a failure in the panel's own layout, such as the session check. */
export default function AdminError(props: { error: Error; reset: () => void }) {
  return (
    <main className="bg-paper text-ink min-h-svh px-5 py-10 md:px-10">
      <LoadError {...props} />
    </main>
  );
}
