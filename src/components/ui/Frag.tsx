import { Fragment } from "react";

/** Text split into characters for the fragment reveal; screen readers get the plain text. */
export default function Frag({
  children,
  delay,
  className = "",
}: {
  children: string;
  delay?: number;
  className?: string;
}) {
  const words = children.split(" ");
  return (
    <span data-frag data-delay={delay} className={`block ${className}`}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className="inline-block whitespace-nowrap">
              {[...w].map((c, j) => (
                <span key={j} data-ch className="inline-block">
                  {c}
                </span>
              ))}
            </span>
            {i < words.length - 1 && " "}
          </Fragment>
        ))}
      </span>
    </span>
  );
}
