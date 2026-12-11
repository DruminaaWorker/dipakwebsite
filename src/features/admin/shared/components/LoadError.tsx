"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { Notice, PageHeader, primaryBtn } from "./Layout";

export default function LoadError({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <div className="flex flex-col items-start gap-6">
      <PageHeader title="This page didn’t load" />
      <Notice error>The database may be slow or offline. Nothing you saved is lost.</Notice>
      <button
        type="button"
        className={primaryBtn}
        onClick={() =>
          startTransition(() => {
            router.refresh();
            reset();
          })
        }
      >
        Try again
      </button>
    </div>
  );
}
