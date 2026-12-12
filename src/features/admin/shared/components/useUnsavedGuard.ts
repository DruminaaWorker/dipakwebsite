"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useFeedback } from "./Feedback";

/**
 * Asks before unsaved changes are lost to a link, a reload or a closed tab.
 * shortcut: the browser's Back button isn't covered, the app router can't block it; revisit if Next adds that.
 */
export function useUnsavedGuard(dirty: boolean) {
  const router = useRouter();
  const { confirm } = useFeedback();
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    const onClick = async (e: MouseEvent) => {
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || !(e.target instanceof Element))
        return;
      const a = e.target.closest("a");
      if (!a?.href || a.target || a.origin !== location.origin) return;
      e.preventDefault(); // Next's <Link> then does nothing either.
      const ok = await confirm({
        title: "Leave without saving?",
        body: "Your unsaved changes will be lost.",
        label: "Discard changes",
      });
      if (ok) router.push(a.href);
    };
    window.addEventListener("beforeunload", onUnload);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      window.removeEventListener("click", onClick, true);
    };
  }, [dirty, router, confirm]);
}
