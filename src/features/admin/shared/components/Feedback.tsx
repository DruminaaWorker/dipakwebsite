"use client";

import { createContext, use, useEffect, useMemo, useRef, useState } from "react";
import { primaryBtn, secondaryBtn } from "./Layout";

type Ask = {
  title: string;
  body: string;
  label: string;
  /** Listed under the body, e.g. where an image is used. */
  items?: string[];
  /** Only informs: one plain button, no Cancel. */
  notice?: boolean;
};
export type Toast = { text: string; error?: boolean; undo?: () => void };
type Feedback = {
  /** Asks before something destructive. Call it from an event handler, not a form action: an action holds back state updates until it ends, so the question would never appear. */
  confirm: (ask: Ask) => Promise<boolean>;
  toast: (t: Toast) => void;
};

const Context = createContext<Feedback | null>(null);

export function useFeedback() {
  const f = use(Context);
  if (!f) throw new Error("useFeedback needs FeedbackProvider");
  return f;
}

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const answer = useRef<(ok: boolean) => void>(undefined);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.error || toast.undo ? 6000 : 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const value = useMemo<Feedback>(
    () => ({
      toast: setToast,
      confirm: (next) =>
        new Promise((resolve) => {
          answer.current = resolve;
          setAsk(next);
          dialog.current!.returnValue = "";
          dialog.current!.showModal();
        }),
    }),
    [],
  );

  return (
    <Context value={value}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby="confirm-title"
        aria-describedby="confirm-body"
        onClose={(e) => answer.current?.(e.currentTarget.returnValue === "ok")}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="border-line-strong bg-surface text-ink m-auto w-[calc(100%-40px)] max-w-[440px] rounded-[14px] border p-0 shadow-[0_24px_60px_rgba(0,0,0,.5)] backdrop:bg-black/70"
      >
        <form method="dialog" className="flex flex-col gap-3 p-[22px]">
          <h2 id="confirm-title" className="m-0 text-[18px] font-semibold tracking-[-.01em]">
            {ask?.title}
          </h2>
          <p id="confirm-body" className="text-ink/70 m-0 text-[14px] leading-[1.55]">
            {ask?.body}
          </p>
          {ask?.items && (
            <ul className="text-ink m-0 flex flex-col gap-1 pl-5 text-[13.5px]">
              {ask.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          )}
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            {!ask?.notice && (
              <button value="" className={secondaryBtn}>
                Cancel
              </button>
            )}
            <button value="ok" className={ask?.notice ? primaryBtn : `${primaryBtn} bg-danger!`}>
              {ask?.label}
            </button>
          </div>
        </form>
      </dialog>
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center"
      >
        {toast && (
          <p className="bg-ink text-paper pointer-events-auto m-0 flex items-center gap-3 rounded-[10px] px-3.5 py-2.5 text-[13px] shadow-[0_10px_30px_rgba(0,0,0,.5)]">
            <span
              aria-hidden="true"
              className={`size-[7px] shrink-0 rounded-full ${toast.error ? "bg-danger" : "bg-accent"}`}
            />
            {toast.text}
            {toast.undo && (
              <button
                type="button"
                onClick={() => {
                  setToast(null);
                  toast.undo?.();
                }}
                className="focus-visible:outline-paper cursor-pointer font-semibold underline"
              >
                Undo
              </button>
            )}
          </p>
        )}
      </div>
    </Context>
  );
}
