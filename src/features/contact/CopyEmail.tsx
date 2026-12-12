"use client";

import { useEffect, useRef, useState } from "react";

/** Large email address; click copies it, the underline shrinks on hover. */
export default function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = () =>
    navigator.clipboard
      .writeText(email)
      .then(() => {
        clearTimeout(timer.current);
        setCopied(true);
        timer.current = setTimeout(() => setCopied(false), 2000);
      })
      // Clipboard refused (some in-app browsers): open the mail app instead.
      .catch(() => (location.href = `mailto:${email}`));

  return (
    <div className="flex flex-wrap items-baseline gap-5">
      <button
        type="button"
        onClick={copy}
        data-cursor="Copy"
        aria-label={`Copy ${email}`}
        className="group font-display relative cursor-pointer pb-2.5 text-[clamp(26px,3.8vw,64px)] leading-[1.1] font-medium tracking-[-.03em] [overflow-wrap:anywhere] max-md:text-[min(26px,7.2vw)]"
      >
        {email}
        <span
          aria-hidden="true"
          className="bg-accent ease-wipe absolute inset-x-0 bottom-0 h-[3px] origin-left transition-transform duration-500 group-hover:scale-x-[.15]"
        />
      </button>
      <span role="status" className="mono-label text-accent">
        {copied ? "Copied" : ""}
      </span>
    </div>
  );
}
